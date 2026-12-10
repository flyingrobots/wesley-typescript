#!/bin/bash
# Holmes probe: a stand-in for the wesley binary whose `emit` subcommand exits 0
# without writing anything. Every other subcommand goes to the real pinned binary.
# The parity CLI calls it as: <bin> --human <subcommand> ...
set -euo pipefail
real=<tmp>/wt-wesley-1084/target/release/wesley
if [ "${2:-}" = "emit" ]; then
  exit 0
fi
exec "$real" "$@"
