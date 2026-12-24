# python

<!-- Written by scripts/experimental/chart.mjs. Change notes/python.md instead. -->

`python/superinstance`: a Python interface to the Rust in `native/`. It is not `smartcrdt`, the pure Python package in the root, which is required and passes.

## Rocks

- None of its four test files loads, because the native module has not been built; see [native](native.md) for why it does not build with a current Python.

## Worth keeping

- For CRDTs in Python, use `smartcrdt`.

## To resume

- Raise pyo3, run `maturin develop` in `python/`, then `python3 -m pytest python/tests`.
