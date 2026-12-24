# crdt-native

<!-- Written by scripts/experimental/chart.mjs. Change notes/crdt-native.md instead. -->

TypeScript front for the Rust CRDTs in `native/`.

## Rocks

- It cannot work today: it imports `superinstance-native-ffi`, and `native/ffi` does not compile (see [native](native.md)). It has no tests either.

## Worth keeping

- `smartcrdt` (Python, in this repository) has the same data types, tested and in use.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/crdt-native.json).

| | |
|---|---|
| Where | [`packages/crdt-native`](../../../packages/crdt-native) |
| Size | 556 lines in 1 file, and 0 test files |
| Tests | none |
| Type errors | 10 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
