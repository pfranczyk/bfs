# shellcheck shell=bash
# Output that cannot be written - a reader that stops early, a full disk -
# must not cut a command short.
#
# `bfs push | head -n 1` is an ordinary way to glance at a run: head takes the
# first line and exits, closing the pipe. Every later write to that pipe then
# fails with EPIPE. That failure belongs to the reader going away, not to the
# backup - the command has to finish its work, leave a complete version behind
# and drop its lock, exactly as it would with nobody piping its output anywhere.
#
# Proof: pull and push run with their output piped into `head -n 1` - each
# once with stdout alone and once with stderr folded in (`2>&1`), since the
# progress indicator, warnings and errors write to stderr. Each must exit 0 and
# leave the result of a normal run: the tree restored byte-for-byte (SHA-256),
# a new version on every provider with no push.lock left behind. On Linux push
# also runs with stdout, then stderr, sent to /dev/full, a destination that
# refuses every write (ENOSPC): where the output goes is no more the backup's
# business than who reads it. Every case runs on its own, so one failure does
# not hide the others.
#
# `--lang en` is load-bearing, not a language switch (the harness already sets
# English): it makes the CLI print "Language set to: en" as its very first
# stdout line, before any work starts. head exits on that line, so the work
# itself runs against a closed pipe - the shape that cost a whole version in
# the released CLI. Node's console absorbs the first failed write and not a
# later one, so a stdout-only case proves anything only when at least two
# lines follow the one head takes; the guard below checks that a normal run
# prints three or more. The `2>&1` cases do not hang on that count: the
# progress indicator writes to stderr outside console's protection.

SCENARIO_NAME="push and pull finish when the reader of their output exits early"
SCENARIO_DESC="3L 2/1; pull and push, each | head -n 1 and 2>&1 | head -n 1, plus push with stdout and with stderr sent to /dev/full on Linux -> each exits 0 with its normal result (SHA-256 tree, new version, no push.lock)"
REQUIRES_LOCAL=3
REQUIRES_FTP=0

# Runs bfs with its output piped into `head -n 1`. The first argument is
# `stdout` (stderr kept aside) or `both` (stderr folded into the pipe). Sets
# BFS_EXIT to bfs's own exit code, not head's.
_run_bfs_into_head() {
  local mode="$1" workdir="$2"
  shift 2
  local err_file
  err_file="$(mktemp "${RUN_WS:-/tmp}/bfs-stderr.XXXXXX")"
  BFS_STDOUT=""
  if [ "$mode" = "both" ]; then
    "$TSX" "$BFS_ENTRY" --cwd "$(winpath "$workdir")" "$@" 2>&1 </dev/null | head -n 1 >/dev/null
    BFS_EXIT="${PIPESTATUS[0]}"
  else
    "$TSX" "$BFS_ENTRY" --cwd "$(winpath "$workdir")" "$@" 2>"$err_file" </dev/null | head -n 1 >/dev/null
    BFS_EXIT="${PIPESTATUS[0]}"
  fi
  BFS_STDERR="$(cat "$err_file")"
  [ "$mode" = "both" ] && BFS_STDERR="(stderr went into the pipe as well)"
  rm -f "$err_file"
  BFS_OUT="$BFS_STDERR"
  if [ "${VERBOSE:-0}" = "1" ]; then
    printf '    \033[36m$ bfs %s | head -n 1 (%s)\033[0m -> exit %s\n' "$*" "$mode" "$BFS_EXIT"
  fi
}

_expect_exit0() {
  [ "$BFS_EXIT" = "0" ] || _fail "$1 exited $BFS_EXIT instead of 0. Stderr:
$BFS_STDERR"
}

# The closed pipe is the reader's business: the command must not report it,
# not even as a line on stderr after an otherwise successful run.
_expect_no_epipe_report() {
  if printf '%s' "$BFS_STDERR" | grep -q 'EPIPE'; then
    _fail "$1 reported the closed pipe on stderr:
$BFS_STDERR"
  fi
}

# _expect_lines_after_first <label> - a normal run must print at least two
# lines after the one head lets through: console absorbs the first failed
# write on its own, so only a second one tests the command.
_expect_lines_after_first() {
  if [ "$(printf '%s\n' "$BFS_STDOUT" | grep -c .)" -lt 3 ]; then
    _fail "a normal $1 printed fewer than three stdout lines, so its piped run meets at most one failed write, which console absorbs anyway. Stdout:
$BFS_STDOUT"
  fi
}

