# privacy-zkp

<!-- Written by scripts/experimental/chart.mjs. Change notes/privacy-zkp.md instead. -->

Meant to prove statements about a query without showing the query. Part of `@lsi/privacy`, which is otherwise required.

## Rocks

- **These are not zero-knowledge proofs.** The verifier looks for the secret inside the proof. An honest proof, which leaves the secret out, is always refused; the only proof that passes is one that gives the secret away.
- `RouterZKP` reports the route as correct whatever the route was.

## Why tests fail

- Most failures are honest proofs that do not verify. **The tests are right.**
- Some statements reach the generator without constraints, and it refuses them.

## To resume

- Do not repair it by editing the verifier. Use an implementation that others have examined, such as circom with snarkjs, and keep only the names from here.

## Measured

On 2026-12-24 at `0a70394-dirty` with Node v22.24.0. [All of it](../results/privacy-zkp.json).

| | |
|---|---|
| Where | [`packages/privacy/src/zkp`](../../../packages/privacy/src/zkp) |
| Size | 6,824 lines in 13 files, and 2 test files |
| Tests | 67 passed, 23 failed |
| Type errors | 0 |

### What the 23 failing tests said

| Times | Message | For example |
|---:|---|---|
| 9 | `AssertionError: expected false to be true // Object.is equality` | RangeProof > should verify a valid range proof<br>`packages/privacy/src/zkp/ZKPEnhanced.test.ts:248:26` |
| 4 | `ZKPGenerationError: Statement must have at least one constraint` | DisjunctionProof > should generate a valid disjunction proof<br>`packages/privacy/src/zkp/ProofGenerator.ts:262:13` |
| 3 | `AssertionError: expected undefined to be true // Object.is equality` | RouterProofVerifier > should verify a valid routing proof<br>`packages/privacy/src/zkp/ZKPEnhanced.test.ts:165:35` |
| 2 | `AssertionError: expected undefined to be … // Object.is equality` | ProofAggregator > should aggregate multiple proofs<br>`packages/privacy/src/zkp/ZKPEnhanced.test.ts:582:52` |
| 2 | `Error: Batch size must be between … and …` | ProofAggregator > should track aggregation statistics<br>`packages/privacy/src/zkp/ProofAggregation.ts:229:13` |
| 1 | `Error: expected [Function] to throw error including 'Element "eve@example.com" is not in t…' but got 'Element "eve@examp` | SetMembershipProof > should throw error for element not in set<br>`packages/privacy/src/zkp/ZKPEnhanced.test.ts:315:6` |
| 1 | `Error: Witness does not satisfy constraint: score >= … && score < … (got …, expected >= … && score < …)` | DisjunctionProof > should handle multiple statements correctly<br>`packages/privacy/src/zkp/DisjunctionProof.ts:356:17` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | ZKPSystem > caching > should cache verified proofs<br>`packages/privacy/src/zkp/zkp.test.ts:207:27` |
