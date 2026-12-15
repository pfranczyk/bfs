# shellcheck shell=bash
# A relative cache or temp directory set with `bfs config` must name one
# directory, wherever later commands are started from.
#
# Stored as typed, `../vault-cache` is resolved by every command against the
# directory that command starts in, and `bfs --cwd` does not change that. The
# operator who sets it with `bfs --cwd vault config` from one directory, pushes
# with `bfs --cwd vault push` from another and resumes with
# `bfs --cwd vault push --cache` from a third meets three different
# directories: the push
# keeps its data in one, the resume looks in another and finds nothing.
#
# Proof: the settings are written from elsewhere/, a push that skips an
# unreadable file is run from third/, and the resume through `bfs --cwd` from
# the repository root.
# config.json must hold the absolute paths anchored at the backup directory,
# the skipped push must keep its data there and create its temporary
# directory there - nothing may appear beside elsewhere/ or third/ - and
# `bfs push --cache` must find the data and produce a version that restores
# byte-for-byte (SHA-256), less the file that was skipped. A relative value
# written straight into config.json and a relative one-shot --temp-dir, both
# used by a push from third/, land beside the backup as well. Control: an
# absolute path is stored as given, without the backup directory.
#
# A file is made unreadable with deny_read: chmod on POSIX, a share lock held
# by another process on Windows (a deny ACL would not stop an elevated
# administrator). root reads a file whatever its mode, so as root on POSIX the
# skipped push and its resume are left out and a plain push from third/ stands
# in for them; every other step runs unchanged.

SCENARIO_NAME="bfs config: a relative cache/temp directory is anchored at the backup"
SCENARIO_DESC="3L 2/1; config --cache-dir/--temp-dir ../x from elsewhere/ via --cwd -> stored absolute under the backup; skipped push from third/ keeps data there; push --cache via --cwd from the repo root -> SHA-256 restore; stored relative value and one-shot --temp-dir anchored too; absolute path stored as given"
REQUIRES_LOCAL=3
REQUIRES_FTP=0

_is_windows() {
  case "$(uname -s 2>/dev/null)" in
    MINGW* | MSYS* | CYGWIN*) return 0 ;;
  esac
  return 1
}

# run_bfs_from <spawn-cwd> <vault> <bfs-args...> - run_bfs with a chosen
# process directory, so `--cwd` and the directory the command starts in differ.
run_bfs_from() {
  local spawn_cwd="$1" vault="$2"
  shift 2
  if [ "${VERBOSE:-0}" = "1" ]; then
    printf '    \033[36m$ (cd %s; bfs --cwd %s %s)\033[0m\n' "$spawn_cwd" "$vault" "$*"
  fi
  local err_file
  err_file="$(mktemp "${RUN_WS:-/tmp}/bfs-stderr.XXXXXX")"
  BFS_STDOUT="$(cd "$spawn_cwd" && "$TSX" "$BFS_ENTRY" --cwd "$(winpath "$vault")" "$@" 2>"$err_file" </dev/null)"
  BFS_EXIT=$?
  BFS_STDERR="$(cat "$err_file")"
  rm -f "$err_file"
  BFS_OUT="$BFS_STDOUT
$BFS_STDERR"
  if [ "${VERBOSE:-0}" = "1" ]; then
    printf '    \033[2m-> exit %s\033[0m\n' "$BFS_EXIT"
    [ -n "$BFS_OUT" ] && printf '%s\n' "$BFS_OUT" | sed 's/^/      | /'
  fi
  return 0
}

# _assert_setting <vault> <key> <expected-path> - the value stored in
# config.json under <key> must name <expected-path>. Both sides go through
# path.resolve, so separators and drive-letter spelling cannot decide it; a
# relative value stays relative and does not match an absolute expectation.
_assert_setting() {
  local vault="$1" key="$2" expected="$3" verdict
  verdict="$(node -e '
    const fs = require("node:fs");
    const path = require("node:path");
    const [file, key, expected] = process.argv.slice(1);
    const stored = JSON.parse(fs.readFileSync(file, "utf8"))[key];
    const ok = typeof stored === "string" && path.isAbsolute(stored) && path.resolve(stored) === path.resolve(expected);
    process.stdout.write(ok ? "ok" : "stored " + JSON.stringify(stored) + ", expected " + JSON.stringify(path.resolve(expected)));
  ' "$(winpath "$vault/.bfs/config.json")" "$key" "$(winpath "$expected")")"
  if [ "$verdict" != "ok" ]; then
    _fail "config.json $key: $verdict"
  fi
}

