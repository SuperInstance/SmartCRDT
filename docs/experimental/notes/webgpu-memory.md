Pools, eviction and defragmentation of GPU memory.

## Rocks

- Eviction and allocation strategies are `undefined` for whoever imports the package: `index.ts` lists the enumerations under `export type`.
- **Growing an arena loses what is in it**: the old buffer is destroyed and its data is not copied (`MemoryAllocator.ts:111`).

## Why tests fail

- Twenty failures are the enumerations, four are a missing `getEmbeddingSize`.
