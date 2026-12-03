# wesley-typescript

A [Wesley](https://github.com/flyingrobots/wesley) target that emits TypeScript: declarations, operation bindings, and little-endian binary codecs.

Wesley compiles GraphQL SDL into an intermediate representation (IR), and does nothing else: it attaches no meaning to any directive and runs no targets. Every output language is its own repository, a standalone program and library that reads the IR (`wesley schema lower --json`). This one is a **generic** target: it emits TypeScript from a plain GraphQL schema without giving any directive a meaning, and it is the language tooling other targets (such as [wesley-parley](https://github.com/flyingrobots/wesley-parley)) render through. The decisions are recorded in flyingrobots/parley#116 and flyingrobots/wesley#882.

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

## Status

`crates/wesley-emit-typescript` is Wesley's TypeScript emitter, moved here with its history from flyingrobots/wesley at `bfff0f9a` (0.3.0-alpha.4) rather than rewritten. Its tests pass here against the published `wesley-core` 0.3.0-alpha.4. Wesley keeps its own copy until flyingrobots/wesley#882 removes it.

The emitter does not yet meet the rules below: it prints a private model with a hand-written printer and embeds its codec runtime as a string literal (audit on flyingrobots/wesley#882). Moving its printing onto a real TypeScript syntax tree is issue #1.

`crates/wesley-typescript-syntax` is the TypeScript syntax library that targets render through, and it does meet the rules. It builds exported interfaces and type aliases as an `swc_ecma_ast` tree and prints them with `swc_ecma_codegen`: the primitive, literal, named, array, union, inline object and `Record<string, T>` types; optional and readonly properties; keys that are not identifiers, as string-literal keys; and JSDoc on the module, declarations and properties, attached through swc's comment store. Invalid input is an error, not a panic, and every golden file is type-checked by `tsc --noEmit --strict`. Its first consumer is [wesley-parley](https://github.com/flyingrobots/wesley-parley) (flyingrobots/wesley-parley#1).

## How it generates code

The output is built as a syntax tree of the target language and printed by that language's printer. There is no string templating and no regex anywhere in the generator.

| Concern | Choice |
| --- | --- |
| Written in | Rust (stable) |
| Syntax tree | `swc_ecma_ast` |
| Printer | `swc_ecma_codegen` |
| Checked by | `tsc --noEmit --strict` on every golden file |

Rules every change keeps:

- **No code as strings.** A generated identifier, literal or comment enters the output as a node of the tree, never by concatenating source text. Escaping is the printer's job.
- **Golden output is checked by the real toolchain.** Every golden file is compiled or type-checked in CI by the toolchain named above, not only compared byte for byte.
- **Deterministic to the byte.** The same IR and options give the same bytes on every machine. CI runs the generator twice and compares.
- **The IR is the only input.** The target reads the published IR (flyingrobots/wesley#881) and never depends on Wesley's internals.

## Releases

`wesley-typescript-syntax` is published to crates.io from an annotated tag on main by the release workflow; [RELEASING.md](RELEASING.md) describes the procedure. `wesley-emit-typescript` is not published from this repository yet (flyingrobots/wesley#882).

## License

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
