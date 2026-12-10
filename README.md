# wesley-typescript

The [Wesley](https://github.com/flyingrobots/wesley) TypeScript target
generates declarations, operation bindings and little-endian binary codecs.
It reads Wesley IR and carries directive metadata without interpreting it.
See [the emitter migration](https://github.com/flyingrobots/wesley/issues/882).

## Generate TypeScript declarations

Run the standalone target with Bun and a Wesley IR document.

```sh
bun install --frozen-lockfile
wesley schema lower --schema schema.graphql --json --human |
  bun typescript/src/cli.ts --human
```

Pass an IR file as a positional argument to read it from disk. The default
output is JSON Lines. Use `--human` for TypeScript source or `--schema`
for the output schemas. The program validates the IR against Wesley's IR
schema at `713a6cd0`, the revision the parity check pins. That schema is the
0.4.0-alpha.2 release's plus `schemaDirectives`, which holds the directives
written on the `schema` definition; no Wesley release carries it yet. The
target accepts schema-level directives and gives them no meaning, as the
built-in emitters do.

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
bun run --silent parity --wesley-repo "$WESLEY_REPO" --wesley-bin "$WESLEY_REPO/target/release/wesley" --human
```

_Listing 1. Running the parity check. The checkout command moves that checkout to the pinned revision; use a separate worktree if it holds other work. Without `--silent`, Bun prints the script's command line on stderr before the check's own output._

With `--human` the check prints one line for each case that is not in parity, then a summary. Without it, the check prints one JSON record for every case and a summary record; `--schema` prints their schemas. The summary record's `parity` is `matched` plus `notLowered`. Both emitters' outputs stay in the work directory, which `--work-dir` sets. The check reads `typescript/parity/expectations.json` unless `--expectations` names another file.

```text
accepted	test/fixtures/composition/core-ext.graphql (le-binary)	external-refuses: No LE-binary codec is defined for Timestamp	flyingrobots/wesley#1034
accepted	test/fixtures/examples/ecommerce.graphql (le-binary)	external-refuses: No LE-binary codec is defined for UUID	flyingrobots/wesley#1034
47 fixtures, 94 cases: 62 matched, 22 not lowered, 10 accepted, 0 known defects, 0 unexpected. Outputs are in <work directory>.
```

_Listing 2. Abridged output of the check at Wesley `713a6cd0` on 2026-12-10: two of its 10 case lines, and the summary. Each fixture is one case in each of two modes, `models` and `le-binary`. `matched` counts the pairs of modules that were compared and are the same; `not lowered` counts the cases where Wesley lowered nothing, so that no module was compared._

Two modules are the same when neither has a syntax error, at least one of them holds a statement or a comment, and their tokens and comments are the same. The two printers spell some syntax differently, so the check ignores the spellings in Table 1, in every module and whichever emitter printed them, and a byte order mark at the start of a module. It ignores nothing else; a shebang line is compared as the module's first comment.

| The built-in emitter prints | This target prints | What the check ignores |
| --- | --- | --- |
| Two-space or four-space indentation, and blank lines between declarations | Four-space indentation and no blank lines | All white space between tokens |
| `'single'` or `"double"` quotes | `"double"` quotes | How a string literal is quoted and escaped; its value is compared |
| A trailing comma after the last item of a list | No trailing comma | Commas in a list |
| No separator after the last member of an inline object type | A `;` after every member | The `;` or `,` after any member of an interface or object type, or its absence |
| A leading bar on a multi-line union, also when it has one member: `\| 'ONE'` | `"ONE"` | A bar before the first member of a union; a union of one member is that member |
| `id: string` and `v.id` in codec modules | `"id": string` and `v["id"]` | Quotes around a property name that is an identifier, in a type or an object literal, and `v["id"]` for `v.id`. `v?.["id"]` is compared as written |
| `(r) => ...` | `r => ...` | Parentheses around the parameters of an arrow function |
| A bare `//` line in the header comment of each codec module, and a `// ─── type Name ───` banner before each codec section | Neither comment | In the built-in module only: every comment that is a bare `//`, and every comment of the form `// ─── text ───`, wherever it is |

_Table 1. The spellings the check treats as the same. Every other token must be identical, in the same order. Comments are compared as one sequence for the module: the text and the order of the comments must be identical, but the declaration a comment sits beside is not compared. A JSDoc comment (`/** ... */`) is the exception: it is also compared as part of the statement it precedes, so moving it to another statement is a difference._

A case is in parity when both modules are the same. It is also in parity when Wesley refuses to lower the schema and the built-in emitter refuses it too, so that neither emitter produces anything, but only when `notLowered` in `typescript/parity/expectations.json` lists the fixture. An unlowered schema that is not listed fails the check, and so does a listed one that now lowers. The file can record one other outcome, under `differences`: a refusal by this target (`external-refuses`) for the fixtures and modes it names, with the exact message, as one of the two kinds in Table 2. Modules that differ, and a refusal by the built-in emitter alone, cannot be recorded; they always fail the check. An entry that names a fixture the checkout does not track fails it as well.

| Status | Meaning | The check fails when |
| --- | --- | --- |
| `accepted` | An intentional refusal by this target, with its reason. The [changelog](CHANGELOG.md) lists each one. | The refusal stops happening or its message changes |
| `defect` | A refusal that is a bug in this target, with its open issue | The bug stops reproducing, so the entry must be removed with the fix |

_Table 2. The two kinds of recorded refusal. An entry that no longer matches what happens fails the check, so a recorded entry cannot go stale._

To compare against a newer Wesley, change `wesley.revision` in the expectations file and run the check; it lists every case whose outcome changed. It does not list a fixture that matched and no longer exists at the new revision, because the file names only the fixtures that do not match. Compare the `fixtures` and `matched` counts in the summary with the earlier run's by hand.

## Releases

`wesley-typescript-syntax` is published to crates.io from an annotated tag on main by the release workflow; [RELEASING.md](RELEASING.md) describes the procedure. `wesley-emit-typescript` is not published from this repository yet (flyingrobots/wesley#882).

## License

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
