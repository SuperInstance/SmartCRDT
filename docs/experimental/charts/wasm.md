# wasm

<!-- Written by scripts/experimental/chart.mjs. Change notes/wasm.md instead. -->

TypeScript front for the WebAssembly build of `native/`.

## Rocks

- It has no tests, and imports files that `native/wasm/build.sh` has to produce first. They are not in the repository.

## Worth keeping

- The Rust crate behind it compiles; see [native](native.md).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/wasm.json).

| | |
|---|---|
| Where | [`packages/wasm`](../../../packages/wasm) |
| Size | 704 lines in 7 files, and 0 test files |
| Tests | none |
| Type errors | 7 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
