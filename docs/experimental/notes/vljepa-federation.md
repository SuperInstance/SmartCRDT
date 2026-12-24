Loads parts of an interface from other servers while it runs.

## Rocks

- The hash in the manifest is a placeholder, so what is loaded from another server is not verified (`ManifestGenerator.ts:98`).

## Why tests fail

- Thirty need a browser's `document`. The error classes are exported twice.

## To resume

- Write real hashes and refuse what does not match, before loading code from elsewhere.
