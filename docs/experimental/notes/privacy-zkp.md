Meant to prove statements about a query without showing the query. Part of `@lsi/privacy`, which is otherwise required.

## Rocks

- **These are not zero-knowledge proofs.** The verifier looks for the secret inside the proof. An honest proof, which leaves the secret out, is always refused; the only proof that passes is one that gives the secret away.
- `RouterZKP` reports the route as correct whatever the route was.

## Why tests fail

- Most failures are honest proofs that do not verify. **The tests are right.**
- Some statements reach the generator without constraints, and it refuses them.

## To resume

- Do not repair it by editing the verifier. Use an implementation that others have examined, such as circom with snarkjs, and keep only the names from here.
