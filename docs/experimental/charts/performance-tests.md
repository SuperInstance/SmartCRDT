# performance-tests

<!-- Written by scripts/experimental/chart.mjs. Change notes/performance-tests.md instead. -->

A benchmark suite for the platform.

## Rocks

- **It measures simulations.** The cache benchmark builds its own small cache, embedding generation is `Math.random` in a loop, and so on. Numbers from here do not describe the packages.
- It has no tests, and does not compile.

## Worth keeping

- For real figures of the vector index, see [required-packages.md](../required-packages.md#measurements).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/performance-tests.json).

| | |
|---|---|
| Where | [`packages/performance-tests`](../../../packages/performance-tests) |
| Size | 6,945 lines in 20 files, and 0 test files |
| Tests | none |
| Type errors | 239 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `tinybench` |
