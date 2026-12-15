# shellcheck shell=bash
# After a recovery, push asks the operator to confirm where the backup pieces
# will be sent - the locations come from a location map nobody has vouched for.
# The question is only worth its answer if the list it asks about is on the
# screen when it is put.
#
# Push runs under a spinner, which redraws its own line and clears it when it
# stops for a prompt. So the check reads everything the terminal received up to
# the question and requires the intro and every provider with its path there.
# A long path may wrap on a terminal that ignores the requested width (Windows
# ConPTY), so line breaks are removed before the path is looked up.
#
# Proof: a real REPL session on a pseudo-terminal (run_bfs_pty) after a real
# `bfs recovery`. The operator declines, so no part of a new version reaches
# any provider and the locations stay unconfirmed.

SCENARIO_NAME="REPL push after recovery shows the recovered locations before asking to send"
SCENARIO_DESC="3L 2/1; recovery from p0; REPL push on a terminal: intro + p0..p2 with paths printed before 'Send backup data to these locations?'; declined -> nothing sent"
REQUIRES_LOCAL=3
REQUIRES_FTP=0

scenario_run() {
  local vault="$SC_DIR/vault" rec="$SC_DIR/rec" name="bfs159"
  local question="Send backup data to these locations?"

  make_fixtures "$vault"
  build_pool "$SC_DIR" 3 0 "$name"
  run_bfs "$vault" init "$name" --ci --no-enc --no-compress \
    --data-shards 2 --parity-shards 1 "${PROVIDER_ARGS[@]}"
  assert_ok
  run_bfs "$vault" push
  assert_ok

  mkdir -p "$rec"
  run_bfs "$rec" recovery --provider local --name "$name" \
    --bootstrap "--path $(winpath "${PV_LOCALDIR[0]}")"
  assert_ok
  printf 'changed\n' >"$rec/new.txt"

  local answers
  answers='[{"anchor":"bfs > ","value":"push"},'
  answers+='{"anchor":"'"$question"'","value":"n"},'
  answers+='{"anchor":"bfs > ","value":"exit"}]'
  run_bfs_pty "$rec" "$answers" --lang en
  assert_exit 0
  assert_out_contains "$question"

  # Everything the terminal received before the question was put, once flat.
  local before flat
  before="${BFS_OUT%%"$question"*}"
  flat="$(printf '%s' "$before" | tr '\r' '\n' | tr -d '\n')"
  if ! printf '%s' "$flat" | grep -qF "This backup was rebuilt by recovery."; then
    _fail "the recovered-locations intro was not on the screen before the question. Output:
$BFS_OUT"
  fi
  local i
  for i in 0 1 2; do
    if ! printf '%s' "$flat" | grep -qF "* p$i -> "; then
      _fail "p$i was not listed before the question. Output:
$BFS_OUT"
    fi
    if ! printf '%s' "$flat" | grep -qF "$(winpath "${PV_LOCALDIR[$i]}")"; then
      _fail "the path of p$i was not shown before the question. Output:
$BFS_OUT"
    fi
  done

  assert_state "$rec" locations_confirmed false
  assert_state "$rec" latest_version 1
  for i in 0 1 2; do
    assert_no_file "$(shard_file "$i" 2)"
  done
  return 0
}
