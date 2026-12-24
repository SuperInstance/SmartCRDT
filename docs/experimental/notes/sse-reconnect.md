Reconnection after a dropped stream, with replay of missed events.

## Rocks

- **The client cannot reconnect.** It never hands its connect function to `ReconnectionManager`, which then throws `No connect function provided`.
- `client.ts:256` returns an object that only looks like an `EventSource`.

## Why tests fail

- Seven failures are that function. Two are the replay buffer refusing an event larger than itself, which may well be right.

## Worth keeping

- The backoff strategies are tested and correct.
