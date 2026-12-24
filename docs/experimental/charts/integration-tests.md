# integration-tests

<!-- Written by scripts/experimental/chart.mjs. Change notes/integration-tests.md instead. -->

Tests that run several packages together.

## Rocks

- Most of it tests an interface that does not exist. `CRDTStore`, `ContextPlane` and others were planned and never written, so these 380 failures say nothing about the packages.
- `IntentRouter.ts` in here is a mock (`Mock response for: …`). Tests that pass through it prove only the mock.

## Why tests fail

- Thirty-four time out, and seven files do not load. One file did not finish within 150 seconds.

## Worth keeping

- Read as a wish list, it is the best description of what `superinstance` was meant to become.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/integration-tests.json).

| | |
|---|---|
| Where | [`packages/integration-tests`](../../../packages/integration-tests) |
| Size | 6,914 lines in 17 files, and 50 test files |
| Tests | 394 passed, 380 failed, 164 skipped |
| Files that do not load | 7 |
| Files that did not finish | `packages/integration-tests/src/cache/semantic-cache-performance.integration.test.ts` |
| Type errors | 142 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@components/common`, `@components/ui`, `@core/config`, `@core/decorators`, `@hooks/useAuth`, `@hooks/useDebounce`, `@hooks/useLocalStorage`, `@services/api`, `@store/index`, `@store/slices`, `@tanstack/react-query`, `@types/index`, `@utils/formatters`, `@utils/http`, `framer-motion`, `react`, `react-redux`, `react-router-dom`, `some-package` |

### What the 380 failing tests said

| Times | Message | For example |
|---:|---|---|
| 65 | `TypeError: CRDTStore is not a constructor` | SuperInstance Integration > Three-Plane Architecture > should initialize all three planes<br>`packages/integration-tests/src/superinstance-integration.test.ts:25:23` |
| 48 | `TypeError: ContextPlane is not a constructor` | Context-Aware Query Integration Tests > Import Parsing > TypeScript File Parsing > should parse named imports from TypeScript files<br>`packages/integration-tests/src/context/context-aware.integration.test.ts:100:20` |
| 37 | `TypeError: Cannot read properties of undefined (reading 'length')` | Cache Fuzzing: Set/Get Operations > Fuzz: Cache handles random set operations<br>`packages/integration-tests/src/fuzz/FuzzerFramework.ts:630:20` |
| 34 | `Error: Test timed out in …ms.` | Ollama Performance Benchmarks > Throughput Benchmarks > benchmark: sustained throughput (10 seconds)<br>`packages/integration-tests/src/ollama/ollama-benchmark.test.ts:283:5` |
| 21 | `ReferenceError: ATPPacketCodec is not defined` | Protocol Properties: ATP Packet Serialization > Property: ATP packet serialization round-trip preserves data<br>`packages/integration-tests/src/property/ProtocolProperties.test.ts:69:3` |
| 11 | `AssertionError: expected undefined to be defined` | Privacy Layer Integration > Intent Encoder > should encode queries as vectors<br>`packages/integration-tests/src/privacy-integration.test.ts:113:32` |
| 11 | `AssertionError: expected 'PUBLIC' to be 'public' // Object.is equality` | Privacy Pipeline - E2E Tests > Scenario 4: Firewall Routing > should allow PUBLIC queries to cloud<br>`packages/integration-tests/src/privacy/privacy-pipeline.integration.test.ts:565:43` |
| 9 | `AssertionError: expected … to be greater than …` | Hardware-Aware Integration: Thermal Throttling Response > should estimate time to normal zone<br>`packages/integration-tests/src/hardware/hardware-aware.integration.test.ts:486:26` |
| 9 | `TypeError: raProtocol.processQuery is not a function` | Privacy Layer Integration > Redaction-Addition Protocol > should redact PII from queries<br>`packages/integration-tests/src/privacy-integration.test.ts:30:39` |
| 9 | `Error: Property failed with error: Cannot read properties of undefined (reading 'hits')` | Cache Properties: Consistency > Property: Get after put returns same value<br>`packages/integration-tests/src/property/PropertyTestFramework.ts:602:13` |
| 7 | `AssertionError: expected { epsilon: … } to be … // Object.is equality` | IntentEncoder Integration Tests > Privacy Guarantee Verification > should bound privacy loss based on epsilon<br>`packages/integration-tests/src/intent-encoder/intent-encoder.integration.test.ts:245:30` |
| 7 | `TypeError: this.auditLogger.getEvents is not a function` | Privacy Pipeline - E2E Tests > Scenario 5: Audit Logging > should log all privacy events<br>`packages/integration-tests/src/privacy/privacy-pipeline.integration.test.ts:400:29` |
| 6 | `AssertionError: expected false to be true // Object.is equality` | Performance Integration Tests > Semantic Cache Performance > should cache semantically similar queries<br>`packages/integration-tests/src/performance/performance.integration.test.ts:532:30` |
| 6 | `TypeError: this.auditLogger.clear is not a function` | Privacy Pipeline - E2E Tests > Scenario 2: SSN Blocking > should allow SSN processing locally<br>`packages/integration-tests/src/privacy/privacy-pipeline.integration.test.ts:407:22` |
| 5 | `AssertionError: expected … to be less than …` | Real-World Scenarios > Caching Behavior > should cache responses for repeated queries<br>`packages/integration-tests/src/e2e/real-world-scenarios.integration.test.ts:663:31` |
| 4 | `ReferenceError: piiDetector is not defined` | Security Benchmarks > Precision and Recall > should achieve precision >0.9 on high-value PII<br>`packages/integration-tests/src/security/security-benchmark.test.ts:352:9` |
| 4 | `TypeError: cache.initialize is not a function` | Simple Integration Test Suite > should create and use semantic cache<br>`packages/integration-tests/src/simple-test.integration.test.ts:14:17` |
| 3 | `TypeError: Cannot read properties of undefined (reading 'delete')` | Cartridge Lifecycle Integration Tests > Full Cartridge Lifecycle > should complete full cartridge lifecycle<br>`packages/integration-tests/src/cartridge-lifecycle/cartridge-lifecycle.integration.test.ts:122:21` |
| 3 | `AssertionError: expected … to be … // Object.is equality` | Performance Integration Tests > Cache Performance > should measure cache hit rate correctly<br>`packages/integration-tests/src/performance/performance.integration.test.ts:503:35` |
| 3 | `AssertionError: expected +… to be … // Object.is equality` | Performance Integration Tests > Multi-Level Cache Performance > should calculate multi-level cache statistics<br>`packages/integration-tests/src/performance/performance.integration.test.ts:607:29` |
| 3 | `AssertionError: expected undefined to be 'local' // Object.is equality` | Privacy Layer Integration > Privacy + Cascade Integration > should route sensitive queries locally<br>`packages/integration-tests/src/privacy-integration.test.ts:262:32` |
| 3 | `AssertionError: expected 'SENSITIVE' to be 'sensitive' // Object.is equality` | Privacy Pipeline - E2E Tests > Scenario 1: Email Processing > should detect, classify, and redact email<br>`packages/integration-tests/src/privacy/privacy-pipeline.integration.test.ts:451:43` |
| 3 | `Error: Property failed with error: Cannot read properties of undefined (reading 'misses')` | Cache Properties: Consistency > Property: Non-existent key returns cache miss<br>`packages/integration-tests/src/property/PropertyTestFramework.ts:602:13` |
| 3 | `TypeError: detected is not iterable` | Security Benchmarks > Detection Effectiveness > should achieve >90% detection rate for high-value PII<br>`packages/integration-tests/src/security/security-benchmark.test.ts:153:26` |
| 3 | `AssertionError: expected false to be truthy` | Security Integration Tests > 1. SQL Injection Protection > should sanitize SQL injection in queries<br>`packages/integration-tests/src/security/security.integration.test.ts:414:9` |

55 more kinds are in [the record](../results/integration-tests.json).

### Test files that do not load

| File | Why |
|---|---|
| `packages/integration-tests/src/e2e/query-flow-with-cache.test.ts` | `Cannot find module '../helpers/test-setup.js' imported from packages/integration-tests/src/e2e/query-flow-with-cache.test.ts` |
| `packages/integration-tests/src/embeddings.integration.test.ts` | `Cannot find package '@lsi/superinstance/src/config/EmbeddingConfig' imported from packages/integration-tests/src/embeddings.integration.test.ts` |
| `packages/integration-tests/src/fuzz/ProtocolFuzzer.test.ts` | `Cannot read properties of undefined (reading 'encode')` |
| `packages/integration-tests/src/knowledge-persistence.integration.test.ts` | `Cannot use import statement outside a module` |
| `packages/integration-tests/src/security/penetration-tests.test.ts` | `alert is not defined` |
| `packages/integration-tests/src/shadow-logging.integration.test.ts` | `Cannot use import statement outside a module` |
| `packages/integration-tests/src/e2e/privacy-routing.test.ts` | `Cannot find module '../helpers/test-setup.js' imported from packages/integration-tests/src/e2e/privacy-routing.test.ts` |
