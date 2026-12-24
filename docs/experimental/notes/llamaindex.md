Uses the router and the embeddings from LlamaIndex.

## Why tests fail

- Three files need `llamaindex`, which is not a dependency.
- `analyzeQueryTypes` is called and not defined.
