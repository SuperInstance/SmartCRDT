Scans code and dependencies for weaknesses, and gives advice on hardening.

## Rocks

- **A clean report means nothing.** Scanning a directory throws `invalid pattern`, since the installed `glob` 7 takes one pattern and is given a list. SQL built by joining strings goes unnoticed, and safe strings are flagged.
- `CryptoHardening` cannot hash a password: `deriveKeyPBKDF2` is called and not defined.
- The rate-limit test simulates its requests and does not send any.

## Why tests fail

- Six failures are `glob`. Two files do not load: one imports a report that was never written, one assigns to an import.

## To resume

- Use `glob` 9 or later. Consider Semgrep and `npm audit`, which do this well.
