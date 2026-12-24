# learning

<!-- Written by scripts/experimental/chart.mjs. Change notes/learning.md instead. -->

Learns from use: which routes worked, on which hardware, for whom.

## Rocks

- The "privacy hash" of a query is a 32-bit checksum, not cryptography. Somebody who has a list of likely queries can find which one it was. Treat stored telemetry as if it held the text.
- The size of the telemetry is always reported as 0.

## Why tests fail

- Recorded queries do not show in the statistics at once. Not traced; they are held in memory and written every minute.

## To resume

- Use HMAC-SHA-256 with a key that is kept apart from the telemetry.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/learning.json).

| | |
|---|---|
| Where | [`packages/learning`](../../../packages/learning) |
| Size | 1,573 lines in 6 files, and 3 test files |
| Tests | 32 passed, 3 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 3 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `AssertionError: expected … to be greater than …` | LearningEngine > query recording > should record query successfully<br>`packages/learning/src/LearningEngine.test.ts:86:37` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | LearningEngine > query recording > should record multiple queries<br>`packages/learning/src/LearningEngine.test.ts:109:37` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | TelemetryCollector > retrieval > should get recent entries<br>`packages/learning/src/TelemetryCollector.test.ts:114:29` |
