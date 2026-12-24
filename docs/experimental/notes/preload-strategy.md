Predicts which modules will be needed and loads them early.

## Rocks

- `EventTrigger` returns a fixed list and simulates the loading (`EventTrigger.ts:565`). Nothing is loaded early.

## Why tests fail

- Two files need `cron`.
