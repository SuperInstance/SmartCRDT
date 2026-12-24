# coagents

<!-- Written by scripts/experimental/chart.mjs. Change notes/coagents.md instead. -->

Shares state between a CopilotKit interface and a LangGraph agent, with checkpoints where a person approves.

## Rocks

- **A rejected checkpoint resolves like an approved one.** The promise gives an object whose `status` is `rejected`; it does not throw. Code that only awaits it goes on as if somebody had approved. A checkpoint that was *modified* is marked `rejected` as well.
- `LangGraphAdapter` does not call the encoder, the router or the privacy layer: all three are placeholders. A query that should be redacted is not.

## Why tests fail

- The test of a rejection expects an error, which would be the safer design.
- `VLJEPANode` writes to a state that it was not given; one test uses `converter` before declaring it.
- `CheckpointStatus` is exported twice, and `zustand` is not a dependency.

## To resume

- Make a rejected checkpoint reject before anything else, since that is the approval gate.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/coagents.json).

| | |
|---|---|
| Where | [`packages/coagents`](../../../packages/coagents) |
| Size | 10,873 lines in 30 files, and 8 test files |
| Tests | 145 passed, 13 failed |
| Files that do not load | 1 |
| Type errors | 181 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@copilotkit/copilotkit`, `@copilotkit/react-core`, `@langchain/core`, `@langchain/langgraph`, `react`, `zustand` |

### What the 13 failing tests said

| Times | Message | For example |
|---:|---|---|
| 3 | `Error: Test timed out in …ms.` | CheckpointManager > Active Checkpoints > should get active checkpoint<br>`packages/coagents/src/checkpoints/checkpoint.test.ts:140:5` |
| 3 | `AssertionError: expected … to be close to …, received difference is …, but expected …` | EmbeddingStateManager > Embedding Fusion > should fuse two embeddings with equal weights<br>`packages/coagents/src/test/EmbeddingState.test.ts:92:31` |
| 3 | `TypeError: Cannot set properties of undefined (setting 'visualEmbedding')` | VLJEPANode > Invoke > should process state through VL-JEPA<br>`packages/coagents/src/langgraph/VLJEPANode.ts:230:17` |
| 1 | `AssertionError: expected { id: 'test-checkpoint', …(…) } to be an instance of Error` | CheckpointManager > Checkpoint Triggering > should trigger a checkpoint and handle rejection<br>`packages/coagents/src/checkpoints/checkpoint.test.ts:108:22` |
| 1 | `ReferenceError: Cannot access 'converter' before initialization` | createConverter > should create converter with default config<br>`packages/coagents/src/hybrid/hybrid.test.ts:368:23` |
| 1 | `Error: Embedding dimension mismatch: a=…, b=…` | VLJEPABridge > Embedding State Creation > should fuse embeddings with weights<br>`packages/coagents/src/state/VLJEPABridge.ts:512:13` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | VL-JEPA Integration Tests > Action Flow > should detect element types from actions<br>`packages/coagents/src/test/integration.test.ts:232:54` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/coagents/src/coagents.test.ts` | `Cannot find package 'zustand' imported from packages/coagents/src/state/SharedStateManager.ts` |
