# vljepa-federation

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-federation.md instead. -->

Loads parts of an interface from other servers while it runs.

## Rocks

- The hash in the manifest is a placeholder, so what is loaded from another server is not verified (`ManifestGenerator.ts:98`).

## Why tests fail

- Thirty need a browser's `document`. The error classes are exported twice.

## To resume

- Write real hashes and refuse what does not match, before loading code from elsewhere.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-federation.json).

| | |
|---|---|
| Where | [`packages/vljepa-federation`](../../../packages/vljepa-federation) |
| Size | 8,472 lines in 29 files, and 7 test files |
| Tests | 154 passed, 43 failed |
| Type errors | 20 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `semver`, `vite` |

### What the 43 failing tests said

| Times | Message | For example |
|---:|---|---|
| 30 | `ReferenceError: document is not defined` | end-to-end scenarios > should handle hot swap with state preservation<br>`packages/vljepa-federation/test/FederationIntegration.test.ts:345:23` |
| 5 | `FederationError: Remote container not found: remote…` | FederationHost > module loading > should load module from remote<br>`packages/vljepa-federation/src/federation/FederationHost.ts:139:13` |
| 2 | `AssertionError: expected undefined to be { Object (createElement) } // Object.is equality` | end-to-end scenarios > should handle shared dependencies across modules<br>`packages/vljepa-federation/test/FederationIntegration.test.ts:338:23` |
| 1 | `TypeError: cache.getCached is not a function` | end-to-end scenarios > should load remote module with caching<br>`packages/vljepa-federation/test/FederationIntegration.test.ts:295:26` |
| 1 | `TypeError: customLoader.getConfig is not a function` | ModuleLoader > initialization > should create with custom config<br>`packages/vljepa-federation/test/ModuleLoader.test.ts:48:27` |
| 1 | `TypeError: loader.getConfig is not a function` | ModuleLoader > initialization > should get config<br>`packages/vljepa-federation/test/ModuleLoader.test.ts:52:29` |
| 1 | `Error: Test timed out in …ms.` | ModuleLoader > error handling > should use fallback after max retries<br>`packages/vljepa-federation/test/ModuleLoader.test.ts:138:5` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | SharedDeps > singleton management > should get all singletons<br>`packages/vljepa-federation/test/SharedDeps.test.ts:138:24` |
| 1 | `AssertionError: expected '….…' to be '….…' // Object.is equality` | VersionManager > version resolution > should resolve exact version<br>`packages/vljepa-federation/test/VersionManager.test.ts:123:35` |
