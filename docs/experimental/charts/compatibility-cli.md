# compatibility-cli

<!-- Written by scripts/experimental/chart.mjs. Change notes/compatibility-cli.md instead. -->

Command line for `compatibility`.

## Rocks

- It has no tests, and imports `table`, which is not a dependency, so it cannot start.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/compatibility-cli.json).

| | |
|---|---|
| Where | [`packages/compatibility-cli`](../../../packages/compatibility-cli) |
| Size | 528 lines in 1 file, and 0 test files |
| Tests | none |
| Type errors | 1 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `chalk`, `commander`, `ora`, `table`, `yaml` |
