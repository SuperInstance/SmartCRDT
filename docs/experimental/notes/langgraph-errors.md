Retries, circuit breakers, fallbacks and a dead-letter queue for agent graphs.

## Rocks

- **The dead-letter queue is not saved.** Saving and loading are empty functions, so failed work disappears with the process.
- In `ErrorHandlingIntegration` a field named `a2ui` hides the method of the same name; calling the method throws. See the [lesson](../README.md#what-went-wrong-more-than-once).

## Why tests fail

- Eighteen tests of the error handler time out. Not traced; waiting for a retry of real seconds would explain it.
- Four call `retryManager.calculateDelay`, which does not exist.
