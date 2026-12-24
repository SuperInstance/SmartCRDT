# native

<!-- Written by scripts/experimental/chart.mjs. Change notes/native.md instead. -->

Rust: the core types, CRDTs, embeddings and cryptography, with bindings for Node, Python and WebAssembly.

## Rocks

- **`ffi`, the binding for Node, does not compile** (64 errors): it passes types that napi cannot convert, such as `f32`, `u64`, `usize` and fixed-size arrays, and it imports names that the other crates do not have, such as `VectorSearch` and `ProductQuantizer`. Everything in TypeScript that says "native" therefore runs its fallback, or nothing.
- **`python` does not build with Python 3.13**: it asks for pyo3 0.20, which knows Python up to 3.12. It was not tried with an older one.
- The `hnsw` module that `ffi` mentions is only a TypeScript file next to the Rust sources.

## Worth keeping

- **The Rust itself is sound.** `cargo test` on 23 December 2026: `core` 20 passed, `crypto` 25, `crdt` 33, `embeddings` 13, `wasm` 3, and none failed.

## To resume

- In `ffi`, take `f64`, `BigInt` and `Buffer` at the border and convert inside. For the imports, compare `native/embeddings/src/lib.rs`. All errors are in [the record](../results/native.txt).
- Raise pyo3 to 0.23 or later.
