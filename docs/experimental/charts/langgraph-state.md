# langgraph-state

<!-- Written by scripts/experimental/chart.mjs. Change notes/langgraph-state.md instead. -->

Versioned state for agent graphs, with branches and conflict resolution.

## Rocks

- `merge` compares the two sides with each other and never with their common ancestor, so it reports conflicts where only one side changed anything.
- `threeWayMerge` does not look inside nested objects. When both sides changed one, a whole side wins and the changes of the other are lost, though it is listed as a conflict.

## Why tests fail

- Three files need `zod`; saving also needs `pg` or `msgpack-lite`.

## Worth keeping

- For merging, prefer `ORMap` in the Python package or `fleet-collab`: they converge, and that is tested.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/langgraph-state.json).

| | |
|---|---|
| Where | [`packages/langgraph-state`](../../../packages/langgraph-state) |
| Size | 7,257 lines in 10 files, and 7 test files |
| Tests | 144 passed, 5 failed |
| Files that do not load | 3 |
| Type errors | 15 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `ioredis`, `msgpack-lite`, `pg`, `zod` |

### What the 5 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `AssertionError: expected [ …(…) ] to have a length of +… but got …` | ConflictResolver > merge > should merge without conflicts<br>`packages/langgraph-state/test/conflict.test.ts:98:32` |
| 1 | `AssertionError: expected { user: { name: 'John', age: … } } to deeply equal { user: { name: 'John', …(…) } }` | threeWayMerge > should handle nested objects<br>`packages/langgraph-state/test/conflict.test.ts:329:27` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | CacheMiddleware > should cache state<br>`packages/langgraph-state/test/middleware.test.ts:370:23` |
| 1 | `AssertionError: expected … to be less than …` | StateVersion > createStateVersion > should compare versions with branches<br>`packages/langgraph-state/test/types.test.ts:49:30` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | StateVersion > isVersionCompatible > should check minor version compatibility<br>`packages/langgraph-state/test/types.test.ts:95:43` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/langgraph-state/test/StateManager.test.ts` | `Cannot find package 'zod' imported from packages/langgraph-state/src/validation.ts` |
| `packages/langgraph-state/test/integration.test.ts` | `Cannot find package 'zod' imported from packages/langgraph-state/src/validation.ts` |
| `packages/langgraph-state/test/validation.test.ts` | `Cannot find package 'zod' imported from packages/langgraph-state/test/validation.test.ts` |
