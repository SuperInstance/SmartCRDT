# state

<!-- Written by scripts/experimental/chart.mjs. Change notes/state.md instead. -->

One base class for state, with history, change notices and saving.

## Rocks

- Asking for compression when saving has no effect (`StatePersistence.ts:183`).

## Worth keeping

- All tests pass.

## To resume

- Correct the 13 type errors and give it a `package.json`; then it can become required.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/state.json).

| | |
|---|---|
| Where | [`packages/state`](../../../packages/state) |
| Size | 2,061 lines in 14 files, and 5 test files |
| Tests | 85 passed, 0 failed |
| Type errors | 13 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
