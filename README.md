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

## Releases

`wesley-typescript-syntax` is published to crates.io from an annotated tag on main by the release workflow; [RELEASING.md](RELEASING.md) describes the procedure. `wesley-emit-typescript` is not published from this repository yet (flyingrobots/wesley#882).

## License

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
