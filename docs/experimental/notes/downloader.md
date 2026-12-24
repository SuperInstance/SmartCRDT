Resumable downloads with progress and checksums.

## Rocks

- **`extract` does not extract.** It prints a line and returns, so a caller goes on with an empty directory.

## Why tests fail

- One failure is that missing extraction. Another is that a plain error is not retried, the same mistake that was corrected in `@lsi/manager`.

## Worth keeping

- `@lsi/manager` now has a downloader that resumes correctly and is tested against a real HTTP server. Use that one; this package has nothing that it lacks.
