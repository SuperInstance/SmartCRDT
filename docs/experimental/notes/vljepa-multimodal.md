Keeps text, image and embedding state together.

## Rocks

- Joining or gating embeddings does not normalise them, and calculates a confidence from their length. It comes out between 1 and 14 where 1 is the most, and the state then refuses it.
- The index looks at every vector; its comment promises HNSW. Compression returns a copy.

## Why tests fail

- Synchronising reports `synced: false` in the ordinary cases. Not traced beyond the consistency check, which also refuses a confidence above 1.
