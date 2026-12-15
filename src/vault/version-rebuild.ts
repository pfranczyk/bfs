import { Readable } from 'node:stream';
import { parseShardHeaderFromStream, readShardHeaderBytes, SHARD_HEADER_READ_BYTES } from '../core/shard-io.js';
import { fmt } from '../i18n/index.js';
import type { ManifestShard, ProviderIO, ShardHeader, ShardLocation, StorageProvider, VersionManifest } from '../types/index.js';
import { VersionHealth } from '../types/index.js';
import { parseVersionFromFilename } from './bootstrap.js';
import { shardHeaderConsensusMismatch } from './consensus.js';
import { promptForAnyVaultPassword, tryPooledPasswords } from './password-pool.js';

// --- Rebuilding one version's manifest from the parts on the storage ---------
//
// A version's location map lives in every one of its shard headers, sealed under
// the key that version was pushed with. Rebuilding its manifest therefore needs
// nothing but the parts themselves and the password: read a header, open the map,
// and the manifest follows. Two callers need exactly that - `bfs recovery`, which
// walks every version it finds, and `bfs pull`, which rebuilds the single version
// the operator asked for.

/**
 * What one version yielded when its manifest was rebuilt from the storage.
 *
 * `map_unopened` is set apart from `unusable` because only it says the version is
 * ours and merely locked: its shards carry our vault_id, their headers parsed,
 * and the sole thing missing is the password sealing the location map. That is
 * the one case worth recording for the operator - a version belonging to another
 * backup, or one whose headers could not be read at all, promises nothing.
 */
export type VersionRebuildResult = { outcome: 'recovered'; manifest: VersionManifest; consensusOk: boolean } | { outcome: 'map_unopened' } | { outcome: 'unusable' };

/** One part of the version being rebuilt, and the medium serving it. */
export interface VersionShardEntry {
  readonly shardIndex: number;
  readonly provider: StorageProvider;
}

/**
 * Which command's vocabulary the operator hears while a version is rebuilt.
 *
 * `recovery` walks every version it finds, so one it cannot open is skipped and
 * says so, and a blank password moves on to the next. `pull` was told to fetch
 * one named version: nothing is skipped, a blank password ends the command, and
 * the caller has a refusal of its own to deliver - so this path stays quiet and
 * lets it speak.
 */
export type VersionRebuildCaller = 'recovery' | 'pull';

/** Everything the rebuild needs beyond the parts themselves. */
export interface VersionRebuildContext {
  readonly vaultName: string;
  /** Identity every accepted shard must carry - a foreign one is never a source. */
  readonly vaultId: string;
  /** Candidate passwords, newest first; a password accepted here is appended. */
  readonly passwordPool: string[];
  readonly caller: VersionRebuildCaller;
  readonly io: ProviderIO;
}

/**
 * Rebuilds one version's manifest from the parts on the storage: collects the
 * headers of its distinct shards, resolves the location map from the first shard
 * that yields it (falling back past a damaged primary to a healthy sibling), runs
 * consensus, and builds the manifest from the shard the map actually came from.
 *
 * Nothing is written - the caller decides whether the version is worth recording,
 * and when.
 *
 * @param version - Version number being rebuilt
 * @param entries - Its parts, and the medium serving each
 * @param ctx     - Vault identity, candidate passwords, and the operator channel
 * @returns the rebuilt manifest, or why this version could not be rebuilt
 */
