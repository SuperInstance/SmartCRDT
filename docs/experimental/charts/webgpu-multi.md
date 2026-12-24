# webgpu-multi

<!-- Written by scripts/experimental/chart.mjs. Change notes/webgpu-multi.md instead. -->

Divides work among several GPUs.

## Rocks

- Moving work between devices and waiting for signals are simulated (`LoadBalancer.ts:175`, `SyncManager.ts:246`).

## Why tests fail

- `SyncManager` uses `device` without declaring it.
- Two tests assign to `navigator`, which is read-only in current Node, and two still use `done`, which Vitest no longer supports.

## To resume

- Browsers offer one adapter per page in practice. Check that this is possible at all before continuing.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/webgpu-multi.json).

| | |
|---|---|
| Where | [`packages/webgpu-multi`](../../../packages/webgpu-multi) |
| Size | 4,255 lines in 11 files, and 9 test files |
| Tests | 182 passed, 14 failed |
| Type errors | 119 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 14 failing tests said

| Times | Message | For example |
|---:|---|---|
| 2 | `AssertionError: expected … to be +… // Object.is equality` | DataDistributor > splitData > should align chunks to specified alignment<br>`packages/webgpu-multi/test/DataDistributor.test.ts:68:39` |
| 2 | `TypeError: Cannot set property navigator of #<Object> which has only a getter` | DeviceManager > isWebGPUAvailable > should return true when WebGPU is available<br>`packages/webgpu-multi/test/DeviceManager.test.ts:91:14` |
| 1 | `AssertionError: expected … to be less than …` | DeviceManager > scoreDevice > should penalize high temperature<br>`packages/webgpu-multi/test/DeviceManager.test.ts:129:21` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | DeviceManager > updateDeviceUtilization > should update device utilization<br>`packages/webgpu-multi/test/DeviceManager.test.ts:195:27` |
| 1 | `AssertionError: expected undefined to be defined` | MultiGPUExecutor > getResult > should return result for task<br>`packages/webgpu-multi/test/MultiGPUExecutor.test.ts:250:22` |
| 1 | `ReferenceError: device is not defined` | SyncManager > timelineSync > should create timeline synchronization<br>`packages/webgpu-multi/src/SyncManager.ts:280:11` |
| 1 | `Error: done() callback is deprecated, use promise instead` | SyncManager > callbackSync > should call callback when sync completes<br>`packages/webgpu-multi/test/SyncManager.test.ts:135:9` |
| 1 | `AssertionError: expected [ { syncId: 'sync-…', …(…) } ] to not include { syncId: 'sync-…', …(…) }` | SyncManager > getActiveSyncs > should not include completed syncs<br>`packages/webgpu-multi/test/SyncManager.test.ts:193:26` |
| 1 | `AssertionError: expected { syncId: 'sync-…', …(…) } to be undefined` | SyncManager > cleanup > should remove old completed syncs<br>`packages/webgpu-multi/test/SyncManager.test.ts:225:56` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | SyncManager > getStats > should return statistics<br>`packages/webgpu-multi/test/SyncManager.test.ts:247:33` |
| 1 | `AssertionError: expected [ , , , ] to have a length of … but got …` | Integration Layer > MultiGPUVLJEPAInference > runInference > should run inference on multiple GPUs<br>`packages/webgpu-multi/test/integration.test.ts:101:25` |
| 1 | `Error: promise resolved "[ , , ]" instead of rejecting` | Integration Layer > quickMultiGPUInference > should handle errors and cleanup<br>`packages/webgpu-multi/test/integration.test.ts:326:8` |
