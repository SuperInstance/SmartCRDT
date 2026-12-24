Shares knowledge between agents as signed cartridges.

## Rocks

- **Signatures are not checked.** `ManifestLoader` accepts any string of hexadecimal digits, and signs its own manifests with the words `placeholder-signature`. Load cartridges only from a source that you trust for other reasons.

## Why tests fail

- The two failures concern an approval that is still pending, and a time limit.

## Worth keeping

- 221 tests pass, it compiles, and it has a `package.json`.

## To resume

- Sign with Ed25519 (`crypto.sign` in Node), refuse everything else, then follow the steps in the [index](../README.md#moving-a-package-to-required).
