# webgpu-memory

<!-- Written by scripts/experimental/chart.mjs. Change notes/webgpu-memory.md instead. -->

Pools, eviction and defragmentation of GPU memory.

## Rocks

- Eviction and allocation strategies are `undefined` for whoever imports the package: `index.ts` lists the enumerations under `export type`.
- **Growing an arena loses what is in it**: the old buffer is destroyed and its data is not copied (`MemoryAllocator.ts:111`).

## Why tests fail

- Twenty failures are the enumerations, four are a missing `getEmbeddingSize`.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/webgpu-memory.json).

| | |
|---|---|
| Where | [`packages/webgpu-memory`](../../../packages/webgpu-memory) |
| Size | 5,153 lines in 10 files, and 8 test files |
| Tests | 169 passed, 35 failed |
| Type errors | 23 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 35 failing tests said

| Times | Message | For example |
|---:|---|---|
| 17 | `TypeError: Cannot read properties of undefined (reading 'LRU')` | SmartEviction > register > should register cache entry<br>`packages/webgpu-memory/test/SmartEviction.test.ts:31:64` |
| 4 | `TypeError: (… , getEmbeddingSize) is not a function` | VLJEPAMemoryAllocator > allocateEmbeddingBuffer > should allocate embedding buffer<br>`packages/webgpu-memory/test/integration.test.ts:48:31` |
| 2 | `TypeError: Cannot read properties of undefined (reading 'FirstFit')` | BufferPool > Construction > should create pool with custom config<br>`packages/webgpu-memory/test/BufferPool.test.ts:49:32` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'BestFit')` | BufferPool > Pool Strategies > should use best-fit strategy<br>`packages/webgpu-memory/test/BufferPool.test.ts:155:32` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'WorstFit')` | BufferPool > Pool Strategies > should use worst-fit strategy<br>`packages/webgpu-memory/test/BufferPool.test.ts:165:32` |
| 1 | `AssertionError: expected [Function] to throw an error` | BufferPool > shrink > should throw when shrinking with allocations at end<br>`packages/webgpu-memory/test/BufferPool.test.ts:212:10` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | BufferPool > hasSpace > should account for existing allocations<br>`packages/webgpu-memory/test/BufferPool.test.ts:247:35` |
| 1 | `AssertionError: expected … to be greater than …` | ArenaAllocator > allocate > should grow arena when full<br>`packages/webgpu-memory/test/MemoryAllocator.test.ts:68:31` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | StackAllocator > pop > should pop top allocation<br>`packages/webgpu-memory/test/MemoryAllocator.test.ts:167:19` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | PoolAllocator > allocate > should reuse freed blocks<br>`packages/webgpu-memory/test/MemoryAllocator.test.ts:244:20` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | PoolAllocator > getUtilization > should return utilization ratio<br>`packages/webgpu-memory/test/MemoryAllocator.test.ts:285:20` |
| 1 | `AssertionError: expected 'critical' to be 'high' // Object.is equality` | MemoryLimits > getMemoryPressure > should return high for critical usage<br>`packages/webgpu-memory/test/MemoryLimits.test.ts:126:42` |
| 1 | `AssertionError: expected [] to have a length of … but got +…` | MemoryManager > Event Handling > should emit allocation events<br>`packages/webgpu-memory/test/MemoryManager.test.ts:254:22` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | MemoryManager > Event Handling > should emit free events<br>`packages/webgpu-memory/test/MemoryManager.test.ts:269:29` |
| 1 | `Error: Pool vljepa_embeddings: No space for allocation of … bytes` | VLJEPAMemoryAllocator > allocateEncoderOutput > should allocate encoder output buffer<br>`packages/webgpu-memory/src/BufferPool.ts:79:13` |
