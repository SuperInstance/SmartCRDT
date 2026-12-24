# security-audit

<!-- Written by scripts/experimental/chart.mjs. Change notes/security-audit.md instead. -->

Scans code and dependencies for weaknesses, and gives advice on hardening.

## Rocks

- **A clean report means nothing.** Scanning a directory throws `invalid pattern`, since the installed `glob` 7 takes one pattern and is given a list. SQL built by joining strings goes unnoticed, and safe strings are flagged.
- `CryptoHardening` cannot hash a password: `deriveKeyPBKDF2` is called and not defined.
- The rate-limit test simulates its requests and does not send any.

## Why tests fail

- Six failures are `glob`. Two files do not load: one imports a report that was never written, one assigns to an import.

## To resume

- Use `glob` 9 or later. Consider Semgrep and `npm audit`, which do this well.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/security-audit.json).

| | |
|---|---|
| Where | [`packages/security-audit`](../../../packages/security-audit) |
| Size | 8,584 lines in 21 files, and 8 test files |
| Tests | 91 passed, 16 failed |
| Files that do not load | 2 |
| Type errors | 43 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `glob`, `minimatch` |

### What the 16 failing tests said

| Times | Message | For example |
|---:|---|---|
| 6 | `TypeError: invalid pattern` | VulnerabilityScanner > Summary Generation > should generate accurate summary statistics<br>`packages/security-audit/src/utils/fileMatcher.ts:48:25` |
| 5 | `AssertionError: expected … to be greater than …` | SecurityRuleEngine > SQL Injection Detection > should detect SQL injection via string concatenation<br>`packages/security-audit/src/__tests__/SecurityRuleEngine.test.ts:64:31` |
| 2 | `TypeError: this.deriveKeyPBKDF… is not a function` | CryptoHardening > should hash password<br>`packages/security-audit/src/hardening/CryptoHardening.ts:255:23` |
| 1 | `ReferenceError: userId is not defined` | SecurityRuleEngine > SQL Injection Detection > should detect SQL injection via template literals<br>`packages/security-audit/src/__tests__/SecurityRuleEngine.test.ts:72:58` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | SecurityRuleEngine > XSS Detection > should not flag safe string literals<br>`packages/security-audit/src/__tests__/SecurityRuleEngine.test.ts:116:34` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'cweId')` | SecurityRuleEngine > Finding Structure > should include CWE reference when applicable<br>`packages/security-audit/src/__tests__/SecurityRuleEngine.test.ts:315:29` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/security-audit/src/__tests__/pentest/SQLInjectionTester.test.ts` | `Cannot set property DetectionConfidence of [object Module] which has only a getter` |
| `packages/security-audit/src/__tests__/reports/AllReports.test.ts` | `Cannot find module '../../reports/HardeningChecklist.js' imported from packages/security-audit/src/__tests__/reports/AllReports.test.ts` |
