# langgraph

<!-- Written by scripts/experimental/chart.mjs. Change notes/langgraph.md instead. -->

Uses the platform as nodes in a LangGraph graph.

## Rocks

- `encodeIntent` returns a **random** vector of 768 numbers. Whatever a graph decides on it is decided by chance.

## Why tests fail

- `@langchain/langgraph` and `@langchain/core` are not dependencies, so the test file does not load.

## To resume

- Call the encoder in `@lsi/privacy`, after reading what it can and cannot tell apart in [required-packages.md](../required-packages.md).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/langgraph.json).

| | |
|---|---|
| Where | [`packages/langgraph`](../../../packages/langgraph) |
| Size | 1,044 lines in 10 files, and 1 test file |
| Tests | 0 passed, 0 failed |
| Files that do not load | 1 |
| Type errors | 11 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@langchain/core`, `@langchain/langgraph` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/langgraph/src/langgraph.test.ts` | `Cannot find package '@langchain/langgraph' imported from packages/langgraph/src/graphs/AequorGraph.ts` |
