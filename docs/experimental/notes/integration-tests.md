Tests that run several packages together.

## Rocks

- Most of it tests an interface that does not exist. `CRDTStore`, `ContextPlane` and others were planned and never written, so these 380 failures say nothing about the packages.
- `IntentRouter.ts` in here is a mock (`Mock response for: …`). Tests that pass through it prove only the mock.

## Why tests fail

- Thirty-four time out, and seven files do not load. One file did not finish within 150 seconds.

## Worth keeping

- Read as a wish list, it is the best description of what `superinstance` was meant to become.
