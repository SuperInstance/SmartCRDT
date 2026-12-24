Averages model updates from many participants, with secure aggregation and differential privacy.

## Rocks

- **Secure aggregation is not secure.** An update without a proof counts as verified, and the "signature" is a hash that anybody can compute (`secure-aggregation.ts:806` and `:833`).
- All 123 tests pass regardless, because none of them tries to cheat. Green does not mean safe here.

## Worth keeping

- The averaging algorithms (FedAvg and its relatives) are tested and look sound.

## To resume

- Write the tests of a dishonest participant first. Then sign with a real key pair, and refuse what has no proof.
