The training loop: checkpoints, schedules, metrics.

## Rocks

- **Checkpoints were deleted as they were saved** until 23 December 2026. Pruning kept what was left after the best and the newest, and deleted those: the first best model was gone before `save` returned. This is corrected. Anything trained with an earlier version may have lost its best state.
- After a restart, ordinary checkpoints are not found again: they are saved as `checkpoint_epoch5_…`, and the search wants a type in between. Those marked best, last or manual are found.
- Gradients are reported and not clipped, and an exploding gradient does not stop the run (`GradientMonitor.ts:166`).
- The schedule that lowers the learning rate when progress stops returns the current rate unless it is given the metric separately (`LRScheduler.ts:137`).

## Why tests fail

- What is left is spread over the metrics, early stopping and the schedules. Not traced.
