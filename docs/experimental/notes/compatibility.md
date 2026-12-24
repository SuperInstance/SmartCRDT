Says whether versions of components work together, and plans migrations.

## Why tests fail

- The only test file does not load: `vi.mock` is called outside the top level of the module, which the current Vitest refuses.

## To resume

- Move the mock to the top of the file. Nothing is known about the behaviour until then.