export async function rebuildVersionManifest(version: number, entries: readonly VersionShardEntry[], ctx: VersionRebuildContext): Promise<VersionRebuildResult> {
  const { vaultName, vaultId, passwordPool, caller, io } = ctx;

  // Collect the headers of DISTINCT shards, deduping by shard index. The bootstrap
  // provider and a config provider can be the SAME physical medium under two ids;
  // keying on provider id would spend the budget on one shard and never reach a
  // real sibling. Collecting every distinct shard (not just two) lets map
  // resolution fall through a damaged primary to a healthy sibling. Providers MUST
  // honor `downloadHeader` and avoid pulling the full payload over the wire.
  const collected: CollectedShard[] = [];
  const seenShardIndices = new Set<number>();
  for (const entry of entries) {
    if (seenShardIndices.has(entry.shardIndex)) continue;
    try {
      const filename = `shard_${entry.shardIndex}.bfs.${version}`;
      entry.provider.setVaultName(vaultName);
      // Sidecar-aware: after a relocate the CURRENT map lives in the sidecar;
      // reading the in-shard header would rebuild the manifest from a stale map.
      const headerBytes = await readShardHeaderBytes(entry.provider, { provider_id: entry.provider.id, path: filename }, SHARD_HEADER_READ_BYTES);
      const { header: shardHeader, payloadStream } = await parseShardHeaderFromStream(Readable.from(headerBytes));
      payloadStream.on('error', () => {}).destroy();
      collected.push({ header: shardHeader, headerBytes, providerId: entry.provider.id, shardIndex: entry.shardIndex });
      seenShardIndices.add(entry.shardIndex);
    } catch {
      // Unreadable header (truncated/corrupt) - treat this medium as absent.
    }
  }
  if (collected.length === 0) return { outcome: 'unusable' };

  // Resolve which shard supplies the location map. Walk candidates in order: skip
  // any whose vault_id is foreign (the guard follows the map's source shard, not
  // the first listed entry), then open the map - pooled passwords for encrypted
  // shards (no prompt yet), the parsed plaintext map for --no-enc. The first
  // candidate that clears both becomes the source. Per-version salt is shared, so
  // memoize derived keys across candidates to keep Argon2id to one pass per pool
  // password.
  const keyCache = new Map<string, Buffer>();
  let source: Nullable<MapSource> = null;
  let failedParts: CollectedShard[] = [];
  let sawEncryptedCandidate = false;

  for (const c of collected) {
    if (c.header.vault_id !== vaultId) continue; // foreign shard - keep looking
    if (c.header.encrypted) {
      sawEncryptedCandidate = true;
      const resolved = await tryPooledPasswords(c.header, c.headerBytes, passwordPool, keyCache);
      if (resolved) {
        source = { header: c.header, shardIndex: c.shardIndex, location_map: resolved.location_map };
        break;
      }
      // Every pooled password failed here, the one that opens a later candidate
      // included - so this medium did fail to supply the map.
      failedParts.push(c);
    } else {
      source = { header: c.header, shardIndex: c.shardIndex, location_map: c.header.location_map };
      break;
    }
  }

  // Encrypted, and no pooled password opened any candidate: the pool is genuinely
  // exhausted (a version predating a password change, or every candidate damaged).
  // Warn and prompt ONCE per version, never once per candidate shard.
  if (!source && sawEncryptedCandidate) {
    const prompted = await resolveMapByPrompt(version, collected, { vaultId, passwordPool, caller, io, keyCache });
    if (prompted) {
      source = prompted.source;
      failedParts = prompted.failedParts;
    }
  }

  if (!source) {
    // Recovery moves on to the next version and says so. `pull` has one version
    // to deliver and a refusal of its own naming the real cause - a "skipped"
    // line ahead of it would describe a different outcome than the one that
    // follows a moment later.
    if (caller === 'recovery') io.warn(fmt('recovery_decrypt_skip', String(version)));
    // A candidate of OUR backup whose map stayed sealed is the one case where the
    // version is known to be ours and waiting on a password. Without such a
    // candidate the loop found only shards of another backup, and nothing here
    // says this version is the operator's to come back for.
    return { outcome: sawEncryptedCandidate ? 'map_unopened' : 'unusable' };
  }
  const src = source;
  const sourceMeta = src.header;

  if (sourceMeta.vault_id !== vaultId) {
    io.warn(fmt('recovery_consensus_vault_id_mismatch', String(version)));
    return { outcome: 'unusable' };
  }

  // Filename cross-check keyed on the shard the header actually came from - not
  // the first listed entry, which may have dropped out of the candidates.
  const parsedFilename = parseVersionFromFilename(`shard_${src.shardIndex}.bfs.${version}`);
  if (!parsedFilename || parsedFilename.shardIndex !== sourceMeta.shard_index || parsedFilename.version !== sourceMeta.version) {
    io.warn(fmt('recovery_consensus_filename_mismatch', String(version)));
    return { outcome: 'unusable' };
  }

  // Consensus + fallback disclosure. If the map came from a sibling past a
  // candidate that could not supply it, the primary medium is damaged: name it and
  // withhold consensus so verify/repair still surface it. Otherwise cross-check the
  // source against another distinct medium. An unencrypted location_map divergence
  // means a forged map redirecting a provider; encrypted maps are MAC-protected and
  // skipped in the comparison.
  let consensusOk = true;
  if (failedParts.length > 0) {
    // Named as the configuration knows the storage - the map's provider_id for
    // that index - not the id the part was read under: recovery reads the
    // bootstrap medium under an id of its own, which no command accepts. Only a
    // part filed under an index this map does not list (a leftover of another
    // scheme) has no name there; it is still named, by the id it was read under,
    // rather than leaving the withheld consensus unexplained.
    const storages = failedParts.map((c) => src.location_map.find((loc) => loc.shard_index === c.shardIndex)?.provider_id ?? c.providerId);
    io.warn(fmt('recovery_map_from_sibling', String(version), storages.join(', ')));
    consensusOk = false;
  } else {
    const other = collected.find((c) => c.shardIndex !== src.shardIndex);
    if (other) {
      const mismatch = shardHeaderConsensusMismatch(sourceMeta, other.header);
      if (mismatch.length > 0) {
        io.warn(fmt('recovery_consensus_failed', String(version), mismatch.join(', ')));
        consensusOk = false;
      }
    }
  }

  warnSaltOutliers(version, collected, { blobHash: sourceMeta.blob_hash, vaultId, locationMap: src.location_map }, io);

  // Build the manifest from the MAP SOURCE's header metadata (provenance): a
  // manifest mixing one shard's map with another's blob_hash/scheme/stripe would
  // describe a version that does not exist.
  const manifestShards: ManifestShard[] = src.location_map.map((loc) => ({ shard_index: loc.shard_index, provider_id: loc.provider_id, provider_type: loc.provider_type, remote_path: loc.remote_path, shard_hash: loc.shard_hash }));
  const manifest: VersionManifest = {
    version,
    pushed_at: null,
    file_count: null,
    total_size: null,
    blob_hash: sourceMeta.blob_hash,
    scheme: { data_shards: sourceMeta.data_shards, parity_shards: sourceMeta.parity_shards },
    encrypted: sourceMeta.encrypted,
    shards: manifestShards,
    health: VersionHealth.Degraded,
  };
  // FORMAT_VERSION >= 2 (streaming pipeline): always rs_striped + per-shard
  // encryption. These flags live only in the manifest, never the header.
  if (sourceMeta.format_version >= 2) {
    manifest.rs_striped = true;
    if (sourceMeta.rs_stripe_size !== null) {
      manifest.rs_stripe_size = sourceMeta.rs_stripe_size;
    }
    if (sourceMeta.encrypted) manifest.encrypted_per_shard = true;
  }
  return { outcome: 'recovered', manifest, consensusOk };
}

