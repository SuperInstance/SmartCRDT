# vljepa-video

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-video.md instead. -->

Understands video at 30 frames per second.

## Rocks

- `VideoCapture` captures nothing, and `StreamProcessor` returns each frame as it came.
- In `FrameBuffer` a field named `stats` hides the method of the same name.

## Why tests fail

- The largest group is not a fault of the code: `EmbeddingStream.test.ts` calls `addAction`, which belongs to `ActionStream`.
- Eight tests use `i` outside its loop, and `VideoIntegration.test.ts` does not parse.

## To resume

- Correct the tests first. They hide the state of the code.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-video.json).

| | |
|---|---|
| Where | [`packages/vljepa-video`](../../../packages/vljepa-video) |
| Size | 8,990 lines in 26 files, and 7 test files |
| Tests | 169 passed, 113 failed |
| Files that do not load | 1 |
| Type errors | 16 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 113 failing tests said

| Times | Message | For example |
|---:|---|---|
| 16 | `TypeError: stream.addAction is not a function` | ActionStream > Adding Actions > should add action to stream<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:421:20` |
| 9 | `TypeError: buffer.stats is not a function` | FrameBuffer > Ring Buffer Type > should push frames to ring buffer<br>`packages/vljepa-video/test/FrameBuffer.test.ts:73:28` |
| 8 | `ReferenceError: i is not defined` | RealTimeScheduler > Frame Processing > should process all queued frames<br>`packages/vljepa-video/test/RealTimeScheduler.test.ts:133:51` |
| 7 | `AssertionError: expected undefined to be … // Object.is equality` | MetadataStream > Statistics > should track history size<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:790:33` |
| 4 | `TypeError: Cannot read properties of undefined (reading 'recoveryAction')` | DropoutHandler > Recovery > should provide recovery action<br>`packages/vljepa-video/test/LatencyTracker.test.ts:473:21` |
| 3 | `TypeError: stream.getHistory is not a function` | MetadataStream > Adding Metadata > should include flags<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:671:30` |
| 3 | `TypeError: stream.onStream is not a function` | MetadataStream > Adding Metadata > should flush on batch size<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:679:14` |
| 3 | `TypeError: buffer.getStats is not a function` | RingBuffer > Push/Pop Operations > should overwrite when full<br>`packages/vljepa-video/test/FrameBuffer.test.ts:359:28` |
| 3 | `AssertionError: expected … to be greater than …` | FrameProcessor > Frame Processing > should drop frame when queue is full<br>`packages/vljepa-video/test/FrameProcessor.test.ts:108:34` |
| 3 | `AssertionError: expected false to be true // Object.is equality` | FrameProcessor > Frame Processing > should handle processing errors gracefully<br>`packages/vljepa-video/test/FrameProcessor.test.ts:145:30` |
| 3 | `AssertionError: expected undefined to be +… // Object.is equality` | DropoutHandler > Reset > should reset handler<br>`packages/vljepa-video/test/LatencyTracker.test.ts:652:32` |
| 2 | `TypeError: buffer.pop is not a function` | RingBuffer > Push/Pop Operations > should maintain circular order<br>`packages/vljepa-video/test/FrameBuffer.test.ts:368:21` |
| 2 | `TypeError: buffer.peek is not a function` | RingBuffer > Frame Access > should peek at oldest frame<br>`packages/vljepa-video/test/FrameBuffer.test.ts:394:21` |
| 2 | `TypeError: buffer.getNewest is not a function` | RingBuffer > Bulk Operations > should get newest N frames<br>`packages/vljepa-video/test/FrameBuffer.test.ts:422:29` |
| 2 | `TypeError: buffer.getOldest is not a function` | RingBuffer > Bulk Operations > should get oldest N frames<br>`packages/vljepa-video/test/FrameBuffer.test.ts:433:29` |
| 2 | `TypeError: buffer.getFramesInTimeRange is not a function` | RingBuffer > Search Operations > should get frames in time range<br>`packages/vljepa-video/test/FrameBuffer.test.ts:469:29` |
| 2 | `TypeError: buffer.resize is not a function` | RingBuffer > Resize > should resize to larger buffer<br>`packages/vljepa-video/test/FrameBuffer.test.ts:532:14` |
| 2 | `TypeError: Cannot read properties of undefined (reading 'shouldRecover')` | DropoutHandler > Drop Handling > should handle frame drop<br>`packages/vljepa-video/test/LatencyTracker.test.ts:434:21` |
| 2 | `TypeError: handler.getConsecutiveDrops is not a function` | DropoutHandler > Drop Handling > should track consecutive drops<br>`packages/vljepa-video/test/LatencyTracker.test.ts:442:22` |
| 2 | `TypeError: handler.setAutoRecover is not a function` | DropoutHandler > Configuration > should set auto recover<br>`packages/vljepa-video/test/LatencyTracker.test.ts:611:15` |
| 2 | `TypeError: handler.getRecommendations is not a function` | DropoutHandler > Recommendations > should provide recommendations based on state<br>`packages/vljepa-video/test/LatencyTracker.test.ts:623:39` |
| 2 | `AssertionError: expected NaN to be greater than …` | MotionTracker > Motion Detection > should detect motion between frames<br>`packages/vljepa-video/test/ObjectTracker.test.ts:600:38` |
| 1 | `AssertionError: expected undefined to deeply equal [ …, …, …, …, … ]` | EmbeddingStream > Adding Embeddings > should track frame IDs<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:141:41` |
| 1 | `TypeError: stream.getByFrameId is not a function` | MetadataStream > Metadata Retrieval > should get by frame ID<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:718:31` |
| 1 | `TypeError: stream.getInTimeRange is not a function` | MetadataStream > Metadata Retrieval > should get in time range<br>`packages/vljepa-video/test/EmbeddingStream.test.ts:730:30` |

26 more kinds are in [the record](../results/vljepa-video.json).

### Test files that do not load

| File | Why |
|---|---|
| `packages/vljepa-video/test/VideoIntegration.test.ts` | `Parse failure: Parse failed with 3 errors:` |
