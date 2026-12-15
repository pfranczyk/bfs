import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, assert, beforeEach, describe, expect, it } from 'vitest';
import '../../src/providers/local-fs.js';
import { createMockProviderIO } from '../../src/providers/provider.js';
import type { ProviderConfig, ProviderIO } from '../../src/types/index.js';
import { PushMode } from '../../src/types/index.js';
import { readConfig, writeConfig } from '../../src/vault/config.js';
import { init, pull, push } from '../../src/vault/vault-manager.js';

// A relative cache or temp directory names one directory: the one beside the
// backup it belongs to. Resolved against the directory the process happens to
// start in, `bfs --cwd vault push` started from two places keeps its data in two
// places, and the resume started from a third finds none of it. These tests
// start every command from a directory at another depth than the backup, so the
// two anchors give different directories, and look where each one landed.
//
// The layout keeps both candidates inside one scratch tree, so the wrong anchor
// leaves its directory where afterEach removes it:
//   base/vault          the backup (rootDir)
//   base/a/b            the directory the process runs in
//   ../x from vault  -> base/x      (expected)
//   ../x from a/b    -> base/a/x    (the wrong anchor)

function localProvider(id: string, dir: string): ProviderConfig {
  return { id, type: 'local', adapterPackage: null, config: { path: dir } };
}

async function exists(p: string): Promise<boolean> {
  return fs.stat(p).then(
    () => true,
    () => false,
  );
}

describe('push and pull resolve a relative cache or temp directory against the backup directory', () => {
  let base: string;
  let root: string;
  let spawn: string;
  let io: ProviderIO;
  let originalCwd: string;

  beforeEach(async () => {
    // Captured first, so a fixture that fails before the chdir still lets
    // afterEach restore the directory and remove the scratch tree.
    originalCwd = process.cwd();
    base = await fs.mkdtemp(path.join(os.tmpdir(), 'bfs-reldir-'));
    root = path.join(base, 'vault');
    spawn = path.join(base, 'a', 'b');
    await fs.mkdir(root, { recursive: true });
    await fs.mkdir(spawn, { recursive: true });
    const pdirs = ['p0', 'p1', 'p2'].map((p) => path.join(base, p));
    for (const d of pdirs) await fs.mkdir(d);
    io = createMockProviderIO({}, root, false).io;
    await init(root, {
      vault_name: 'reldir',
      scheme: { data_shards: 2, parity_shards: 1 },
      encryption: { enabled: false, algorithm: 'aes-256-gcm', kdf: 'argon2id' },
      // Compression routes the pack through the cache directory whatever the
      // fixture size, so the blob really is written where the setting points.
      compression: { enabled: true, algorithm: 'deflate' },
      providers: pdirs.map((d, i) => localProvider(`p${i}`, d)),
      push_mode: PushMode.NewVersion,
      io,
    });
    await fs.writeFile(path.join(root, 'data.txt'), 'z'.repeat(64 * 1024), 'utf-8');
    process.chdir(spawn);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await fs.rm(base, { recursive: true, force: true });
  });

  async function storeSetting(key: 'cache_dir' | 'temp_dir', value: string): Promise<void> {
    const cfg = await readConfig(root);
    assert(cfg !== null, 'the fixture vault must have a config');
    await writeConfig(root, { ...cfg, [key]: value });
  }

  it('should keep push data under the backup for a stored relative cache_dir', async () => {
    await storeSetting('cache_dir', path.join('..', 'vault-cache'));

    await push(root, { io });

    expect(await exists(path.join(base, 'vault-cache')), 'the cache directory must sit beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'vault-cache')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should stage push scratch under the backup for a stored relative temp_dir', async () => {
    await storeSetting('temp_dir', path.join('..', 'vault-temp'));

    await push(root, { io });

    expect(await exists(path.join(base, 'vault-temp')), 'the temp directory must sit beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'vault-temp')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should resolve a relative one-shot cacheDir against the backup', async () => {
    await push(root, { io, cacheDir: path.join('..', 'once-cache') });

    expect(await exists(path.join(base, 'once-cache')), 'the one-shot cache directory must sit beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'once-cache')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should resolve a relative one-shot tempDir against the backup', async () => {
    await push(root, { io, tempDir: path.join('..', 'once-temp') });

    expect(await exists(path.join(base, 'once-temp')), 'the one-shot temp directory must sit beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'once-temp')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should restore through the backup-anchored directory for a stored relative cache_dir', async () => {
    const pushed = await push(root, { io });
    expect(pushed.version).toBe(1);
    await storeSetting('cache_dir', path.join('..', 'vault-cache'));

    await pull(root, { io, force: true, yes: true });

    expect(await exists(path.join(base, 'vault-cache')), 'pull must write its blob beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'vault-cache')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should stage pull scratch under the backup for a stored relative temp_dir', async () => {
    const pushed = await push(root, { io });
    expect(pushed.version).toBe(1);
    await storeSetting('temp_dir', path.join('..', 'vault-temp'));

    await pull(root, { io, force: true, yes: true });

    expect(await exists(path.join(base, 'vault-temp')), 'pull scratch must sit beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'vault-temp')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should resolve a relative one-shot cacheDir for pull against the backup', async () => {
    const pushed = await push(root, { io });
    expect(pushed.version).toBe(1);

    await pull(root, { io, force: true, yes: true, cacheDir: path.join('..', 'pull-cache') });

    expect(await exists(path.join(base, 'pull-cache')), 'pull must write its blob beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'pull-cache')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should resolve a relative one-shot tempDir for pull against the backup', async () => {
    const pushed = await push(root, { io });
    expect(pushed.version).toBe(1);

    await pull(root, { io, force: true, yes: true, tempDir: path.join('..', 'pull-temp') });

    expect(await exists(path.join(base, 'pull-temp')), 'pull scratch must sit beside the backup').toBe(true);
    expect(await exists(path.join(base, 'a', 'pull-temp')), 'nothing may appear beside the directory the process started in').toBe(false);
  });

  it('should not take an empty cache directory for the backup directory', async () => {
    // An empty value is not a relative path. Resolved against the backup it
    // would name the backup directory itself, and a healthy pull clears what
    // it finds in the cache directory - the restored files with it.
    const pushed = await push(root, { io });
    expect(pushed.version).toBe(1);

    await pull(root, { io, force: true, yes: true, cacheDir: '' }).catch(() => undefined);

    expect(await exists(path.join(root, 'data.txt')), 'the backup files must survive a pull given an empty cache directory').toBe(true);
    expect(await exists(path.join(root, '.bfsignore')), 'the backup files must survive a pull given an empty cache directory').toBe(true);
  });

  it('should use an absolute cache directory as given', async () => {
    // Control: an absolute path already names one directory, so the backup
    // directory is never prefixed to it.
    const shared = path.join(base, 'shared-cache');

    await push(root, { io, cacheDir: shared });

    expect(await exists(shared), 'the absolute cache directory must be used as given').toBe(true);
    expect(await exists(path.join(root, 'shared-cache')), 'the backup directory must not be prefixed to an absolute path').toBe(false);
  });
});