/** The shard a version's location map was taken from, and the map it yielded. */
interface MapSource {
  readonly header: ShardHeader;
  readonly shardIndex: number;
  readonly location_map: ShardLocation[];
}

/** One collected part: its parsed header, the raw bytes, and where it was read. */
interface CollectedShard {
  readonly header: ShardHeader;
  readonly headerBytes: Buffer;
  readonly providerId: string;
  readonly shardIndex: number;
}

/**
 * Asks the operator for the version's password once, and judges every answer on
 * all of OUR sealed parts - the parts of one version share one salt, so a part
 * whose own salt rotted must not turn the correct password into "wrong". The map
 * then comes from the first of our parts the accepted password opens, and only
 * the parts before it that this password does not open are named as unable to
 * supply it: having refused an empty or a wrong pool says nothing about a part.
 * A part of another backup, or one filed under another version or index, is
 * never tried, so neither a foreign map sealed with the same password nor an
 * older password of this backup can become the source.
 */
async function resolveMapByPrompt(
  version: number,
  collected: readonly CollectedShard[],
  ctx: { vaultId: string; passwordPool: string[]; caller: VersionRebuildCaller; io: ProviderIO; keyCache: Map<string, Buffer> },
): Promise<Nullable<{ source: MapSource; failedParts: CollectedShard[] }>> {
  const { passwordPool, io, keyCache } = ctx;
  // Only parts filed where they belong: one of another version or index under
  // this name would let an answer that opens it stand in for this version's
  // password, and end in a refusal instead of another try.
  const ours = collected.filter((c) => c.header.vault_id === ctx.vaultId && c.header.encrypted && c.header.version === version && c.header.shard_index === c.shardIndex);
  if (ours.length === 0) return null;
  if (passwordPool.length > 0) io.warn(fmt('recovery_pool_password_failed', String(version)));
  const prompts = {
    poolExhausted: fmt('recovery_pool_password_failed', String(version)),
    // "Leave blank to skip" is true only where a blank answer moves on to the
    // next version. In `pull` it ends the command, so it is not said.
    ask: fmt(ctx.caller === 'pull' ? 'pull_ask_version_password' : 'recovery_ask_version_password', String(version)),
    retry: fmt('recovery_wrong_password_retry', String(version)),
  };
  const accepted = await promptForAnyVaultPassword(ours, passwordPool, { io, prompts, keyCache });
  if (!accepted) return null;
  // Keys are memoized per (password, salt), so walking the parts again with the
  // accepted password costs a derivation only for a salt not seen yet.
  const failedParts: CollectedShard[] = [];
  for (const c of ours) {
    const opened = await tryPooledPasswords(c.header, c.headerBytes, [accepted.password], keyCache);
    if (opened) return { source: { header: c.header, shardIndex: c.shardIndex, location_map: opened.location_map }, failedParts };
    failedParts.push(c);
  }
  return null;
}

