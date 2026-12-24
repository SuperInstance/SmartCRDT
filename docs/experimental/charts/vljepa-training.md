# vljepa-training

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-training.md instead. -->

The training loop: checkpoints, schedules, metrics.

## Rocks

- **Checkpoints were deleted as they were saved** until 23 December 2026. Pruning kept what was left after the best and the newest, and deleted those: the first best model was gone before `save` returned. This is corrected. Anything trained with an earlier version may have lost its best state.
- After a restart, ordinary checkpoints are not found again: they are saved as `checkpoint_epoch5_…`, and the search wants a type in between. Those marked best, last or manual are found.
- Gradients are reported and not clipped, and an exploding gradient does not stop the run (`GradientMonitor.ts:166`).
- The schedule that lowers the learning rate when progress stops returns the current rate unless it is given the metric separately (`LRScheduler.ts:137`).

## Why tests fail

- What is left is spread over the metrics, early stopping and the schedules. Not traced.

## Measured

On 2026-12-24 at `0a70394-dirty` with Node v22.24.0. [All of it](../results/vljepa-training.json).

| | |
|---|---|
| Where | [`packages/vljepa-training`](../../../packages/vljepa-training) |
| Size | 8,159 lines in 23 files, and 11 test files |
| Tests | 329 passed, 24 failed |
| Type errors | 12 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `chalk`, `cli-table3`, `commander`, `ora` |

### What the 24 failing tests said

| Times | Message | For example |
|---:|---|---|
| 5 | `AssertionError: expected … to be … // Object.is equality` | EarlyStopping > Monitoring Validation Loss (min mode) > should stop after patience epochs<br>`packages/vljepa-training/test/EarlyStopping.test.ts:119:36` |
| 4 | `AssertionError: expected false to be true // Object.is equality` | TrainingPipeline > Stage Execution Order > should build execution order respecting dependencies<br>`packages/vljepa-training/test/TrainingPipeline.test.ts:281:30` |
| 3 | `AssertionError: expected … to be close to …, received difference is …, but expected …` | MetricsTracker > Aggregation > should compute mean aggregation<br>`packages/vljepa-training/test/MetricsTracker.test.ts:182:44` |
| 3 | `AssertionError: expected +… to be … // Object.is equality` | WandBLogger > Logging Scalars > should log multiple scalars<br>`packages/vljepa-training/test/WandBLogger.test.ts:80:39` |
| 2 | `Error: promise rejected "TypeError: Cannot read properties of unde…" instead of resolving` | EmbeddingVisualizer > Edge Cases > should handle empty embeddings<br>`packages/vljepa-training/test/Visualization.test.ts:137:63` |
| 1 | `TypeError: tracker.active is not a function` | MetricsTracker > Construction > should create tracker with config<br>`packages/vljepa-training/test/MetricsTracker.test.ts:63:22` |
| 1 | `AssertionError: expected [ { id: 'model-a:….…', …(…) }, …(…) ] to have a length of … but got …` | ModelRegistry > Listing Models and Versions > should list versions of a model<br>`packages/vljepa-training/test/ModelRegistry.test.ts:258:24` |
| 1 | `AssertionError: expected [ …(…) ] to have a length of … but got …` | ModelRegistry > Searching Models > should search by single tag<br>`packages/vljepa-training/test/ModelRegistry.test.ts:302:23` |
| 1 | `AssertionError: expected [ { id: 'model…:….…', …(…) }, …(…) ] to have a length of … but got …` | ModelRegistry > Searching Models > should search by multiple tags (AND)<br>`packages/vljepa-training/test/ModelRegistry.test.ts:308:23` |
| 1 | `AssertionError: expected [ 'tag…', 'tag…' ] to include 'tag…'` | ModelRegistry > Managing Tags > should add tags<br>`packages/vljepa-training/test/ModelRegistry.test.ts:343:29` |
| 1 | `AssertionError: expected undefined to be close to …, received difference is NaN, but expected …` | ModelRegistry > Comparing Models > should compare two models<br>`packages/vljepa-training/test/ModelRegistry.test.ts:504:48` |
| 1 | `AssertionError: expected … to be greater than …` | TrainingPipeline > Validation > should run validation at specified intervals<br>`packages/vljepa-training/test/TrainingPipeline.test.ts:493:34` |
