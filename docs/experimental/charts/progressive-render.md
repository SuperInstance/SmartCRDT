# progressive-render

<!-- Written by scripts/experimental/chart.mjs. Change notes/progressive-render.md instead. -->

Draws an interface piece by piece as it streams in.

## Rocks

- The difference engine misses added and replaced components, and a caller that iterates over its `updates` throws.

## Why tests fail

- Six tests need a browser's `document`. `react` is not a dependency.

## To resume

- Set the `jsdom` environment for this package, then look at what is left of the failures.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/progressive-render.json).

| | |
|---|---|
| Where | [`packages/progressive-render`](../../../packages/progressive-render) |
| Size | 5,163 lines in 11 files, and 6 test files |
| Tests | 144 passed, 34 failed |
| Type errors | 103 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@testing-library/react`, `react` |

### What the 34 failing tests said

| Times | Message | For example |
|---:|---|---|
| 6 | `ReferenceError: document is not defined` | VisualFeedbackManager > Progressive Enhancement > should apply progressive enhancement to element<br>`packages/progressive-render/test/visual.test.ts:356:23` |
| 3 | `AssertionError: expected +… to be … // Object.is equality` | DiffEngine > Component Diffing > should detect replaced components<br>`packages/progressive-render/test/DiffEngine.test.ts:71:35` |
| 3 | `TypeError: diffResult.updates is not iterable` | DiffEngine > Reconciliation > should generate reconciliation result<br>`packages/progressive-render/src/DiffEngine.ts:165:37` |
| 3 | `AssertionError: expected false to be true // Object.is equality` | A2UIProgressiveConverter > Render Strategies > should support top-down strategy<br>`packages/progressive-render/test/a2ui.test.ts:419:111` |
| 2 | `AssertionError: expected … to be less than …` | ChunkScheduler > Bandwidth Estimation > should estimate render time based on bandwidth<br>`packages/progressive-render/test/ChunkScheduler.test.ts:461:28` |
| 2 | `AssertionError: expected +… to have property 'length'` | DiffEngine > Component Diffing > should detect added components<br>`packages/progressive-render/test/DiffEngine.test.ts:31:30` |
| 2 | `AssertionError: expected … to be greater than …` | DiffEngine > Component Diffing > should detect moved components<br>`packages/progressive-render/test/DiffEngine.test.ts:136:28` |
| 2 | `Error: A function to advance timers was called but the timers APIs are not mocked. Call 'vi.useFakeTimers()' in the test` | ProgressiveRenderer > Phase Management > should calculate TTI when reaching interactive phase<br>`packages/progressive-render/test/ProgressiveRenderer.test.ts:167:10` |
| 2 | `ReferenceError: EventSource is not defined` | SSEStreamer > Statistics > should provide streamer statistics<br>`packages/progressive-render/src/SSEStreamer.ts:598:51` |
| 1 | `AssertionError: expected [] to have a length of … but got +…` | ChunkScheduler > Critical Path > should identify critical path chunks<br>`packages/progressive-render/test/ChunkScheduler.test.ts:272:20` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'patch_type')` | DiffEngine > Component Diffing > should detect property updates<br>`packages/progressive-render/test/DiffEngine.test.ts:94:32` |
| 1 | `AssertionError: expected "vi.fn()" to be called with arguments: [ ObjectContaining{…} ]` | ProgressiveRenderer > Event Handling > should emit stream:start event<br>`packages/progressive-render/test/ProgressiveRenderer.test.ts:233:23` |
| 1 | `AssertionError: expected 'event: chunk\nid: …\ndata: {"type":"h…' to contain '-…'` | SSEStreamer > Progress Updates > should clamp progress to 0-100<br>`packages/progressive-render/test/SSEStreamer.test.ts:176:23` |
| 1 | `AssertionError: expected 'event: chunk\nid: …\ndata: {"type":"h…' to contain 'event: heartbeat'` | SSEStreamer > Heartbeat > should send heartbeat events<br>`packages/progressive-render/test/SSEStreamer.test.ts:352:23` |
| 1 | `AssertionError: expected undefined to be defined` | A2UIProgressiveConverter > Component Conversion > should convert nested components<br>`packages/progressive-render/test/a2ui.test.ts:138:38` |
| 1 | `AssertionError: expected 'shimmer' to be 'pulse' // Object.is equality` | VisualFeedbackManager > Skeleton Configuration > should apply custom options to skeleton<br>`packages/progressive-render/test/visual.test.ts:82:32` |
| 1 | `AssertionError: expected '\n /* Skeleton Animations */\n …' to contain 'progressive-effect-fade-in'` | VisualFeedbackManager > Complete CSS Bundle > should include all effect types in complete CSS<br>`packages/progressive-render/test/visual.test.ts:340:21` |
| 1 | `AssertionError: expected 'shimmer' to be 'wave' // Object.is equality` | VisualFeedbackManager > Edge Cases > should handle custom skeleton options<br>`packages/progressive-render/test/visual.test.ts:415:32` |
