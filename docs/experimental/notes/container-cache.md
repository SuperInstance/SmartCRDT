Keeps container images and layers near worker pools, so that a worker starts faster.

## Rocks

- Compression does nothing: it returns its input, and the statistics still count it as compressed.
- Asking an image for its layers always returns nothing (`ContainerCache.ts:524`).

## Why tests fail

- Seven tests store layers under invented hashes such as `sha256:abc123`, and the cache is right to refuse them. **The tests are wrong here, not the code.**
- The schedule uses `date.setDay`, which JavaScript does not have.
- Four files need `dockerode` or `@kubernetes/client-node`.

## To resume

- Hash the test layers for real; do not relax the check.
