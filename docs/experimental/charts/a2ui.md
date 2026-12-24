# a2ui

<!-- Written by scripts/experimental/chart.mjs. Change notes/a2ui.md instead. -->

Lets an agent describe a user interface as data, which a React 19 renderer then draws.

## Rocks

- The tests never render anything: `react` is not a dependency, and the renderer and its hooks have not been run.

## Worth keeping

- The component catalogue and the checks on untrusted descriptions pass.

## To resume

- Add `react` and `react-dom`, then a test that renders one of each component. Most type errors are missing React types and go away with them.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/a2ui.json).

| | |
|---|---|
| Where | [`packages/a2ui`](../../../packages/a2ui) |
| Size | 9,816 lines in 20 files, and 2 test files |
| Tests | 67 passed, 0 failed |
| Type errors | 309 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `react` |
