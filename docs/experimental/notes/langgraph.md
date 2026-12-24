Uses the platform as nodes in a LangGraph graph.

## Rocks

- `encodeIntent` returns a **random** vector of 768 numbers. Whatever a graph decides on it is decided by chance.

## Why tests fail

- `@langchain/langgraph` and `@langchain/core` are not dependencies, so the test file does not load.

## To resume

- Call the encoder in `@lsi/privacy`, after reading what it can and cannot tell apart in [required-packages.md](../required-packages.md).
