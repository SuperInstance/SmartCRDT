Generates interfaces to train on.

## Why tests fail

- Twenty-three failures are `this.rng.boolean`, which `createSeededRandom` in `utils.ts` does not provide. One line there corrects them.

## Worth keeping

- The same seed gives the same interface.
