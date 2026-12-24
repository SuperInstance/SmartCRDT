# scale-strategy

<!-- Written by scripts/experimental/chart.mjs. Change notes/scale-strategy.md instead. -->

Starts and stops workers according to load, down to none.

## Rocks

- **It does not start or stop anything.** Scaling up, scaling down and starting from zero are empty functions, and the history records them as done.
- With a maximum of zero workers it begins with two, because the initial number is not checked against the maximum.

## Why tests fail

- Smoothing begins only when its window is full, so the first values are not smoothed.
- Not traced: a decision to scale down that is not made, and statistics that stay at zero. One further test fails only now and then, since it depends on timing.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/scale-strategy.json).

| | |
|---|---|
| Where | [`packages/scale-strategy`](../../../packages/scale-strategy) |
| Size | 5,150 lines in 19 files, and 6 test files |
| Tests | 204 passed, 9 failed |
| Type errors | 3 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 9 failing tests said

| Times | Message | For example |
|---:|---|---|
| 4 | `AssertionError: expected … to be greater than …` | ScaleManager > getStats > should return statistics<br>`packages/scale-strategy/test/ScaleManager.test.ts:409:37` |
| 1 | `AssertionError: expected 'none' to be 'down' // Object.is equality` | ScaleManager > evaluateScaling > should evaluate and recommend scale down<br>`packages/scale-strategy/test/ScaleManager.test.ts:95:34` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | ScaleManager > evaluateScaling > should apply aggressive policy<br>`packages/scale-strategy/test/ScaleManager.test.ts:158:36` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | ScaleManager > edge cases > should handle zero max workers<br>`packages/scale-strategy/test/ScaleManager.test.ts:453:51` |
| 1 | `AssertionError: expected false to be undefined` | ZeroStartHandler > checkState > should not scale to zero when disabled<br>`packages/scale-strategy/test/ZeroStartHandler.test.ts:120:39` |
| 1 | `AssertionError: expected … to be less than …` | QueueDepthMetric > should apply smoothing<br>`packages/scale-strategy/test/metrics.test.ts:44:26` |
