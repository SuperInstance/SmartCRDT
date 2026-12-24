Divides work among several GPUs.

## Rocks

- Moving work between devices and waiting for signals are simulated (`LoadBalancer.ts:175`, `SyncManager.ts:246`).

## Why tests fail

- `SyncManager` uses `device` without declaring it.
- Two tests assign to `navigator`, which is read-only in current Node, and two still use `done`, which Vitest no longer supports.

## To resume

- Browsers offer one adapter per page in practice. Check that this is possible at all before continuing.
