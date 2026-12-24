TypeScript front for the Rust CRDTs in `native/`.

## Rocks

- It cannot work today: it imports `superinstance-native-ffi`, and `native/ffi` does not compile (see [native](native.md)). It has no tests either.

## Worth keeping

- `smartcrdt` (Python, in this repository) has the same data types, tested and in use.
