# manifest-cli

<!-- Written by scripts/experimental/chart.mjs. Change notes/manifest-cli.md instead. -->

Command line for `manifest`.

## Rocks

- It has no tests, and its `merge` command inherits the losses described in [manifest](manifest.md).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/manifest-cli.json).

| | |
|---|---|
| Where | [`packages/manifest-cli`](../../../packages/manifest-cli) |
| Size | 509 lines in 1 file, and 0 test files |
| Tests | none |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `commander`, `inquirer`, `js-yaml` |