scenario_run() {
  local vault="$SC_DIR/vault" name="bfs160"
  local base1="$SC_DIR/base1.txt" base2="$SC_DIR/base2.txt"
  local failed=() i

  make_fixtures "$vault"
  build_pool "$SC_DIR" 3 0 "$name"
  run_bfs "$vault" init "$name" --ci --no-enc --no-compress \
    --data-shards 2 --parity-shards 1 "${PROVIDER_ARGS[@]}"
  assert_ok
  snapshot_hashes "$vault" "$base1"

  # Guards: normal runs of both commands print more than the one line head lets
  # through, so the piped runs below really do write into a closed pipe.
  run_bfs "$vault" push --lang en
  assert_ok
  _expect_lines_after_first push
  assert_state "$vault" latest_version 1
  wipe_working_tree "$vault"
  run_bfs "$vault" pull --yes --lang en
  assert_ok
  _expect_lines_after_first pull
  assert_restored "$vault" "$base1"

  # pull | head -n 1
  wipe_working_tree "$vault"
  if ! (
    _run_bfs_into_head stdout "$vault" pull --yes --lang en
    _expect_exit0 "pull | head -n 1"
    _expect_no_epipe_report "pull | head -n 1"
    assert_restored "$vault" "$base1"
  ); then
    failed+=("pull")
    wipe_working_tree "$vault"
    run_bfs "$vault" pull --yes
    assert_ok
  fi
  assert_restored "$vault" "$base1"

  # pull 2>&1 | head -n 1
  wipe_working_tree "$vault"
  if ! (
    _run_bfs_into_head both "$vault" pull --yes --lang en
    _expect_exit0 "pull 2>&1 | head -n 1"
    assert_restored "$vault" "$base1"
  ); then
    failed+=("pull-2>&1")
    wipe_working_tree "$vault"
    run_bfs "$vault" pull --yes
    assert_ok
  fi
  assert_restored "$vault" "$base1"

  # push | head -n 1
  mutate_fixtures "$vault"
  snapshot_hashes "$vault" "$base2"
  if ! (
    _run_bfs_into_head stdout "$vault" push --lang en
    _expect_exit0 "push | head -n 1"
    _expect_no_epipe_report "push | head -n 1"
    assert_state "$vault" latest_version 2
    for i in 0 1 2; do
      assert_file "$(shard_file "$i" 2)"
    done
    assert_lock_absent "$vault"
    # A complete version is one that restores: pull it back and compare.
    wipe_working_tree "$vault"
    run_bfs "$vault" pull --version 2 --yes
    assert_ok
    assert_restored "$vault" "$base2"
  ); then
    failed+=("push")
    # A push killed halfway leaves its lock; clear it so the next case starts
    # from a vault a normal run would leave.
    rm -f "$vault/.bfs/push.lock"
  fi

  # push 2>&1 | head -n 1
  printf 'one more\n' >"$vault/stderr-case.txt"
  if ! (
    local before
    before="$(sed -n 's/.*"latest_version": \([0-9]*\).*/\1/p' "$vault/.bfs/state.json")"
    _run_bfs_into_head both "$vault" push --lang en
    _expect_exit0 "push 2>&1 | head -n 1"
    assert_state "$vault" latest_version "$((before + 1))"
    for i in 0 1 2; do
      assert_file "$(shard_file "$i" "$((before + 1))")"
    done
    assert_lock_absent "$vault"
  ); then
    failed+=("push-2>&1")
  fi

  # push > /dev/full and push 2> /dev/full - a destination that refuses every
  # write (ENOSPC) rather than a reader that left, once for stdout and once for
  # stderr, where the progress indicator writes outside console's protection.
  # Linux only: the device does not exist elsewhere.
  local stream
  if [ "$(uname -s)" = "Linux" ] && [ -w /dev/full ]; then
    for stream in stdout stderr; do
      printf 'full disk %s\n' "$stream" >"$vault/full-$stream.txt"
      if ! (
        local before err_file
        before="$(sed -n 's/.*"latest_version": \([0-9]*\).*/\1/p' "$vault/.bfs/state.json")"
        err_file="$(mktemp "${RUN_WS:-/tmp}/bfs-stderr.XXXXXX")"
        BFS_EXIT=0
        if [ "$stream" = "stdout" ]; then
          "$TSX" "$BFS_ENTRY" --cwd "$(winpath "$vault")" push --lang en >/dev/full 2>"$err_file" </dev/null || BFS_EXIT=$?
          BFS_STDERR="$(cat "$err_file")"
        else
          "$TSX" "$BFS_ENTRY" --cwd "$(winpath "$vault")" push --lang en >/dev/null 2>/dev/full </dev/null || BFS_EXIT=$?
          BFS_STDERR="(stderr went to /dev/full)"
        fi
        rm -f "$err_file"
        _expect_exit0 "push with $stream sent to /dev/full"
        assert_state "$vault" latest_version "$((before + 1))"
        assert_lock_absent "$vault"
      ); then
        failed+=("push-$stream>/dev/full")
        rm -f "$vault/.bfs/push.lock"
      fi
    done
  fi

  if [ "${#failed[@]}" -gt 0 ]; then
    _fail "cut short by a failed write to its output: ${failed[*]}"
  fi
  return 0
}
