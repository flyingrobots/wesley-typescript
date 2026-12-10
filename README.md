# wesley-typescript

The [Wesley](https://github.com/flyingrobots/wesley) TypeScript target
generates declarations, operation bindings and little-endian binary codecs.
It reads Wesley IR and carries directive metadata without interpreting it.
See [the emitter migration](https://github.com/flyingrobots/wesley/issues/882).

## Generate TypeScript declarations

Run the standalone target with Bun and a Wesley 0.4.0-alpha.2 IR document.

```sh
bun install --frozen-lockfile
wesley schema lower --schema schema.graphql --json --human |
  bun typescript/src/cli.ts --human
```

Pass an IR file as a positional argument to read it from disk. The default
output is JSON Lines. Use `--human` for TypeScript source or `--schema`
for the output schemas. The program validates the IR against the schema in
the Wesley 0.4.0-alpha.2 release.

For request and response bindings, pass the operation listing from the
same GraphQL schema. It supplies the root type names, including custom
query, mutation and subscription roots.

```sh
wesley schema lower --schema schema.graphql --json --human > schema.ir.json
wesley schema operations --schema schema.graphql --json --human > schema.operations.json
bun typescript/src/cli.ts --human --operations schema.operations.json schema.ir.json
```

Pass `--le-binary` to generate the little-endian codec module. Its runtime
must export `CodecError`, `Reader` and `Writer`. Use `--codec-import` to set
the module specifier when the runtime is at a different path from
`../../codec.js`.

The CLI reports unsupported LE-binary requests for non-null operation
arguments with defaults. The shared wire format for omission is tracked in
[Wesley #985](https://github.com/flyingrobots/wesley/issues/985).

## How it generates code

The Bun CLI uses the TypeScript compiler factory to create declarations,
operation bindings and codec syntax trees. The TypeScript printer renders
those trees as source. CI compares repeated output byte for byte, checks
the golden modules with strict TypeScript, and verifies a codec fixture
against the Rust target's bytes.

Browser applications can bundle `typescript/src/models.ts` with Bun's browser target. The `emitModels` function takes validated IR and an optional operation listing and returns the same TypeScript declarations as the CLI.

The `wesley-typescript-syntax` Rust library builds interfaces and type
aliases with SWC for consumers such as
[wesley-parley](https://github.com/flyingrobots/wesley-parley). The retained
Rust emitter in `crates/wesley-emit-typescript` supplies the compatibility
fixtures for the Bun port.

## Parity with Wesley's built-in emitters

Wesley still ships its own TypeScript emitters, `wesley emit typescript` and `wesley emit le-binary-typescript`, until [the emitter migration](https://github.com/flyingrobots/wesley/issues/882) removes them. The parity check runs those emitters and this target over every `.graphql` file tracked in a Wesley checkout and compares the two modules for each. CI runs it in the `parity` job against the Wesley revision named in `typescript/parity/expectations.json`.

To run it yourself, check out flyingrobots/wesley at that revision, build its `wesley` binary, and pass both to the check.

```sh
WESLEY_REPO="${WESLEY_REPO:?set WESLEY_REPO to a flyingrobots/wesley checkout}"
git -C "$WESLEY_REPO" checkout --detach "$(jq --raw-output .wesley.revision typescript/parity/expectations.json)"
cargo build --release --locked --bin wesley --manifest-path "$WESLEY_REPO/Cargo.toml"
bun run parity --wesley-repo "$WESLEY_REPO" --wesley-bin "$WESLEY_REPO/target/release/wesley" --human
```

_Listing 1. Running the parity check. The checkout command moves that checkout to the pinned revision; use a separate worktree if it holds other work._

With `--human` the check prints one line for each case that is not in parity, then a summary. Without it, the check prints one JSON record for every case and a summary record; `--schema` prints their schemas. Both emitters' outputs stay in the work directory, which `--work-dir` sets.

```text
accepted	test/fixtures/examples/ecommerce.graphql (le-binary)	external-refuses: No LE-binary codec is defined for UUID	flyingrobots/wesley#1034
defect	test/fixtures/composition/core.graphql (models)	external-refuses: Invalid Wesley IR (version "1.0.0"): data must NOT have additional properties	flyingrobots/wesley-typescript#19
47 fixtures, 94 cases: 75 in parity, 9 accepted, 10 known defects, 0 unexpected. Outputs are in <work directory>.
```

_Listing 2. Abridged output of the check at Wesley `713a6cd0` on 2026-12-09: two of its 19 case lines, and the summary. Each fixture is one case in each of two modes, `models` and `le-binary`._

Two modules are the same when their tokens are the same. The two printers spell some syntax differently, and the check ignores only the spellings in Table 1.

| The built-in emitter prints | This target prints |
| --- | --- |
| Two-space or four-space indentation, and blank lines between declarations | Four-space indentation and no blank lines |
| `'single'` or `"double"` quotes | `"double"` quotes |
| A trailing comma after the last item of a list | No trailing comma |
| No separator after the last member of an inline object type | A `;` after every member |
| A leading bar on a multi-line union, also when it has one member: `\| 'ONE'` | `"ONE"` |
| `id: string` and `v.id` in codec modules | `"id": string` and `v["id"]` |
| `(r) => ...` | `r => ...` |
| A bare `//` line and a `// ─── type Name ───` banner before each codec section | Neither comment |

_Table 1. The spellings the check treats as the same. Every other token and every other comment must be identical, in the same order._

A case is in parity when both modules are the same, or when Wesley refuses to lower the schema, so that neither emitter produces anything. Every other outcome fails the check unless `typescript/parity/expectations.json` records it, with the exact message, as one of the two kinds in Table 2.

| Status | Meaning | The check fails when |
| --- | --- | --- |
| `accepted` | An intentional difference, with its reason. The [changelog](CHANGELOG.md) lists each one. | The difference stops happening or its message changes |
| `defect` | A bug in this target, with its open issue | The bug stops reproducing, so the entry must be removed with the fix |

_Table 2. The two kinds of recorded difference. An entry that no longer matches what happens fails the check, so the file cannot go stale._

To compare against a newer Wesley, change `wesley.revision` in the expectations file and run the check; it lists every case whose outcome changed.

## Releases

`wesley-typescript-syntax` is published to crates.io from an annotated tag on main by the release workflow; [RELEASING.md](RELEASING.md) describes the procedure. `wesley-emit-typescript` is not published from this repository yet (flyingrobots/wesley#882).

## License

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
