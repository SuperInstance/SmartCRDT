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
