# app-registry

<!-- Written by scripts/experimental/chart.mjs. Change notes/app-registry.md instead. -->

Stores application manifests, works out what they depend on, and distributes them.

## Rocks

- Component installation is simulated (`AppRegistry.ts`, `isInstalled = false; // Simulated check`). `@lsi/manager` has a real installer to call.

## Why tests fail

- The default configuration that is generated from a manifest comes out undefined.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/app-registry.json).

| | |
|---|---|
| Where | [`packages/app-registry`](../../../packages/app-registry) |
| Size | 2,113 lines in 4 files, and 1 test file |
| Tests | 33 passed, 1 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `js-yaml`, `semver` |

### What the 1 failing test said

| Times | Message | For example |
|---:|---|---|
| 1 | `AssertionError: expected undefined to be defined` | AppRegistry > Config Generation > should generate default config from manifest<br>`packages/app-registry/src/AppRegistry.test.ts:453:42` |
