# shellcheck shell=bash
# Test fixtures: a varied directory tree exercising text, binary, empty files,
# nested directories and a Unicode filename. Content is fixed (except the random
# binary blob, which is snapshotted as a baseline right after creation), so the
# byte-for-byte roundtrip check is meaningful.

# make_fixtures <dir> - populate a fresh source tree.
make_fixtures() {
  local d="$1"
  mkdir -p "$d/data" "$d/nested/deep" "$d/assets"
  printf 'hello world\n' >"$d/hello.txt"
  printf '# Readme\n\nBFS CLI end-to-end fixture.\n' >"$d/readme.md"
  : >"$d/empty.txt"
  printf 'id,name,value\n1,alpha,100\n2,beta,200\n3,gamma,300\n' >"$d/data/numbers.csv"
  printf '{\n  "name": "fixture",\n  "nested": { "ok": true, "n": 42 }\n}\n' >"$d/data/config.json"
  printf 'deeply nested note\n' >"$d/nested/deep/note.txt"
  printf 'zażółć gęślą jaźń\n' >"$d/zażółć gęślą jaźń.txt"
  head -c 4096 /dev/urandom >"$d/assets/blob.bin"
}

# make_large_file <dir> <bytes> - add a larger binary file (integrity / chunking
# coverage, e.g. over FTP). Uses /dev/urandom; baseline snapshot captures it.
make_large_file() {
  local d="$1" bytes="$2"
  mkdir -p "$d/assets"
  head -c "$bytes" /dev/urandom >"$d/assets/large.bin"
}

# mutate_fixtures <dir> - change an existing file and add a new one, to produce
# a distinct next version.
mutate_fixtures() {
  local d="$1"
  printf 'hello world (edited)\n' >"$d/hello.txt"
  printf 'brand new file in v2\n' >"$d/new-file.txt"
}

# wipe_working_tree <dir> - remove everything but .bfs/, so a restore has to
# bring every file back instead of passing on files left from an earlier step.
wipe_working_tree() {
  find "$1" -mindepth 1 -maxdepth 1 ! -name .bfs -exec rm -rf {} +
}

# Holder of the share lock taken by deny_read on Windows: its shell PID and the
# flag file whose appearance tells it to let go. One file at a time.
_DENY_READ_HOLDER=""
_DENY_READ_RELEASE=""

# deny_read <file> - make <file> unreadable to bfs while a directory scan and
# stat still see it, so a push has to skip it. Pair every call with
# restore_read before the file is read, moved or removed, and before any
# assertion that can end the scenario. Callers confirm the effect (a read of
# the file must fail) and stop when it did not take.
#
# POSIX: chmod 000. root reads a file whatever its mode, so there the read
# still succeeds and the caller has to adapt.
#
# Windows: a background PowerShell holds the file open read-write with
# FileShare.None. A deny ACL is not enough: on an administrator token (how
# GitHub's Windows runner runs) Git Bash enables SeBackupPrivilege, bfs started
# from it inherits the privilege enabled and reads through any ACL - and also
# past a share lock whose holder opened the file for reading only. A holder
# with read-write access stops that reader too. The read then fails with
# EBUSY, and stat and readdir still work. The holder lets go when the release
# flag appears, or after two minutes, so a scenario that dies without
# restore_read leaves the file locked for that long at most. A holder that
# does not report the lock within ten seconds fails the scenario.
deny_read() {
  case "$(uname -s 2>/dev/null)" in
    MINGW* | MSYS* | CYGWIN*) ;;
    *)
      chmod 000 "$1"
      return 0
      ;;
  esac
  local base ready
  base="$(mktemp -u "${RUN_WS:-/tmp}/bfs-deny-read.XXXXXX")"
  ready="$base.ready"
  _DENY_READ_RELEASE="$base.release"
  BFS_LOCK_FILE="$(winpath "$1")" \
    BFS_LOCK_READY="$(winpath "$ready")" \
    BFS_LOCK_RELEASE="$(winpath "$_DENY_READ_RELEASE")" \
    powershell.exe -NoProfile -NonInteractive -Command '
      $h = [IO.File]::Open($env:BFS_LOCK_FILE, "Open", "ReadWrite", "None")
      try {
        New-Item -ItemType File -Path $env:BFS_LOCK_READY | Out-Null
        $until = (Get-Date).AddMinutes(2)
        while (-not (Test-Path -LiteralPath $env:BFS_LOCK_RELEASE) -and (Get-Date) -lt $until) {
          Start-Sleep -Milliseconds 100
        }
      } finally { $h.Close() }
    ' >/dev/null 2>&1 &
  _DENY_READ_HOLDER=$!
  local i
  for i in $(seq 1 100); do
    [ -e "$ready" ] && break
    sleep 0.1
  done
  if [ ! -e "$ready" ]; then
    restore_read "$1"
    _fail "deny_read: the process meant to lock $1 did not report the lock within 10 s"
  fi
  rm -f "$ready"
}

# restore_read <file> - undo deny_read. On Windows it signals the lock holder
# and waits for it to exit, so the file is free when this returns.
restore_read() {
  case "$(uname -s 2>/dev/null)" in
    MINGW* | MSYS* | CYGWIN*) ;;
    *)
      chmod 644 "$1"
      return 0
      ;;
  esac
  [ -n "$_DENY_READ_HOLDER" ] || return 0
  : >"$_DENY_READ_RELEASE"
  wait "$_DENY_READ_HOLDER" 2>/dev/null
  rm -f "$_DENY_READ_RELEASE"
  _DENY_READ_HOLDER=""
  _DENY_READ_RELEASE=""
}
