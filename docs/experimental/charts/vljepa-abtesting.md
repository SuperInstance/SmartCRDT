# vljepa-abtesting

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-abtesting.md instead. -->

A/B tests of interfaces, with statistics and a dashboard.

## Rocks

- Notifications are not sent (`Dashboard.ts:375`).

## Worth keeping

- All 246 tests pass, and nothing in it needs the model. The statistics are useful by themselves.

## To resume

- Three type errors and a `package.json` are all that is missing.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-abtesting.json).

| | |
|---|---|
| Where | [`packages/vljepa-abtesting`](../../../packages/vljepa-abtesting) |
| Size | 4,615 lines in 16 files, and 7 test files |
| Tests | 246 passed, 0 failed |
| Type errors | 3 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
