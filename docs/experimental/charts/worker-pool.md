# worker-pool

<!-- Written by scripts/experimental/chart.mjs. Change notes/worker-pool.md instead. -->

Keeps workers ready, and spreads work over them.

## Rocks

- Health checks are simulated: `pingWorker` waits ten milliseconds and is content. A worker that hangs keeps receiving work.

## Why tests fail

- Eleven time out while reserving workers. Not traced.
- Not traced: requests that have expired are not found in the queue.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/worker-pool.json).

| | |
|---|---|
| Where | [`packages/worker-pool`](../../../packages/worker-pool) |
| Size | 2,629 lines in 8 files, and 7 test files |
| Tests | 173 passed, 18 failed |
| Type errors | 1 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 18 failing tests said

| Times | Message | For example |
|---:|---|---|
| 7 | `Error: Test timed out in …ms.` | Edge Cases - WorkerPoolManager > concurrent reservations > should handle many concurrent reservations<br>`packages/worker-pool/test/EdgeCases.test.ts:42:5` |
| 4 | `Error: Hook timed out in …ms.` | WorkerPoolManager > reserveWorkers > should reserve workers<br>`packages/worker-pool/test/WorkerPoolManager.test.ts:36:3` |
| 2 | `AssertionError: expected +… to be … // Object.is equality` | Edge Cases - PriorityQueue > timeout handling > should clean expired requests<br>`packages/worker-pool/test/EdgeCases.test.ts:329:23` |
| 1 | `Error: promise rejected "Error: Worker creation failed" instead of resolving` | Edge Cases - WorkerPoolManager > worker failures > should handle worker creation failure<br>`packages/worker-pool/test/EdgeCases.test.ts:105:37` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | Edge Cases - WorkerPoolManager > empty and full states > should work with zero initial workers<br>`packages/worker-pool/test/EdgeCases.test.ts:238:34` |
| 1 | `AssertionError: expected … to be less than or equal to …` | LoadBalancer > selectWorkers > should return fewer workers if not enough available<br>`packages/worker-pool/test/LoadBalancer.test.ts:89:30` |
| 1 | `AssertionError: expected [] to have a length of … but got +…` | PriorityQueue > getExpiredRequests > should identify expired requests<br>`packages/worker-pool/test/PriorityQueue.test.ts:217:23` |
| 1 | `AssertionError: expected … to be greater than …` | WorkerPoolManager > drainAll > should drain all workers<br>`packages/worker-pool/test/WorkerPoolManager.test.ts:311:32` |
