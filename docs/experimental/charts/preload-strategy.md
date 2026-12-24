# preload-strategy

<!-- Written by scripts/experimental/chart.mjs. Change notes/preload-strategy.md instead. -->

Predicts which modules will be needed and loads them early.

## Rocks

- `EventTrigger` returns a fixed list and simulates the loading (`EventTrigger.ts:565`). Nothing is loaded early.

## Why tests fail

- Two files need `cron`.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/preload-strategy.json).

| | |
|---|---|
| Where | [`packages/preload-strategy`](../../../packages/preload-strategy) |
| Size | 4,279 lines in 9 files, and 7 test files |
| Tests | 253 passed, 11 failed |
| Files that do not load | 2 |
| Type errors | 4 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `cron` |

### What the 11 failing tests said

| Times | Message | For example |
|---:|---|---|
| 3 | `AssertionError: expected … to be greater than …` | PredictiveEngine > Session-Based Predictions > should use co-access patterns<br>`packages/preload-strategy/test/PredictiveEngine.test.ts:214:34` |
| 2 | `AssertionError: expected … to be … // Object.is equality` | EventTriggerManager > Max Triggers > should track trigger count<br>`packages/preload-strategy/test/EventTrigger.test.ts:397:21` |
| 2 | `AssertionError: expected +… to be … // Object.is equality` | EventTriggerManager > Statistics > should respect execution history limit<br>`packages/preload-strategy/test/EventTrigger.test.ts:459:30` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'probability')` | UsageTracker > Co-Access Patterns > should calculate co-access probability<br>`packages/preload-strategy/test/UsageTracker.test.ts:229:26` |
| 1 | `AssertionError: expected undefined to be defined` | UsageTracker > Data Management > should merge imported data with existing<br>`packages/preload-strategy/test/UsageTracker.test.ts:451:52` |
| 1 | `AssertionError: expected { container: {}, version: '….…' } to be undefined` | FederationPreloadManager > HMR Awareness > should invalidate cache on HMR update<br>`packages/preload-strategy/test/federation.test.ts:225:22` |
| 1 | `Error: Remote module not found: remote-module-…` | FederationPreloadManager > Edge Cases > should handle zero cache TTL<br>`packages/preload-strategy/src/federation.ts:50:13` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/preload-strategy/test/PreloadManager.test.ts` | `Cannot find package 'cron' imported from packages/preload-strategy/src/TimeScheduler.ts` |
| `packages/preload-strategy/test/TimeScheduler.test.ts` | `Cannot find package 'cron' imported from packages/preload-strategy/src/TimeScheduler.ts` |
