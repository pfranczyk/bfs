/**
 * Shared gate for the "unconfirmed config after recovery" defense.
 *
 * `recover()` rebuilds .bfs/config.json from a shard's location map - unkeyed on
 * a `--no-enc` backup - and marks state.locations_confirmed=false, unless the
 * operator pre-approved those locations with `bfs recovery --trust-locations`,
 * which records them as already confirmed. Every write path that
 * authenticates to providers from that config (push, and the heal strategies in
 * removeProvider) must show the operator where data will go and require
 * confirmation BEFORE contacting any host - defending against a recovered config
 * pointing at an attacker host.
 */

import { BfsError } from '../core/errors.js';
import { fmt, t } from '../i18n/index.js';
import { providerRegistry } from '../providers/provider.js';
import type { ProviderConfig, ProviderIO, VaultConfig } from '../types/index.js';

/**
 * Shows the operator each provider's recovered location and requires
 * confirmation before any provider is contacted. The location string is
 * produced by the provider's own describeConfig (BFS is blind to which fields
 * are host vs secret; describeConfig masks secrets). The list travels inside
 * the question itself, so nothing the command draws around the prompt (a
 * spinner clearing its line) can take it off the screen before it is answered.
 * With nobody to ask, the list is printed before the refusal, so the log of an
 * unattended run names the locations it could not confirm.
 *
 * @throws BfsError when nobody can confirm or the operator declines.
 */
export async function confirmRecoveredLocations(config: VaultConfig, io: ProviderIO): Promise<void> {
  const lines = [t('push_recovered_locations_intro'), ...config.providers.map((pc) => fmt('push_recovered_location', pc.id, _describeLocation(pc, io)))];
  // With nobody there the confirmation answers itself with "no", and reporting
  // that as a refusal dead-ends the operator: retrying changes nothing, because
  // only a confirmed write or a fresh recovery with --trust-locations clears the
  // flag. Say which of those it takes instead - and say it only here, since an
  // operator who did refuse must not be handed the command that overrides them.
  if (io.interactive === false) {
    for (const line of lines) io.info(line);
    throw new BfsError(t('push_recovered_locations_no_operator'));
  }
  const ok = await io.confirm([...lines, t('push_confirm_recovered_locations')].join('\n'));
  if (!ok) throw new BfsError(t('push_recovered_locations_declined'));
}

/** Where a provider points, in its own words; the bare type when no adapter can describe it. */
function _describeLocation(pc: ProviderConfig, io: ProviderIO): string {
  try {
    return providerRegistry.create(pc, io).describeConfig(pc.config);
  } catch {
    // unknown adapter - fall back to the provider type alone
    return pc.type;
  }
}
