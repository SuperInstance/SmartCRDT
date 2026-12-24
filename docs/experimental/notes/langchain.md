Uses the cascade router as a LangChain model.

## Rocks

- Never run here: `@langchain/core` and `zod` are not dependencies. Its first type error is that import; most of the others are calls that the packages it wraps no longer accept.
