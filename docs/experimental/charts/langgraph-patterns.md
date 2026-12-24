# langgraph-patterns

<!-- Written by scripts/experimental/chart.mjs. Change notes/langgraph-patterns.md instead. -->

Ready-made graph shapes: sequential, parallel, conditional, recursive, hierarchical.

## Rocks

- **No agent is ever called.** Every pattern waits a random time and makes up the answer: `Response from <name>`, a confidence between 0.7 and 1 from `Math.random`, and a random token count (`generateMockResult`, `executeNodeLogic`). It looks like success, and is the most misleading thing in this directory.

## Why tests fail

- Nine failures are tests that use `testNodes` or `testNode` without declaring them.
- Not traced: two tests in which a cycle goes unreported. There is a check for cycles, and it reads correctly.

## Worth keeping

- The shapes, their validation and their order of execution are tested.

## To resume

- Give `AgentNode` a function to run, and call it in the five places.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/langgraph-patterns.json).

| | |
|---|---|
| Where | [`packages/langgraph-patterns`](../../../packages/langgraph-patterns) |
| Size | 6,787 lines in 11 files, and 10 test files |
| Tests | 191 passed, 20 failed |
| Type errors | 1 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 20 failing tests said

| Times | Message | For example |
|---:|---|---|
| 7 | `ReferenceError: testNodes is not defined` | createDynamicPattern > should create pattern<br>`packages/langgraph-patterns/test/DynamicPattern.test.ts:206:22` |
| 2 | `AssertionError: expected false to be true // Object.is equality` | HierarchicalPattern > Validation > should detect circular references<br>`packages/langgraph-patterns/test/HierarchicalPattern.test.ts:139:67` |
| 2 | `ReferenceError: testNode is not defined` | createRecursivePattern > should create pattern<br>`packages/langgraph-patterns/test/RecursivePattern.test.ts:159:13` |
| 2 | `AssertionError: expected 'failed' to be 'completed' // Object.is equality` | Performance Scenarios > should handle many parallel nodes<br>`packages/langgraph-patterns/test/scenarios.test.ts:344:27` |
| 1 | `AssertionError: expected … to be greater than …` | HierarchicalPattern > Execution > should calculate hierarchy depth<br>`packages/langgraph-patterns/test/HierarchicalPattern.test.ts:69:46` |
| 1 | `AssertionError: expected [ { type: 'sequential', …(…) } ] to have a length of +… but got …` | PatternComposer > Pattern Management > should remove pattern from composition<br>`packages/langgraph-patterns/test/PatternComposer.test.ts:132:36` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | PatternComposer > Validation > should detect circular references<br>`packages/langgraph-patterns/test/PatternComposer.test.ts:210:32` |
| 1 | `TypeError: composer.getConfig is not a function` | createPatternComposer > should create composer with custom config<br>`packages/langgraph-patterns/test/PatternComposer.test.ts:318:21` |
| 1 | `AssertionError: expected [Function] to throw an error` | RecursivePattern > Configuration > should reject excessive max depth<br>`packages/langgraph-patterns/test/RecursivePattern.test.ts:116:46` |
| 1 | `AssertionError: expected { agent…: { …(…) }, …(…) } to have property "_merged_at"` | SequentialPattern > Execution > should pass outputs between nodes when enabled<br>`packages/langgraph-patterns/test/SequentialPattern.test.ts:108:30` |
| 1 | `ReferenceError: modification_rules is not defined` | Real-World Scenarios > Adaptive Workflow > should handle dynamic workflow modification<br>`packages/langgraph-patterns/test/scenarios.test.ts:227:9` |
