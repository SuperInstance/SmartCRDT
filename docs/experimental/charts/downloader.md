# downloader

<!-- Written by scripts/experimental/chart.mjs. Change notes/downloader.md instead. -->

Resumable downloads with progress and checksums.

## Rocks

- **`extract` does not extract.** It prints a line and returns, so a caller goes on with an empty directory.

## Why tests fail

- One failure is that missing extraction. Another is that a plain error is not retried, the same mistake that was corrected in `@lsi/manager`.

## Worth keeping

- `@lsi/manager` now has a downloader that resumes correctly and is tested against a real HTTP server. Use that one; this package has nothing that it lacks.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/downloader.json).

| | |
|---|---|
| Where | [`packages/downloader`](../../../packages/downloader) |
| Size | 1,680 lines in 7 files, and 1 test file |
| Tests | 21 passed, 5 failed |
| Type errors | 1 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 5 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `Error: ENOENT: no such file or directory, open '/tmp/downloader-test-…/extract/archive/file….txt'` | Downloader > Extraction > should extract tar.gz archive<br>`packages/downloader/src/Downloader.test.ts:124:14` |
| 1 | `AssertionError: expected … to be greater than …` | Downloader > Cache > should clean old cache entries<br>`packages/downloader/src/Downloader.test.ts:195:23` |
| 1 | `Error: Temporary failure` | Downloader > Retry Logic > should retry failed operations<br>`packages/downloader/src/Downloader.test.ts:218:19` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | Downloader > Retry Logic > should fail after max retries<br>`packages/downloader/src/Downloader.test.ts:242:24` |
| 1 | `AssertionError: expected [ … ] to have a length of … but got …` | Downloader > Retry Logic > should use exponential backoff<br>`packages/downloader/src/Downloader.test.ts:277:26` |
