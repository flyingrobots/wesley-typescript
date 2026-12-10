#!/bin/bash
# Moriarty: runs one mutant worktree. Usage: run-mutant.sh NAME MODE
# MODE is one of: tests (bun test), real (the real parity run),
# false-binary (parity run with /usr/bin/false as the wesley binary),
# wrong-revision (parity run with the wesley-typescript head worktree as the Wesley checkout).
set -uo pipefail
name=${1:?mutant name}
mode=${2:?mode}
evidence=<case>/evidence/moriarty/mutants
pinned=<tmp>/wt-wesley-1084
head=<tmp>/bs-wts-18-head
worktree=<tmp>/bs-wts-18-moriarty-$name
if [ "$name" = "baseline" ]; then worktree=$head; fi
out=$evidence/$name
mkdir -p "$out"
cd "$worktree" || exit 1
git diff > "$out/$name.patch"
shasum -a 256 "$out/$name.patch" > "$out/$name.patch.sha256"
case "$mode" in
  tests)
    bun test > "$out/tests.stdout.txt" 2> "$out/tests.stderr.txt"
    ;;
  real)
    bun typescript/parity/cli.ts --wesley-repo "$pinned" --wesley-bin "$pinned/target/release/wesley" --work-dir "$out/work-real" --human > "$out/real.stdout.txt" 2> "$out/real.stderr.txt"
    ;;
  false-binary)
    bun typescript/parity/cli.ts --wesley-repo "$pinned" --wesley-bin /usr/bin/false --work-dir "$out/work-false-binary" --human > "$out/false-binary.stdout.txt" 2> "$out/false-binary.stderr.txt"
    ;;
  wrong-revision)
    bun typescript/parity/cli.ts --wesley-repo "$head" --wesley-bin "$pinned/target/release/wesley" --work-dir "$out/work-wrong-revision" --human > "$out/wrong-revision.stdout.txt" 2> "$out/wrong-revision.stderr.txt"
    ;;
  *)
    echo "unknown mode $mode" >&2
    exit 64
    ;;
esac
code=$?
echo "$name $mode exit=$code" | tee "$out/$mode.exit.txt"
