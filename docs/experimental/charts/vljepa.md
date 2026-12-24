# vljepa

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa.md instead. -->

A vision and language model that predicts embeddings, in TypeScript and WebGPU shaders. It is the root of the `vljepa-…` packages.

## Rocks

- **There is no trained model here.** The weights are random numbers. Every embedding, similarity and accuracy that this family of packages reports comes from them.
- **The image encoder cannot start.** `initialize` encodes a dummy image, `encode` finds that nothing is initialised and calls `initialize`, and so on until the stack is full.
- Its comparison benchmark simulates both sides. Claims in the comments, such as the speed and the quality kept, have not been measured.
- `smartCRDT/demo/packages/vljepa-optimization/…/BufferPool.ts` inside this package is a stray copy that differs from the file in [vljepa-optimization](vljepa-optimization.md). It is kept because it differs.

## Why tests fail

- Forty-eight need a browser's canvas, twenty are the endless recursion, and most of "greater than" are qualities that random weights cannot have.
- Ten run out of the privacy budget, which is now enforced and was only counted before.

## To resume

- Load weights that were trained elsewhere before anything else. Without them, no other work on this family can be judged.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa.json).

| | |
|---|---|
| Where | [`packages/vljepa`](../../../packages/vljepa) |
| Size | 38,046 lines in 63 files, and 31 test files |
| Tests | 1128 passed, 168 failed, 61 skipped |
| Files that did not finish | `packages/vljepa/src/training/training.test.ts` |
| Type errors | 196 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 168 failing tests said

