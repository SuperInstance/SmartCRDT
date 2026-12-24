# vljepa-multimodal

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-multimodal.md instead. -->

Keeps text, image and embedding state together.

## Rocks

- Joining or gating embeddings does not normalise them, and calculates a confidence from their length. It comes out between 1 and 14 where 1 is the most, and the state then refuses it.
- The index looks at every vector; its comment promises HNSW. Compression returns a copy.

## Why tests fail

- Synchronising reports `synced: false` in the ordinary cases. Not traced beyond the consistency check, which also refuses a confidence above 1.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-multimodal.json).

| | |
|---|---|
| Where | [`packages/vljepa-multimodal`](../../../packages/vljepa-multimodal) |
| Size | 8,017 lines in 35 files, and 7 test files |
| Tests | 314 passed, 33 failed |
| Type errors | 30 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 33 failing tests said

| Times | Message | For example |
|---:|---|---|
| 14 | `AssertionError: expected false to be true // Object.is equality` | MultiModal Integration > State + Sync Integration > should sync two states<br>`packages/vljepa-multimodal/test/MultiModalIntegration.test.ts:88:29` |
| 4 | `Error: Confidence must be between … and …, got …` | MultiModal Integration > State + Fusion Integration > should update fused state<br>`packages/vljepa-multimodal/src/state/FusedState.ts:66:13` |
| 2 | `AssertionError: expected … to be … // Object.is equality` | EmbeddingStateManager > should update text contribution<br>`packages/vljepa-multimodal/test/MultiModalState.test.ts:298:52` |
| 2 | `AssertionError: expected … to be close to …, received difference is …, but expected …` | ConcatFusion > should normalize by default<br>`packages/vljepa-multimodal/test/StateFusion.test.ts:172:18` |
| 1 | `AssertionError: expected … to be greater than …` | VectorIndex Tests > should search with threshold<br>`packages/vljepa-multimodal/test/IntegrationTests.test.ts:217:28` |
| 1 | `AssertionError: expected undefined to be … // Object.is equality` | VectorIndex Tests > should batch search<br>`packages/vljepa-multimodal/test/IntegrationTests.test.ts:232:26` |
| 1 | `ReferenceError: undoned is not defined` | MultiModal Integration > Full Workflow Integration > should handle undo/redo with queries<br>`packages/vljepa-multimodal/test/MultiModalIntegration.test.ts:308:14` |
| 1 | `SyntaxError: Unexpected token '', "" is not valid JSON` | MultiModal Integration > Error Handling Integration > should handle serialization errors<br>`packages/vljepa-multimodal/src/serialization/StateDeserializer.ts:38:22` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'includes')` | SemanticQuery > should find nearest neighbors<br>`packages/vljepa-multimodal/src/query/SemanticQuery.ts:83:29` |
| 1 | `Error: Attention weight must be between … and …, got …` | FusedStateManager > should normalize attention weights<br>`packages/vljepa-multimodal/src/state/FusedState.ts:85:13` |
| 1 | `AssertionError: expected … to be less than or equal to …` | ConcatFusion > should calculate confidence from norms<br>`packages/vljepa-multimodal/test/StateFusion.test.ts:190:31` |
| 1 | `AssertionError: expected 'state v…' to be 'state v…' // Object.is equality` | TimeTravel > should undo to previous state<br>`packages/vljepa-multimodal/test/StateHistory.test.ts:244:32` |
| 1 | `AssertionError: expected undefined to be defined` | BranchManager > should get active branch<br>`packages/vljepa-multimodal/test/StateHistory.test.ts:460:20` |
| 1 | `Error: Confidence must be between … and …, got -…` | ConsistencyChecker > should detect negative confidence<br>`packages/vljepa-multimodal/src/state/MultiModalState.ts:238:13` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | ConsistencyChecker > should detect version mismatch<br>`packages/vljepa-multimodal/test/StateSync.test.ts:422:31` |
