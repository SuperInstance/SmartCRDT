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
