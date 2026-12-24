Server-sent events for Node.

## Rocks

- By default data is sent as JSON, so text arrives in quotes with `\n` in it. Set `format: "text"` for clients that do not decode it, and then mind that text with line breaks needs one `data:` line per line, which is not done.
- It writes to a client without asking whether the connection can still be written to.
- No time limit is set on sockets (`HttpHandler.ts:52`).

## Why tests fail

- The history is kept in the dispatcher and the test looks for it on the channel; one assertion, `endsWith`, does not exist.

## Worth keeping

- 269 tests pass. The transport works; what is listed above is what stands between it and use.
