# langchain

<!-- Written by scripts/experimental/chart.mjs. Change notes/langchain.md instead. -->

Uses the cascade router as a LangChain model.

## Rocks

- Never run here: `@langchain/core` and `zod` are not dependencies. Its first type error is that import; most of the others are calls that the packages it wraps no longer accept.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/langchain.json).

| | |
|---|---|
| Where | [`packages/langchain`](../../../packages/langchain) |
| Size | 2,391 lines in 13 files, and 1 test file |
| Tests | 0 passed, 0 failed |
| Files that do not load | 1 |
| Type errors | 52 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@langchain/core`, `zod` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/langchain/src/langchain.test.ts` | `Cannot find package '@langchain/core/language_models/llms/base' imported from packages/langchain/src/llm/AequorLLM.ts` |
