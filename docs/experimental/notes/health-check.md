Checks workers over HTTP, TCP, disk and memory, with circuit breakers and alerts.

## Rocks

- **`DiskCheck` reports random numbers** as disk usage. It can raise an alarm on an empty disk, and stay quiet on a full one.
- **`TcpCheck` can never succeed**: it calls `net.createSocket`, which Node does not have (`net.createConnection` was meant).

## Why tests fail

- Four failures are that TCP call.
- Not traced: a circuit breaker that stays half-open where the tests expect it closed.

## To resume

- `fs.statfs` gives the real disk figures from Node 18.15.