/**
 * Names every part whose key salt differs from the salt shared by the most
 * parts. Every part of one push carries the same Argon2id salt, so a part that
 * does not is reported as seen - not judged: rot in its header and an
 * interrupted overwrite leave the same picture, and the operator is pointed at
 * the check, not at a repair.
 *
 * Only parts of our backup with the map source's content hash are weighed: a
 * part of another push or another backup already has its own sentence, and its
 * salt is not this version's. The yardstick is the salt more parts carry than
 * any other, not the map source, because the source itself can be the odd one
 * out; when two salts tie for the lead there is nothing to call "the other
 * parts" and no part is named. The storage is named as the configuration knows
 * it - the location map's `provider_id` for that index - never the id the part
 * was read under.
 */
function warnSaltOutliers(version: number, collected: ReadonlyArray<{ header: ShardHeader; shardIndex: number }>, source: { blobHash: string; vaultId: string; locationMap: readonly ShardLocation[] }, io: ProviderIO): void {
  const peers = collected.flatMap((c) => (c.header.vault_id === source.vaultId && c.header.blob_hash === source.blobHash && c.header.kdf_salt !== null ? [{ shardIndex: c.shardIndex, salt: c.header.kdf_salt.toString('hex') }] : []));
  const counts = new Map<string, number>();
  for (const p of peers) counts.set(p.salt, (counts.get(p.salt) ?? 0) + 1);
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const [top, runnerUp] = ranked;
  if (!top || !runnerUp || top[1] === runnerUp[1]) return; // one salt, or a tie for the lead
  const leading = top[0];
  const outliers = peers.filter((p) => p.salt !== leading).sort((a, b) => a.shardIndex - b.shardIndex);
  for (const p of outliers) {
    const storage = source.locationMap.find((loc) => loc.shard_index === p.shardIndex)?.provider_id;
    if (storage === undefined) continue; // the map does not know this index - nothing to name it by
    io.warn(fmt('recovery_kdf_salt_mismatch', String(version), storage));
  }
}
