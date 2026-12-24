A sandbox that was meant to run untrusted WebAssembly cartridges under limits. Part of `@lsi/privacy`, which is otherwise required.

## Rocks

- **Code signing fails open.** With signing switched on, a module without a signature is still accepted.
- **It has never run a module.** The bridge does not load the bytes that it is given and answers `No WebAssembly module loaded`.

## Why tests fail

- The failures are those two, and errors that carry another code than the one documented.

## Worth keeping

- The resource limits and the state machine are tested by themselves.

## To resume

- Refuse what is not signed, before making it run anything.
