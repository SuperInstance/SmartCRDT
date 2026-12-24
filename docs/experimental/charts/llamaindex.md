# llamaindex

<!-- Written by scripts/experimental/chart.mjs. Change notes/llamaindex.md instead. -->

Uses the router and the embeddings from LlamaIndex.

## Why tests fail

- Three files need `llamaindex`, which is not a dependency.
- `analyzeQueryTypes` is called and not defined.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/llamaindex.json).

| | |
|---|---|
| Where | [`packages/llamaindex`](../../../packages/llamaindex) |
| Size | 1,998 lines in 10 files, and 4 test files |
| Tests | 16 passed, 3 failed |
| Files that do not load | 3 |
| Type errors | 25 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `llamaindex` |

### What the 3 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `TypeError: this.analyzeQueryTypes is not a function` | AequorCache > analytics > should provide detailed analytics<br>`packages/llamaindex/src/cache/AequorCache.ts:298:31` |
| 1 | `TypeError: actual value must be number or bigint, received "undefined"` | AequorCache > top entries > should get top accessed entries<br>`packages/llamaindex/src/cache/AequorCache.test.ts:222:41` |
| 1 | `AssertionError: expected [ 'key…:general:…:none', …(…) ] to include 'key…'` | AequorCache > keys > should return all keys<br>`packages/llamaindex/src/cache/AequorCache.test.ts:252:20` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/llamaindex/src/integration.test.ts` | `Cannot find package 'llamaindex' imported from packages/llamaindex/src/llm/AequorLLM.ts` |
| `packages/llamaindex/src/embeddings/AequorEmbedding.test.ts` | `Cannot find package 'llamaindex' imported from packages/llamaindex/src/embeddings/AequorEmbedding.ts` |
| `packages/llamaindex/src/llm/AequorLLM.test.ts` | `Cannot find package 'llamaindex' imported from packages/llamaindex/src/llm/AequorLLM.ts` |