scenario_run() {
  local vault="$SC_DIR/vault" name="bfs162"
  local elsewhere="$SC_DIR/a/elsewhere" third="$SC_DIR/b/c/third"

  local as_root=0
  if ! _is_windows && [ "$(id -u)" = "0" ]; then
    as_root=1
  fi

  make_fixtures "$vault"
  printf 'secret content\n' >"$vault/secret.bin"
  mkdir -p "$elsewhere" "$third"
  build_pool "$SC_DIR" 3 0 "$name"
  run_bfs "$vault" init "$name" --ci --no-enc --no-compress \
    --data-shards 2 --parity-shards 1 "${PROVIDER_ARGS[@]}"
  assert_ok

  # The settings are written from a directory that is not the backup's. The
  # directories lie beside the backup, not in it, so they never enter the
  # backup data; elsewhere/ and third/ sit at other depths, so every anchor
  # gives a different directory.
  run_bfs_from "$elsewhere" "$vault" config --cache-dir ../vault-cache --temp-dir ../vault-temp
  assert_ok
  _assert_setting "$vault" cache_dir "$SC_DIR/vault-cache"
  _assert_setting "$vault" temp_dir "$SC_DIR/vault-temp"

  # A push that skips a file keeps its data in the cache directory. Started
  # from a third directory, it must still use the one under the backup.
  # --max-ram pins the in-memory pack path, where the data reaches the cache
  # only after packing: at 2/1 the encoder reserves (2N+K) x 256 MiB =
  # 1280 MiB, so 2048 clears it whatever the host's memory.
  # root reads a file whatever its mode, so there the skipped push cannot be
  # staged; a plain push from third/ still has to use both directories.
  if [ "$as_root" = "1" ]; then
    echo "  (partial) running as root - chmod cannot make a file unreadable, the skipped push and its resume are not exercised"
    # Out of the tree before the push, so version 1 matches the baseline the
    # restore below is compared with, as it does when the file is skipped.
    mv "$vault/secret.bin" "$SC_DIR/secret.bin.aside"
    run_bfs_from "$third" "$vault" push --max-ram 2048
    assert_ok
    assert_dir "$SC_DIR/vault-cache"
    assert_dir "$SC_DIR/vault-temp"
  else
    deny_read "$vault/secret.bin"
    if cat "$vault/secret.bin" >/dev/null 2>&1; then
      restore_read "$vault/secret.bin"
      _fail "could not make secret.bin unreadable, the scenario would test nothing"
    fi
    run_bfs_from "$third" "$vault" push --max-ram 2048
    # Read access comes back before any assertion: a failing one exits the
    # scenario, and on Windows a lock still held would stop its workspace from
    # being removed.
    restore_read "$vault/secret.bin"
    assert_fail
    assert_out_contains 'secret.bin'
    assert_out_contains 'Backup data cached'
    assert_file "$SC_DIR/vault-cache/push.blob.pending"
    assert_dir "$SC_DIR/vault-temp"
  fi
  local stray
  for stray in "$SC_DIR/a/vault-cache" "$SC_DIR/a/vault-temp" "$SC_DIR/b/c/vault-cache" "$SC_DIR/b/c/vault-temp"; do
    if [ -e "$stray" ]; then
      _fail "the setting resolved against the directory a command started in: $stray exists"
    fi
  done

  # The resume runs through `bfs --cwd` from the repository root - a third
  # starting directory - and must find the same data.
  if [ "$as_root" = "0" ]; then
    run_bfs "$vault" push --cache
    assert_ok
  fi
  assert_state "$vault" latest_version 1

  local base="$SC_DIR/baseline.txt"
  if [ -e "$vault/secret.bin" ]; then
    mv "$vault/secret.bin" "$SC_DIR/secret.bin.aside"
  fi
  snapshot_hashes "$vault" "$base"
  wipe_working_tree "$vault"
  run_bfs "$vault" pull --yes
  assert_ok
  assert_restored "$vault" "$base"

  # A relative value already in config.json - the shape releases that stored
  # the typed path wrote - is read against the backup directory too, and so is
  # a relative one-shot flag. Each push runs from third/, so the wrong anchor
  # would leave its directory under b/c/.
  node -e '
    const fs = require("node:fs");
    const [file] = process.argv.slice(1);
    const cfg = JSON.parse(fs.readFileSync(file, "utf8"));
    cfg.cache_dir = "../stored-cache";
    fs.writeFileSync(file, JSON.stringify(cfg, null, 2));
  ' "$(winpath "$vault/.bfs/config.json")"
  run_bfs_from "$third" "$vault" push --temp-dir ../once-temp
  assert_ok
  assert_state "$vault" latest_version 2
  assert_dir "$SC_DIR/stored-cache"
  assert_dir "$SC_DIR/once-temp"
  for stray in "$SC_DIR/b/c/stored-cache" "$SC_DIR/b/c/once-temp"; do
    if [ -e "$stray" ]; then
      _fail "the setting resolved against the directory a command started in: $stray exists"
    fi
  done

  # Control: an absolute path already names one directory and is stored as
  # given - the backup directory is not prefixed to it.
  local shared="$SC_DIR/shared-cache"
  run_bfs_from "$elsewhere" "$vault" config --cache-dir "$(winpath "$shared")"
  assert_ok
  _assert_setting "$vault" cache_dir "$shared"
  return 0
}
