#!/bin/bash
# Moriarty probe: stands in for the `wesley` binary. `schema lower` and
# `schema operations` replay the documents the real binary printed in the
# earlier real run (real-run/work). `emit ...` exits 0 for a fixture that
# lowered and writes NO file, so no built-in emitter output is produced.
set -euo pipefail
saved=<case>/evidence/moriarty/real-run/work
repo=<tmp>/wt-wesley-1084
log=<case>/evidence/moriarty/stale-probe/fake-wesley.log
schema=""
previous=""
for argument in "$@"; do
  if [ "$previous" = "--schema" ]; then schema=$argument; fi
  previous=$argument
done
relative=${schema#"$repo"/}
directory="$saved/${relative//\//__}"
case "$2 $3" in
  "schema lower") cat "$directory/ir.json" ;;
  "schema operations") cat "$directory/operations.json" ;;
  "emit "*)
    test -f "$directory/ir.json"
    echo "emit $3 $relative: exit 0, wrote nothing" >> "$log"
    ;;
  *) exit 64 ;;
esac
