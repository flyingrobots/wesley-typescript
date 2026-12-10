# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

### Added

- A parity check, `bun run parity`, runs Wesley's built-in `wesley emit typescript` and `wesley emit le-binary-typescript` and this target over every `.graphql` file in a Wesley checkout and compares the modules token by token. A module with a syntax error never matches, and neither does a pair of modules with nothing in them. A shebang line is compared like a comment. CI runs it against the Wesley revision in `typescript/parity/expectations.json`, and it fails on any outcome that file does not record. The README describes it (flyingrobots/wesley#1084).
- At Wesley `713a6cd0`, 36 of its 47 `.graphql` files lower to IR, and Wesley refuses the other 11, in `wesley schema lower` or `wesley schema operations` and in its built-in emitter, so that neither emitter produces a module. This target's declarations match the built-in emitter's for all 36, and its codecs for 26. The check's summary reports these as `62 matched` (the 62 pairs of modules it compared and found the same) and `22 not lowered` (the 11 refused files in both modes, where it compared nothing). The accepted differences are these:
  - The printer's spellings: indentation and blank lines, double quotes, no trailing commas, a `;` after every member of an inline object type, no leading bar on a union, `r => ...` for one arrow parameter, and, in codec modules, quoted property names and bracket access. The tokens are otherwise identical.
  - Codec modules have no `// ─── type Name ───` section banners and no bare `//` line in the header comment.
  - A schema that uses a custom scalar has no codec module. `--le-binary` exits 1 with `No LE-binary codec is defined for <scalar>`, where the built-in emitter writes a module that calls `_enc<scalar>` and `_dec<scalar>` without defining them and does not type-check (flyingrobots/wesley#1034). This is 10 of the 36 fixtures, `test/fixtures/composition/core-ext.graphql` (`Timestamp`) among them.
- The public syntax model supports readonly arrays and named references with type arguments.
  Compiler fixtures check assignments and reject mutations of generated readonly collections.
- The public syntax model supports named string index signatures in inline object types and
  an explicit `undefined` type. Compiler fixtures verify exact open-object types with required,
  optional and nullable properties (flyingrobots/wesley-typescript#16).

- A standalone Bun program validates Wesley 0.4.0-alpha.2 IR from a file or
  standard input and builds TypeScript declarations with the compiler API.
  The TypeScript printer uses four-space indentation and prints declarations
  without the blank lines used by the original Rust emitter.
- Distinct source type names remain distinct after TypeScript identifier
  escaping. For example, `string` becomes `_string2` when the schema also
  declares `_string`.
- Pass `--operations` with Wesley's operation listing to generate request
  types, response aliases and operation metadata. The compiler printer
  adds indentation around metadata and quotes its directive keys.
- Pass `--le-binary` to generate codec declarations and runtime ports.
  The compiler printer formats switch branches and types, and the generated
  codecs use quoted property names and bracket access. The golden request
  encodes to the same bytes as the Rust target.
- Reject an operation listing whose result type, argument types, defaults
  or argument order disagree with the IR. Reserve `Uint8Array` for the
  codec runtime's byte buffers.

### Fixed

- IR that carries `schemaDirectives`, the directives written on the `schema` definition or its extensions, is no longer refused with `data must NOT have additional properties`. The target validates IR against Wesley's IR schema at `713a6cd0`, the revision the parity check pins, which differs from the 0.4.0-alpha.2 schema only by that property. Schema-level directives do not change the generated declarations or codecs, and neither do they in the built-in emitter: for the 5 affected fixtures this target's modules now match the built-in emitter's in both modes, except the codecs of `core-ext.graphql`, which uses the custom scalar `Timestamp` and so has no codec module (flyingrobots/wesley-typescript#19).
- TypeScript model generation bundles for the browser without a Node-only dependency in operation validation.

## [0.1.0-alpha.1] - 2026-11-26

The first crates.io release of `wesley-typescript-syntax`. `wesley-emit-typescript` is not released from this repository yet.

### Added

- A release workflow (`.github/workflows/release.yml`) that publishes `wesley-typescript-syntax` from an annotated `v*` tag on main after a gate, an approval in the `crates-io` environment, and a check that the published crate builds and prints TypeScript that `tsc --strict` accepts; it then creates the GitHub release from this changelog. [RELEASING.md](RELEASING.md) describes the procedure.
- `wesley-typescript-syntax` carries its own LICENSE and NOTICE, so both travel in the published crate, and a test keeps them identical to the repository's. Its manifest names `rust-version = "1.88"`.

- `crates/wesley-typescript-syntax`, the generic TypeScript syntax library: `print_module` builds exported interfaces and type aliases as an `swc_ecma_ast` tree, attaches JSDoc through swc's comment store, and prints with `swc_ecma_codegen`; `is_identifier_name` decides when a property key must be a string literal. Invalid input is an `Error`. Golden files are type-checked by `tsc --noEmit --strict`, and a test rejects TypeScript source in the crate's string literals (flyingrobots/wesley-parley#1).
- Declaration names and `TsType::Ref` names refuse the words TypeScript reads as type keywords or operators in a type position (`keyof`, `infer`, `readonly`, `unique`, `asserts`, `is`, `intrinsic` and the predefined type names), which would print invalid source, and refuse `Record`, which `TsType::Record` prints and a declaration would shadow (review of #3).
- CI sets up Node 22 so the TypeScript compiler check runs.
- `crates/wesley-emit-typescript`, Wesley's existing emitter, moved from flyingrobots/wesley at `bfff0f9a` (0.3.0-alpha.4) with its history and the fixtures its tests read. It depends on the published `wesley-core` and `wesley-emit-codec` 0.3.0-alpha.4 (flyingrobots/wesley#882).
- The repository, its license, and the rules for how the target generates code (flyingrobots/parley#116, flyingrobots/wesley#882).

### Changed

- `wesley-typescript-syntax` is versioned `0.1.0-alpha.1`.
- `wesley-emit-typescript` has `publish = false`: its next release belongs to flyingrobots/wesley#882.
- CI pins every action by commit SHA and runs `cargo publish --dry-run` for `wesley-typescript-syntax`.
- The TypeScript compiler tests run `npx` one at a time: two parallel installs of `typescript@5` into an empty npm cache left a half-written package and failed CI with `Cannot find module '../lib/tsc.js'`.
- The syntax tree and printer named in the README are swc's (`swc_ecma_ast`, `swc_ecma_codegen`) rather than oxc's, because swc prints JSDoc comments attached to synthetic nodes.
