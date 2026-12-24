Draws an interface piece by piece as it streams in.

## Rocks

- The difference engine misses added and replaced components, and a caller that iterates over its `updates` throws.

## Why tests fail

- Six tests need a browser's `document`. `react` is not a dependency.

## To resume

- Set the `jsdom` environment for this package, then look at what is left of the failures.
