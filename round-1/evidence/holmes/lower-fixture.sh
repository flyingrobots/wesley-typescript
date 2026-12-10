#!/usr/bin/env bash
# Holmes probe H-A-3: re-lower the PR's test fixture with Wesley at 713a6cd0
# and compare it byte-for-byte with the committed IR fixture.
# Writes only inside the Holmes evidence directory (Wesley's receipt goes to cwd).
set -u
cd $TMPDIR/…
$TMPDIR/… schema lower \
  --schema $TMPDIR/… \
  --json --human > lowered-schema-directives.ir.json
echo "lower exit: $?"
cmp lowered-schema-directives.ir.json \
  $TMPDIR/…
echo "cmp exit: $?"
