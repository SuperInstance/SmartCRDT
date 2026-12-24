Server-sent events for the browser, with reconnection and React hooks.

## Rocks

- The handler for all events throws `id is not defined` (`EventBus.ts:220`).
- The React hook uses `clientRef` without declaring it, so it throws as soon as it is used (`browser.ts:212`).

## Why tests fail

- Twenty-five tests time out because they replace the clock and then wait for real time.
- Buffered messages cannot be selected by time.

## To resume

- Add `await vi.advanceTimersByTimeAsync(…)` in the reconnection tests; the reconnection itself has not been shown to be wrong.
