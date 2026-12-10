#!/usr/bin/env bash
# Moriarty probe: lower a schema with the pinned Wesley binary, then run the
# head target over the IR with and without schemaDirectives, in models and
# le-binary modes, with the operation listing. Writes only under this probes
# directory. Usage: bash run-probe.sh <name>   (expects <name>.graphql here)
set -u
P=round-1/evidence/moriarty/probes
W=$TMPDIR/…
CLI=$TMPDIR/…
N="$1"
cd "$P" || exit 9
"$W" --human schema lower --schema "$N.graphql" --json > "$N.ir.json" 2> "$N.lower.err"
echo "lower exit $?"
"$W" --human schema operations --schema "$N.graphql" --json > "$N.ops.json" 2> "$N.ops.err"
echo "operations exit $?"
jq 'del(.schemaDirectives)' "$N.ir.json" > "$N.stripped.ir.json"
echo "IR version: $(jq -r .version "$N.ir.json")  schemaDirectives: $(jq -c .schemaDirectives "$N.ir.json")"
for mode in models le-binary; do
  flags=(--human)
  [ "$mode" = le-binary ] && flags+=(--le-binary)
  for variant in ir stripped.ir; do
    bun "$CLI" "${flags[@]}" --operations "$N.ops.json" "$N.$variant.json" > "$N.$variant.$mode.ts" 2> "$N.$variant.$mode.err"
    echo "$mode $variant exit $? stderr: $(head -c 300 "$N.$variant.$mode.err")"
  done
  if cmp -s "$N.ir.$mode.ts" "$N.stripped.ir.$mode.ts"; then echo "$mode: identical with and without schemaDirectives"; else echo "$mode: DIFFERENT"; fi
  # Built-in emitter for comparison
  cmd=typescript; [ "$mode" = le-binary ] && cmd=le-binary-typescript
  "$W" --human emit "$cmd" --schema "$N.graphql" --out "$N.builtin.$mode.ts" > /dev/null 2> "$N.builtin.$mode.err"
  echo "built-in $mode exit $?"
done
