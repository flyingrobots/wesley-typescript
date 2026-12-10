#!/usr/bin/env bash
# Moriarty probe: default (JSON Lines) output of the head target for the
# p2-mixed IR, with and without schemaDirectives, in both modes. Writes only
# under this probes directory.
set -u
P=round-1/evidence/moriarty/probes
CLI=$TMPDIR/…
cd "$P" || exit 9
for flags in "" "--le-binary"; do
  for variant in ir stripped.ir; do
    bun "$CLI" $flags --operations p2-mixed.ops.json "p2-mixed.$variant.json" > "p2-mixed.$variant.jsonl${flags}.out" 2> "p2-mixed.$variant.jsonl${flags}.err"
    echo "flags=[$flags] $variant exit $? lines $(wc -l < "p2-mixed.$variant.jsonl${flags}.out")"
  done
  if cmp -s "p2-mixed.ir.jsonl${flags}.out" "p2-mixed.stripped.ir.jsonl${flags}.out"; then echo "identical"; else echo "DIFFERENT"; fi
done
