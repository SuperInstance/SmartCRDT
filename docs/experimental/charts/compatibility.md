# compatibility

<!-- Written by scripts/experimental/chart.mjs. Change notes/compatibility.md instead. -->

Says whether versions of components work together, and plans migrations.

## Why tests fail

- The only test file does not load: `vi.mock` is called outside the top level of the module, which the current Vitest refuses.

## To resume

- Move the mock to the top of the file. Nothing is known about the behaviour until then.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/compatibility.json).

| | |
|---|---|
| Where | [`packages/compatibility`](../../../packages/compatibility) |
| Size | 891 lines in 2 files, and 1 test file |
| Tests | 0 passed, 0 failed |
| Files that do not load | 1 |
| Type errors | 23 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `semver`, `yaml` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/compatibility/src/CompatibilityChecker.test.ts` | `1 call in "packages/compatibility/src/CompatibilityChecker.test.ts" was defined outside of the module's top level scope:` |
