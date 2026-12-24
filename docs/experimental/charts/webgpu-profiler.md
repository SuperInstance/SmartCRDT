# webgpu-profiler

<!-- Written by scripts/experimental/chart.mjs. Change notes/webgpu-profiler.md instead. -->

Measures kernels, memory and transfers on the GPU.

## Rocks

- It has never measured a GPU, only stand-ins for one.

## Why tests fail

- Twenty-one tests call `completeTransfer` on `TransferProfiler`. There the method is `endTransfer`; `completeTransfer` belongs to `GPUProfiler`.

## To resume

- Settle on one name. That leaves ten failures.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/webgpu-profiler.json).

| | |
|---|---|
| Where | [`packages/webgpu-profiler`](../../../packages/webgpu-profiler) |
| Size | 5,676 lines in 12 files, and 9 test files |
| Tests | 206 passed, 31 failed |
| Type errors | 1 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 31 failing tests said

| Times | Message | For example |
|---:|---|---|
| 21 | `TypeError: profiler.completeTransfer is not a function` | TransferProfiler > transfer tracking > should begin and complete transfer<br>`packages/webgpu-profiler/test/transfer.test.ts:20:34` |
| 2 | `AssertionError: expected … to be greater than …` | GPUProfiler > kernel profiling > should record kernel dispatch<br>`packages/webgpu-profiler/test/profiler.test.ts:95:29` |
| 2 | `AssertionError: expected '<!DOCTYPE html>\n<html>\n<head>\n <m…' to contain '&lt;script&gt;'` | PerformanceReport > exportAsHTML > should escape HTML in report data<br>`packages/webgpu-profiler/test/report.test.ts:262:20` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | BottleneckAnalyzer > empty report > should handle empty report<br>`packages/webgpu-profiler/test/bottleneck.test.ts:447:43` |
| 1 | `AssertionError: expected undefined to be … // Object.is equality` | MemoryProfiler > pattern analysis > should analyze allocation patterns<br>`packages/webgpu-profiler/test/memory.test.ts:183:40` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | PerformanceReport > exportAsJSON > should include timeline when requested<br>`packages/webgpu-profiler/test/report.test.ts:152:38` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | TimelineView > export formats > should export as JSON<br>`packages/webgpu-profiler/test/timeline.test.ts:342:36` |
| 1 | `AssertionError: expected -Infinity to be greater than or equal to …` | TimelineView > edge cases > should handle events with zero duration<br>`packages/webgpu-profiler/test/timeline.test.ts:436:47` |
| 1 | `AssertionError: expected [Function] to throw error including 'No active transfer found' but got 'profiler.completeTransf` | TransferProfiler > transfer tracking > should throw on complete without begin<br>`packages/webgpu-profiler/test/transfer.test.ts:25:62` |
