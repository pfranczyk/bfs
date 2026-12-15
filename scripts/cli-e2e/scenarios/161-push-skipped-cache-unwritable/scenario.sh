# shellcheck shell=bash
# A push that skips an unreadable file and cannot keep its blob in the cache
# must say what happened: which files could not be read, which directory
# refused the blob, and why.
#
# When a file cannot be read, push packs the rest and keeps the blob in the
# backup's cache directory, so `bfs push --cache` can upload it once the
# operator has decided what to do with the file. If that directory refuses the
# blob, the operating system's error alone names neither the files that were
# skipped nor the fact that it is the backup's cache directory, and the
# operator is left with an errno.
#
# Proof: secret.bin is made unreadable and the blob path in the cache is a
# directory, so writing the blob fails (EISDIR) while the cache directory
# itself stays valid. The in-memory pack path is pinned with --max-ram, since
# only there the blob is written to the cache after packing. The output must
# name secret.bin, the cache directory and the reason, prescribe no setting,
# claim nothing was cached, and leave no lock behind. The operator then moves
# the cache - a new directory, the push again, `bfs push --cache` - with no
# `bfs clear` in between, and the resumed version must restore byte-for-byte
# (SHA-256), less the file that was skipped.
#
# A file is made unreadable with deny_read: chmod on POSIX, a share lock held
# by another process on Windows (a deny ACL would not stop an elevated
# administrator). root reads a file whatever its mode, so the scenario
# self-skips (returns PASS) when it runs as root on POSIX.

SCENARIO_NAME="push with a skipped file: a cache that refuses the blob is named"
SCENARIO_DESC="3L 2/1; unreadable secret.bin + push.blob.pending as a directory -> push names secret.bin, the cache directory and EISDIR, no advice, no lock left; cache moved -> push --cache -> SHA-256 restore less secret.bin"
REQUIRES_LOCAL=3
REQUIRES_FTP=0

_is_windows() {
  case "$(uname -s 2>/dev/null)" in
    MINGW* | MSYS* | CYGWIN*) return 0 ;;
  esac
  return 1
}

scenario_run() {
  local vault="$SC_DIR/vault" name="bfs161"

  if ! _is_windows && [ "$(id -u)" = "0" ]; then
    echo "  (skip) running as root - chmod cannot make a file unreadable"
    return 0
  fi

  make_fixtures "$vault"
  printf 'secret content\n' >"$vault/secret.bin"
  build_pool "$SC_DIR" 3 0 "$name"
  run_bfs "$vault" init "$name" --ci --no-enc --no-compress \
    --data-shards 2 --parity-shards 1 "${PROVIDER_ARGS[@]}"
  assert_ok

  mkdir -p "$vault/.bfs/cache/push.blob.pending"

  # Control: with every file readable the in-memory push never writes to the
  # cache, so the broken blob path alone does not stop it. The failure below
  # therefore comes from keeping the blob of a push that skipped a file.
  # --max-ram pins the in-memory pack path: at 2/1 the encoder reserves
  # (2N+K) x 256 MiB = 1280 MiB, so 2048 clears it whatever the host's memory.
  run_bfs "$vault" push --max-ram 2048
  assert_ok
  assert_state "$vault" latest_version 1

  deny_read "$vault/secret.bin"
  if cat "$vault/secret.bin" >/dev/null 2>&1; then
    restore_read "$vault/secret.bin"
    _fail "could not make secret.bin unreadable, the scenario would test nothing"
  fi
  run_bfs "$vault" push --max-ram 2048
  # Read access comes back before any assertion: a failing one exits the
  # scenario, and on Windows a lock still held would stop its workspace from
  # being removed.
  restore_read "$vault/secret.bin"
  assert_fail
  assert_out_matches 'backup cache directory .*[/\\]\.bfs[/\\]cache \('
  assert_out_contains 'EISDIR'
  assert_out_contains 'secret.bin'
  # The refusal names what happened and stops there: BFS cannot tell a full
  # disk from a read-only one or a wrong setting, so it prescribes no setting.
  if printf '%s' "$BFS_OUT" | grep -qF -- '--cache-dir'; then
    _fail "the refusal prescribes a cache setting instead of naming the state:
$BFS_OUT"
  fi
  # Nothing was kept, so nothing may claim it was.
  if printf '%s' "$BFS_OUT" | grep -qF 'Backup data cached'; then
    _fail "the refusal claims the backup data was cached:
$BFS_OUT"
  fi
  assert_state "$vault" latest_version 1
  # Nothing reached a storage and the blob held in memory is gone, so the lock
  # keeps no partial state; left behind, it would put `bfs clear` in front of
  # any retry.
  assert_lock_absent "$vault"

  # The operator moves the cache and pushes again. The blob path in the old
  # cache stays a directory, so only the new setting can make this work.
  local good_cache="$SC_DIR/good-cache" base="$SC_DIR/baseline.txt"
  mkdir -p "$good_cache"
  run_bfs "$vault" config --cache-dir "$(winpath "$good_cache")"
  assert_ok
  deny_read "$vault/secret.bin"
  if cat "$vault/secret.bin" >/dev/null 2>&1; then
    restore_read "$vault/secret.bin"
    _fail "could not make secret.bin unreadable for the push after the cache move"
  fi
  run_bfs "$vault" push --max-ram 2048
  restore_read "$vault/secret.bin"
  assert_fail
  assert_out_contains "secret.bin"
  assert_out_contains 'Backup data cached'
  assert_file "$good_cache/push.blob.pending"
  run_bfs "$vault" push --cache
  assert_ok
  assert_state "$vault" latest_version 2

  # The resumed version holds everything but the file that was skipped.
  mv "$vault/secret.bin" "$SC_DIR/secret.bin.aside"
  snapshot_hashes "$vault" "$base"
  wipe_working_tree "$vault"
  run_bfs "$vault" pull --yes
  assert_ok
  assert_restored "$vault" "$base"
  return 0
}
