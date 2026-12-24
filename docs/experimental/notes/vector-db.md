One interface to several vector databases: in memory, Pinecone and Weaviate.

## Rocks

- Training the product quantizer takes longer than the tests allow, on small data. It uses a simple rotation where the method needs a singular value decomposition.

## Why tests fail

- The adapters are called with `upsert` and `upsertBatch`, which they do not have.
- Pinecone and Weaviate need packages that are not dependencies.

## Worth keeping

- The index in `@lsi/cascade` was measured and corrected. Use it; see [required-packages.md](../required-packages.md#measurements).
