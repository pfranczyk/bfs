import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, assert, beforeEach, describe, expect, it } from 'vitest';
// Side-effect import: registers the built-in local adapter in the global registry.
import '../../src/providers/local-fs.js';
import { BfsError } from '../../src/core/errors.js';
import { t } from '../../src/i18n/index.js';
import { createMockProviderIO } from '../../src/providers/provider.js';
import type { ProviderIO, VaultConfig } from '../../src/types/index.js';
import { PushMode } from '../../src/types/index.js';
import { readConfig } from '../../src/vault/config.js';
import { confirmRecoveredLocations } from '../../src/vault/recovered-locations.js';
import { init } from '../../src/vault/vault-manager.js';

// After a recovery the provider locations come from a location map nobody has
// vouched for, so push and heal ask the operator to confirm them before any
// data leaves. The answer is only worth as much as what the operator sees when
// answering, so the list travels inside the question itself - the same way the
// FTP and SSH recovery hooks name their target in the confirmation they put.
// Nothing printed before the question can then be redrawn away by whatever the
// command shows around it, and the list is not printed a second time.
//
// With nobody there to ask, the list is still printed before the refusal, so
// the log of an unattended run names the locations it could not confirm.

const VAULT_NAME = 'recovered-locations';

/** An io that records every question and every info line; the operator says yes. */
function recordingIo(root: string, interactive: boolean): { io: ProviderIO; asked: string[]; logs: Array<{ level: string; message: string }> } {
  const asked: string[] = [];
  const { io, logs } = createMockProviderIO({}, root, interactive);
  return {
    asked,
    logs,
    io: {
      ...io,
      async confirm(message: string): Promise<boolean> {
        asked.push(message);
        return true;
      },
    },
  };
}

describe('confirmRecoveredLocations', () => {
  let root: string;
  let pdirs: string[];
  let config: VaultConfig;

  beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), 'bfs-recloc-root-'));
    pdirs = await Promise.all([0, 1, 2].map((i) => fs.mkdtemp(path.join(os.tmpdir(), `bfs-recloc-p${i}-`))));
    await init(root, {
      vault_name: VAULT_NAME,
      scheme: { data_shards: 2, parity_shards: 1 },
      encryption: { enabled: false, algorithm: 'aes-256-gcm', kdf: 'argon2id' },
      providers: pdirs.map((d, i) => ({ id: `p${i}`, type: 'local', adapterPackage: null, config: { path: d } })),
      push_mode: PushMode.NewVersion,
      io: createMockProviderIO({}, root, false).io,
    });
    const read = await readConfig(root);
    assert(read !== null, 'init must leave a config behind');
    config = read;
  });

  afterEach(async () => {
    for (const d of [root, ...pdirs]) await fs.rm(d, { recursive: true, force: true });
  });

  it('should put every recovered location into the question the operator answers', async () => {
    const { io, asked, logs } = recordingIo(root, true);

    await confirmRecoveredLocations(config, io);

    expect(asked).toHaveLength(1);
    const question = asked[0];
    assert(question !== undefined, 'exactly one question must be asked');
    const intro = question.indexOf(t('push_recovered_locations_intro'));
    const ask = question.indexOf(t('push_confirm_recovered_locations'));
    expect(intro, 'the intro is missing from the question').toBeGreaterThanOrEqual(0);
    expect(ask).toBeGreaterThan(intro);
    for (const [i, dir] of pdirs.entries()) {
      const entry = question.indexOf(`* p${i} -> `);
      expect(entry, `p${i} must be listed after the intro`).toBeGreaterThan(intro);
      expect(question.indexOf(dir), `the location of p${i} is missing from the question`).toBeGreaterThan(entry);
      expect(entry, `p${i} must be listed before the question is put`).toBeLessThan(ask);
    }
    // Shown once: the question carries the list, so no line repeats it.
    expect(logs.filter((l) => l.message.includes(t('push_recovered_locations_intro')) || /\* p\d -> /.test(l.message))).toEqual([]);
  });

  it('should still print every recovered location before refusing when nobody can confirm them', async () => {
    const { io, asked, logs } = recordingIo(root, false);

    const attempt = confirmRecoveredLocations(config, io);

    await expect(attempt).rejects.toThrow(BfsError);
    await expect(attempt).rejects.toThrow(t('push_recovered_locations_no_operator'));
    expect(asked).toEqual([]);
    const printed = logs.map((l) => l.message).join('\n');
    expect(printed).toContain(t('push_recovered_locations_intro'));
    for (const [i, dir] of pdirs.entries()) {
      expect(printed).toContain(`* p${i} -> `);
      expect(printed).toContain(dir);
    }
  });
});
