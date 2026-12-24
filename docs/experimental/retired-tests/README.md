# Retired tests

These tests belonged to required packages and were taken out in December 2026, because what they tested was not in the
repository: it was a mock, or code written inside the test, or an interface that the package never had or has no longer. They
end in `.txt` so that nothing runs them. They are kept because they also say what somebody intended.

| File | Tests | Why it was retired | What covers the subject now |
|---|---:|---|---|
| [`cli-export.test.ts.txt`](cli-export.test.ts.txt) | 10 | Files, compression and settings were all mocks, so nobody noticed that an export could not be imported again | `packages/cli/src/commands/export-import.test.ts`, which writes real files and reads them back |
| [`cli-import.test.ts.txt`](cli-import.test.ts.txt) | 17 | The same | The same |
| [`core-SemanticCacheTests.test.ts.txt`](core-SemanticCacheTests.test.ts.txt) | 30 | Written for another interface: `set(query, embedding, response)`, `setBatch` and `calculateSimilarity`. The cache in `cascade` has none of these, and all 30 failed | The tests of that cache in `packages/cascade` |
| [`privacy-audit-integration.test.ts.txt`](privacy-audit-integration.test.ts.txt) | 26 | The exporter and the reports that it tests are defined in the file itself | The tests of the single audit classes in `packages/privacy`. **How they work together is not tested** |
| [`privacy-vm-integration.test.ts.txt`](privacy-vm-integration.test.ts.txt) | 19 | The sandbox that it tests is defined in the file itself | See [privacy-vm](../charts/privacy-vm.md): the real one does not run anything |
| [`protocol-ConstraintSolver.test.ts.txt`](protocol-ConstraintSolver.test.ts.txt) | 12 | Part of a file, for another interface. `parseConstraint` was to read text such as `privacy>=0.8`; the real one takes an object | `packages/protocol/src/constraints.test.ts`. **Constraints written as text are not supported**; this file is the only description of that idea |
