Reads, checks and merges component manifests.

## Rocks

- Merging loses information inside nested sections such as `metadata`: tags are replaced and not joined although `mergeArrays` was asked for, and the version is overridden although `override` is false.

## Why tests fail

- Three of the five failures are in merging; the others are a default run time and the check of the `native` section.

## Worth keeping

- Reading and validating ordinary manifests works. The manifests that `@lsi/registry` reads are the ones in use.
