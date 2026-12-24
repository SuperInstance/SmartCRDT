# config-cli

<!-- Written by scripts/experimental/chart.mjs. Change notes/config-cli.md instead. -->

Command line for `@lsi/config`.

## Rocks

- It has no tests, and imports `table`, which is not a dependency, so it cannot start. `aequor config` in `@lsi/cli` does the same job, on the same tested `@lsi/config`.

## Measured

On 2026-12-24 at `0a70394-dirty` with Node v22.24.0. [All of it](../results/config-cli.json).

| | |
|---|---|
| Where | [`packages/config-cli`](../../../packages/config-cli) |
| Size | 613 lines in 2 files, and 0 test files |
| Tests | none |
| Type errors | 2 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `chalk`, `commander`, `inquirer`, `ora`, `table`, `yaml` |