| Times | Message | For example |
|---:|---|---|
| 48 | `ReferenceError: HTMLCanvasElement is not defined` | Visual Cache > Basic Operations > should set visual cache entry<br>`packages/vljepa/src/cache/SemanticKeyGenerator.ts:521:26` |
| 20 | `AssertionError: expected … to be greater than …` | VL-JEPA Benchmark Suite > Performance Regression Tests > should maintain >90% embedding quality<br>`packages/vljepa/src/benchmarks/benchmarks.test.ts:605:23` |
| 20 | `RangeError: Maximum call stack size exceeded` | XEncoder > initialization > should initialize on first encode<br>`packages/vljepa/src/x-encoder/XEncoder.ts:436:18` |
| 10 | `Error: Privacy budget exhausted. Reset budget or increase limit.` | IntentEncoderBridge > Text Encoding > should throw when insufficient budget<br>`packages/vljepa/src/privacy/IntentEncoderBridge.ts:547:13` |
| 8 | `ReferenceError: document is not defined` | StructureChangeDetector > Structure Change Detection > should detect DOM structure changes<br>`packages/vljepa/src/cache/test/CacheInvalidation.test.ts:62:25` |
| 6 | `TypeError: Cannot read properties of null (reading 'drawImage')` | ImagePreprocessor > preprocess > should resize image to target size<br>`packages/vljepa/src/x-encoder/Preprocessing.ts:218:11` |
| 5 | `ReferenceError: m is not defined` | Configuration > Default Configuration > should have default config values<br>`packages/vljepa/src/cache/test/CacheMetrics.test.ts:497:5` |
| 4 | `AssertionError: expected false to be true // Object.is equality` | PlanValidator > Confidence Validation > should respect minConfidence threshold<br>`packages/vljepa/src/planning/test/PlanValidator.test.ts:197:66` |
| 4 | `AssertionError: expected undefined to be defined` | VisualPrivacyClassifier > Classification - PII > should include PII type for documents<br>`packages/vljepa/src/privacy/test/VisualPrivacyClassifier.test.ts:187:35` |
| 3 | `AssertionError: expected -… to be greater than …` | X-Encoder Integration: Basic Encoding > Encoding Consistency > should produce similar embeddings for similar frames<br>`packages/vljepa/src/integration-tests/x-encoder-integration.test.ts:352:26` |
| 3 | `AssertionError: expected … to be less than …` | ActionSequenceGenerator > Edge Cases > should handle delta with very low confidence<br>`packages/vljepa/src/planning/test/ActionSequenceGenerator.test.ts:512:35` |
| 2 | `AssertionError: expected Float…Array[ …(…) ] to deeply equal Float…Array[ …(…) ]` | WebGPU Integration: X-Encoder Acceleration > GPU Encoding > should maintain encoding consistency<br>`packages/vljepa/src/integration-tests/webgpu-integration.test.ts:272:26` |
| 2 | `TypeError: actual value must be number or bigint, received "string"` | VisualPrivacyAnalyzer > Analyze UI Frame > should analyze UI frame with detected PII (MEDIUM risk)<br>`packages/vljepa/src/privacy/privacy.test.ts:134:34` |
| 2 | `Error: Test timed out in …ms.` | VisionTransformer > forward pass > should process with different number of layers<br>`packages/vljepa/src/x-encoder/x-encoder.test.ts:568:5` |
| 2 | `AssertionError: expected NaN to be greater than or equal to …` | Predictor Integration: Basic Prediction > Confidence Calculation > should handle zero embeddings<br>`packages/vljepa/src/integration-tests/predictor-integration.test.ts:481:37` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | VL-JEPA Benchmark Suite > VLJEPABenchmark - Core Functionality > should benchmark caching effectiveness<br>`packages/vljepa/src/benchmarks/benchmarks.test.ts:170:45` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'speedup…_…x')` | VL-JEPA Benchmark Suite > ComparisonBenchmark > should generate comparison report<br>`packages/vljepa/src/benchmarks/ComparisonBenchmark.ts:493:75` |
| 1 | `TypeError: .toHaveProperty() expects to receive a valid object, but got undefined` | VL-JEPA Benchmark Suite > ComparisonBenchmark > should validate VL-JEPA claims<br>`packages/vljepa/src/benchmarks/benchmarks.test.ts:370:46` |
| 1 | `Error: Invalid Chai property: toBeMuchLessThan` | VL-JEPA Benchmark Suite > MockCachedVLJEPAAdapter > should have faster response on cache hit<br>`packages/vljepa/src/benchmarks/benchmarks.test.ts:580:25` |
| 1 | `AssertionError: expected Float…Array[ …, …(…) ] to deeply equal Float…Array[ …(…) ]` | WebGPU Integration: Quality Assurance > Output Quality > should produce deterministic results<br>`packages/vljepa/src/integration-tests/webgpu-integration.test.ts:730:26` |
| 1 | `AssertionError: expected Float…Array[ …(…) ] to not deeply equal Float…Array[ …(…) ]` | X-Encoder Integration: Basic Encoding > Positional Encoding > should distinguish frames by position<br>`packages/vljepa/src/integration-tests/x-encoder-integration.test.ts:664:30` |
| 1 | `AssertionError: expected 'low' to be 'high' // Object.is equality` | ActionSequenceGenerator > Edge Cases > should handle delta with very high complexity<br>`packages/vljepa/src/planning/test/ActionSequenceGenerator.test.ts:518:38` |
| 1 | `AssertionError: expected 'human_approval' to be 'error' // Object.is equality` | CoAgentsPlannerBridge > runPlanningNode() > should handle errors gracefully<br>`packages/vljepa/src/planning/test/CoAgentsPlannerBridge.test.ts:125:31` |
| 1 | `Error: promise resolved "{ approvalStatus: 'approved', …(…) }" instead of rejecting` | CoAgentsPlannerBridge > handleApprovalResponse() > should throw for expired checkpoint<br>`packages/vljepa/src/planning/test/CoAgentsPlannerBridge.test.ts:686:8` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | Metrics Snapshots > Snapshot Retrieval > should get all snapshots<br>`packages/vljepa/src/cache/test/CacheMetrics.test.ts:445:32` |

19 more kinds are in [the record](../results/vljepa.json).
