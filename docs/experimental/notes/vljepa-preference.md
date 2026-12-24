Learns what users like and recommends components.

## Rocks

- The matrix factorisation is a simple stand-in (`CollaborativeFilter.ts:404`).

## Why tests fail

- `Personalizer` does not pass on `availableComponents`, and 19 tests fail on it. It is one missing argument.
- Not traced: similarities between items that are zero, and interactions that are not returned by type.
