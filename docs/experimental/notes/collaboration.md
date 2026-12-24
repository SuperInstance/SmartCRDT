Presence, cursors and synchronisation for documents that several people edit.

## Rocks

- **Compression destroys data.** The run-length encoder writes counts as bytes into a string, and passing through text turns them into U+FFFD. `AAAAAAAAAABBBBBBBBBB` does not come back. Leave it off.

## Why tests fail

- Two presence tests move a clock that they never replaced (`vi.useFakeTimers()` is missing).
- Not traced: a limit on retries that is passed, a conflict that is merged three times, and a user who is missing from a document.

## Worth keeping

- A wrong protocol version is refused with an error, and operations are filtered by version. The tests that say otherwise expect something else of the message, or of the operations they build.

## To resume

- Compress to a `Uint8Array`, or delete it and let the transport compress.
