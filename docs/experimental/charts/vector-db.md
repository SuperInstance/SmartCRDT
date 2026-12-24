# vector-db

<!-- Written by scripts/experimental/chart.mjs. Change notes/vector-db.md instead. -->

One interface to several vector databases: in memory, Pinecone and Weaviate.

## Rocks

- Training the product quantizer takes longer than the tests allow, on small data. It uses a simple rotation where the method needs a singular value decomposition.

## Why tests fail

- The adapters are called with `upsert` and `upsertBatch`, which they do not have.
- Pinecone and Weaviate need packages that are not dependencies.

## Worth keeping

- The index in `@lsi/cascade` was measured and corrected. Use it; see [required-packages.md](../required-packages.md#measurements).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vector-db.json).

| | |
|---|---|
| Where | [`packages/vector-db`](../../../packages/vector-db) |
| Size | 5,621 lines in 14 files, and 2 test files |
| Tests | 8 passed, 9 failed |
| Type errors | 30 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@pinecone-database/pinecone`, `weaviate-ts-client` |

### What the 9 failing tests said

| Times | Message | For example |
|---:|---|---|
| 6 | `Error: Test timed out in …ms.` | ProductQuantization > should train PQ model<br>`packages/vector-db/test/quantization.test.ts:30:3` |
| 2 | `TypeError: adapter.upsert is not a function` | Vector Database Performance Tests > should benchmark insert performance<br>`packages/vector-db/test/adapters.performance.test.ts:92:19` |
| 1 | `TypeError: adapter.upsertBatch is not a function` | Vector Database Performance Tests > should benchmark batch insert performance<br>`packages/vector-db/test/adapters.performance.test.ts:204:19` |
