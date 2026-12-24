# vljepa-optimization

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-optimization.md instead. -->

Batches, caches and memory pools to make the model answer in under 50 ms.

## Rocks

- **`DynamicBatcher` returns `{ result: "dummy" }`** for every input. The latency it shows is that of doing nothing.
- In `ResultCache` a field named `stats` hides the method of the same name, so asking for statistics throws. That is 17 of the 25 failures.

## Why tests fail

- Not traced: five time out in `DynamicBatcher`.

## To resume

- Rename the field, as in `vljepa-video`.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-optimization.json).

| | |
|---|---|
| Where | [`packages/vljepa-optimization`](../../../packages/vljepa-optimization) |
| Size | 5,193 lines in 11 files, and 8 test files |
| Tests | 172 passed, 25 failed |
| Type errors | 53 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 25 failing tests said

| Times | Message | For example |
|---:|---|---|
| 10 | `TypeError: cache.stats is not a function` | Optimization Integration > Caching Integration > should cache and retrieve inference results<br>`packages/vljepa-optimization/test/OptimizationIntegration.test.ts:179:27` |
| 7 | `TypeError: this.l….stats is not a function` | HierarchicalCache > get and set > should store in both L1 and L2<br>`packages/vljepa-optimization/src/caching/ResultCache.ts:536:19` |
| 5 | `Error: Test timed out in …ms.` | DynamicBatcher > add > should resolve with result<br>`packages/vljepa-optimization/test/DynamicBatcher.test.ts:47:5` |
| 1 | `AssertionError: expected "vi.fn()" to be called … times, but got … times` | DeviceTuner > tuneForDevice > should cache device profiles<br>`packages/vljepa-optimization/test/AutoTuner.test.ts:300:24` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | MemoryOptimizer > optimize > should apply in-place optimizations<br>`packages/vljepa-optimization/test/MemoryOptimizer.test.ts:122:29` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | ResultCache > findSimilar > should return empty array if no similar embeddings<br>`packages/vljepa-optimization/test/ResultCache.test.ts:197:30` |
