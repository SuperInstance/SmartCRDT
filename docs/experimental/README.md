# Charts of the experimental packages

A few packages in this repository are **required**: their type check, lint and tests must pass before anything is merged. The
rest are **experimental**. They hold real work and real ideas, but something in each of them is unfinished, wrong or untried.
Their failures no longer block anyone, and that makes it easy to forget them. These charts are there so that nobody has to
run aground on the same rock twice.

- **Before you use** an experimental package, read the *Rocks* in its chart. Several of them return an answer that looks
  right and is made up.
- **Before you continue** one, read *Why tests fail* and *To resume*. Some of the failing tests are right, and some are wrong
  themselves; the chart says which, where that is known.
- **Before you delete** one, keep its chart.

Which packages are required is written in [`required-packages.json`](../../required-packages.json). What was learned while
getting those to pass, including what is still wrong in them, is in [required-packages.md](required-packages.md).

## The most dangerous rocks

These give no error. They are why "it ran" proves nothing here.

| Where | What it does |
|---|---|
| [langgraph-patterns](charts/langgraph-patterns.md) | makes up every agent's answer, with a random confidence |
| [vljepa](charts/vljepa.md) and its family | uses random weights; no trained model exists here |
| [vljepa-optimization](charts/vljepa-optimization.md) | returns `"dummy"` for every inference |
| [langgraph](charts/langgraph.md), [vljepa-dataset](charts/vljepa-dataset.md) | give embeddings that are random, or made from a hash |
| [health-check](charts/health-check.md), [vljepa-testing](charts/vljepa-testing.md) | report random numbers as disk and memory use |
| [performance-tests](charts/performance-tests.md) | benchmarks simulations |
| [scale-strategy](charts/scale-strategy.md), [vljepa-analytics](charts/vljepa-analytics.md) | record scaling and alerts as done, and do nothing |
| [langgraph-errors](charts/langgraph-errors.md), [downloader](charts/downloader.md) | lose the failed work; leave an archive unpacked |

And these look like protection and are not:

| Where | What is missing |
|---|---|
| [privacy-zkp](charts/privacy-zkp.md) | the "proof" passes only if it contains the secret |
| [privacy-vm](charts/privacy-vm.md) | unsigned code is accepted with signing switched on |
| [swarm](charts/swarm.md), [federated-learning](charts/federated-learning.md), [vljepa-federation](charts/vljepa-federation.md) | signatures, proofs and hashes that nobody checks |
| [coagents](charts/coagents.md) | a rejected approval resolves like a granted one |
| [vljepa-evolution](charts/vljepa-evolution.md) | encrypted backups are not encrypted |
| [security-audit](charts/security-audit.md), [sanitization](charts/sanitization.md) | scans and filters that miss textbook cases |
| [sso](charts/sso.md) | SAML let everybody in; since 23 December 2026 it lets nobody in |

## What went wrong more than once

- **Placeholders that succeed.** The commonest fault by far: a function that is not written yet returns something plausible.
  Until a function is written, let it throw. A caller can handle an error, but not a convincing lie.
- **Tests of simulations.** A test that passes through a mock written inside the test, or inside the package, proves the mock.
  Tests like that were [retired](retired-tests/README.md) from the required packages.
- **Tests of plans.** Hundreds of tests describe classes that nobody wrote. They count as failures and say nothing.
- **No `package.json`.** All but two experimental packages never had one. They cannot be installed, and cannot say what
  they need, which is why so many imports are not declared.
- **A field that hides a method.** `private stats = {}` next to `stats() {}` compiles to an object whose `stats` cannot be
  called. TypeScript reports TS2300, but these packages are not in the build, so nobody saw it. Found in
  `vljepa-optimization`, `vljepa-video` and `langgraph-errors`.
- **Two methods with one name.** The second silently replaces the first (`vljepa-evolution`).
- **Enumerations exported as types.** `export type { SomeEnum }` compiles, and is `undefined` at run time
  (`webgpu-memory`, `performance-optimizer`).
- **One bug hiding another.** Checkpoints in `vljepa-training` deleted themselves, so nobody noticed that its tests shared a
  directory. When a repair makes more tests fail, look for what it uncovered before undoing it.

Not every cause was traced to its line. Where a chart says *Not traced*, it repeats what the test reports and nobody has read
the code to the end. Everything under *Rocks* was read in the code or seen to happen.

## All charts

*Passed / failed* counts tests; *(+n files)* are test files that do not load or did not finish. Type errors are those of a
check as strict as for the required packages, which is not run in CI for these.

<!-- table: written by chart.mjs -->

69 charts; 10,012 tests passed and 1,963 failed.

| Chart | What it is | Passed / failed | Type errors |
|---|---|---|---:|
| [a2ui](charts/a2ui.md) | Lets an agent describe a user interface as data, which a React 19 renderer then draws. | 67 / 0 | 309 |
| [app-registry](charts/app-registry.md) | Stores application manifests, works out what they depend on, and distributes them. | 33 / 1 | 0 |
| [backpressure](charts/backpressure.md) | Flow control for server-sent events: buffers, throttles, and finds clients that are too slow to keep up. | 321 / 19 | 10 |
| [coagents](charts/coagents.md) | Shares state between a CopilotKit interface and a LangGraph agent, with checkpoints where a person approves. | 145 / 13 (+1 files) | 181 |
| [collaboration](charts/collaboration.md) | Presence, cursors and synchronisation for documents that several people edit. | 111 / 10 | 0 |
| [compatibility](charts/compatibility.md) | Says whether versions of components work together, and plans migrations. | 0 / 0 (+1 files) | 23 |
| [compatibility-cli](charts/compatibility-cli.md) | Command line for `compatibility`. | no tests | 1 |
| [config-cli](charts/config-cli.md) | Command line for `@lsi/config`. | no tests | 2 |
| [container-cache](charts/container-cache.md) | Keeps container images and layers near worker pools, so that a worker starts faster. | 96 / 27 (+4 files) | 9 |
| [crdt-native](charts/crdt-native.md) | TypeScript front for the Rust CRDTs in `native/`. | no tests | 10 |
| [downloader](charts/downloader.md) | Resumable downloads with progress and checksums. | 21 / 5 | 1 |
| [federated-learning](charts/federated-learning.md) | Averages model updates from many participants, with secure aggregation and differential privacy. | 123 / 0 | 11 |
| [health-check](charts/health-check.md) | Checks workers over HTTP, TCP, disk and memory, with circuit breakers and alerts. | 210 / 19 | 0 |
| [integration-tests](charts/integration-tests.md) | Tests that run several packages together. | 394 / 380 (+8 files) | 142 |
| [langchain](charts/langchain.md) | Uses the cascade router as a LangChain model. | 0 / 0 (+1 files) | 52 |
| [langgraph](charts/langgraph.md) | Uses the platform as nodes in a LangGraph graph. | 0 / 0 (+1 files) | 11 |
| [langgraph-debug](charts/langgraph-debug.md) | Traces, breakpoints, profiles and a console for agent graphs. | 252 / 42 | 18 |
| [langgraph-errors](charts/langgraph-errors.md) | Retries, circuit breakers, fallbacks and a dead-letter queue for agent graphs. | 162 / 31 | 19 |
| [langgraph-patterns](charts/langgraph-patterns.md) | Ready-made graph shapes: sequential, parallel, conditional, recursive, hierarchical. | 191 / 20 | 1 |
| [langgraph-state](charts/langgraph-state.md) | Versioned state for agent graphs, with branches and conflict resolution. | 144 / 5 (+3 files) | 15 |
| [learning](charts/learning.md) | Learns from use: which routes worked, on which hardware, for whom. | 32 / 3 | 0 |
| [llamaindex](charts/llamaindex.md) | Uses the router and the embeddings from LlamaIndex. | 16 / 3 (+3 files) | 25 |
| [manifest](charts/manifest.md) | Reads, checks and merges component manifests. | 26 / 5 | 2 |
| [manifest-cli](charts/manifest-cli.md) | Command line for `manifest`. | no tests | 0 |
| [observability](charts/observability.md) | Prometheus metrics and OpenTelemetry traces. | no tests | 46 |
| [performance-optimizer](charts/performance-optimizer.md) | Profiles CPU, memory, temperature and NUMA placement, and suggests settings. | 200 / 63 (+1 files) | 146 |
| [performance-tests](charts/performance-tests.md) | A benchmark suite for the platform. | no tests | 239 |
| [persistence](charts/persistence.md) | Stores data in SQLite, with migrations. | 14 / 0 (+3 files) | 4 |
| [preload-strategy](charts/preload-strategy.md) | Predicts which modules will be needed and loads them early. | 253 / 11 (+2 files) | 4 |
| [privacy-vm](charts/privacy-vm.md) | A sandbox that was meant to run untrusted WebAssembly cartridges under limits. Part of `@lsi/privacy`, which is otherwise required. | 170 / 12 | 0 |
| [privacy-zkp](charts/privacy-zkp.md) | Meant to prove statements about a query without showing the query. Part of `@lsi/privacy`, which is otherwise required. | 67 / 23 | 0 |
| [progressive-render](charts/progressive-render.md) | Draws an interface piece by piece as it streams in. | 144 / 34 | 103 |
| [sanitization](charts/sanitization.md) | Detects and removes injection attacks in input. | 119 / 10 | 26 |
| [scale-strategy](charts/scale-strategy.md) | Starts and stops workers according to load, down to none. | 204 / 9 | 3 |
| [security-audit](charts/security-audit.md) | Scans code and dependencies for weaknesses, and gives advice on hardening. | 91 / 16 (+2 files) | 43 |
| [sse-client](charts/sse-client.md) | Server-sent events for the browser, with reconnection and React hooks. | 180 / 33 | 24 |
| [sse-reconnect](charts/sse-reconnect.md) | Reconnection after a dropped stream, with replay of missed events. | 319 / 23 | 0 |
| [sse-server](charts/sse-server.md) | Server-sent events for Node. | 269 / 5 | 6 |
| [sso](charts/sso.md) | Single sign-on: SAML 2.0, OAuth 2.0/OpenID Connect, JWT, provisioning and roles. | 11 / 3 | 46 |
| [superinstance](charts/superinstance.md) | Tenants, their isolation, and federated learning between them. | 52 / 119 (+1 files) | 2 |
| [swarm](charts/swarm.md) | Shares knowledge between agents as signed cartridges. | 221 / 2 | 0 |
| [vector-db](charts/vector-db.md) | One interface to several vector databases: in memory, Pinecone and Weaviate. | 8 / 9 | 30 |
| [vljepa](charts/vljepa.md) | A vision and language model that predicts embeddings, in TypeScript and WebGPU shaders. It is the root of the `vljepa-…` packages. | 1128 / 168 (+1 files) | 196 |
| [vljepa-analytics](charts/vljepa-analytics.md) | Collects usage events and shows them on a dashboard. | 125 / 7 (+2 files) | 21 |
| [vljepa-curriculum](charts/vljepa-curriculum.md) | Trains in four stages, from simple to hard. | 227 / 24 | 33 |
| [vljepa-dataset](charts/vljepa-dataset.md) | Collects screenshots, video and page structure for training. | 259 / 39 | 26 |
| [vljepa-edge](charts/vljepa-edge.md) | Runs the model in browsers and on small devices. | 96 / 86 | 0 |
| [vljepa-evolution](charts/vljepa-evolution.md) | Keeps the history of an interface, with differences and rollback. | 191 / 27 | 15 |
| [vljepa-federation](charts/vljepa-federation.md) | Loads parts of an interface from other servers while it runs. | 154 / 43 | 20 |
| [vljepa-multimodal](charts/vljepa-multimodal.md) | Keeps text, image and embedding state together. | 314 / 33 | 30 |
| [vljepa-optimization](charts/vljepa-optimization.md) | Batches, caches and memory pools to make the model answer in under 50 ms. | 172 / 25 | 53 |
| [vljepa-orpo](charts/vljepa-orpo.md) | Tunes the model to what users prefer (ORPO). | 224 / 67 | 6 |
| [vljepa-preference](charts/vljepa-preference.md) | Learns what users like and recommends components. | 96 / 37 | 7 |
| [vljepa-quantization](charts/vljepa-quantization.md) | Shrinks the weights to 8-bit integers. | 126 / 9 (+1 files) | 14 |
| [vljepa-registry](charts/vljepa-registry.md) | Keeps versions of models and moves them through their stages. | 46 / 2 (+1 files) | 9 |
| [vljepa-synthetic](charts/vljepa-synthetic.md) | Generates interfaces to train on. | 223 / 44 | 0 |
| [vljepa-testing](charts/vljepa-testing.md) | Load, stress and endurance tests. | 203 / 95 | 11 |
| [vljepa-training](charts/vljepa-training.md) | The training loop: checkpoints, schedules, metrics. | 329 / 24 | 12 |
| [vljepa-transfer](charts/vljepa-transfer.md) | Moves a trained model to other frameworks: Vue, Angular, Svelte, Flutter, SwiftUI. | 202 / 44 | 41 |
| [vljepa-video](charts/vljepa-video.md) | Understands video at 30 frames per second. | 169 / 113 (+1 files) | 16 |
| [vljepa-worldmodel](charts/vljepa-worldmodel.md) | Simple physics, and the memory that a hidden object is still there. | 150 / 8 | 0 |
| [wasm](charts/wasm.md) | TypeScript front for the WebAssembly build of `native/`. | no tests | 7 |
| [webgpu-compute](charts/webgpu-compute.md) | Matrix and vector shaders for WebGPU. | 182 / 15 | 118 |
| [webgpu-memory](charts/webgpu-memory.md) | Pools, eviction and defragmentation of GPU memory. | 169 / 35 | 23 |
| [webgpu-multi](charts/webgpu-multi.md) | Divides work among several GPUs. | 182 / 14 | 119 |
| [webgpu-profiler](charts/webgpu-profiler.md) | Measures kernels, memory and transfers on the GPU. | 206 / 31 | 1 |
| [worker-pool](charts/worker-pool.md) | Keeps workers ready, and spreads work over them. | 173 / 18 | 1 |
| [native](charts/native.md) | Rust: the core types, CRDTs, embeddings and cryptography, with bindings for Node, Python and WebAssembly. | see chart | |
| [python](charts/python.md) | `python/superinstance`: a Python interface to the Rust in `native/`. It is not `smartcrdt`, the pure Python package in the root, which is required and passes. | see chart | |

<!-- end of table -->

## How the charts are kept

| | |
|---|---|
| `notes/` | what somebody found out, written by hand |
| `results/` | what the tests and the type check said, including the message of every failing test |
| `charts/` | both together, written by a script |

```bash
npm run experimental:measure -- vector-db   # run its tests and type check, and record them; without a name, all (hours)
npm run experimental:chart                  # write the charts and the table above
```

When you learn something about a package, add it to its file in `notes/`, above all if it did not work. CI checks that every
experimental package has notes and results, and that the charts match them. It also runs all experimental tests once a week and
keeps the reports, without failing for them.

The results of 23 December 2026 were measured on two CPU cores without a GPU or a browser, on commit `1a317ca` with the
changes to the required packages in progress; `-dirty` says so. A package had 200 seconds, and after that each of its files
150. Four experiments with timing or chance in them (`scale-strategy`, `vljepa-orpo`, `vljepa-synthetic`, `worker-pool`) may
differ by a test or two from run to run.

## Moving a package to required

1. Read its chart, and settle everything under *Rocks*. A placeholder that returns something plausible has to go, whether or
   not a test notices.
2. Give it a `package.json` that declares what it imports, and add it to the references in the root `tsconfig.json`.
3. Get `npx tsc -b`, its tests and `npx eslint packages/<name>/ --ext .ts` to pass. Do not skip a test to get there; if one is
   wrong, correct it or [retire](retired-tests/README.md) it with the reason.
4. Add it to `required-packages.json`. `npm run experimental:chart` then names the files to remove. First move what is worth
   remembering into [required-packages.md](required-packages.md).

5. `npm run build && npm run test:standalone -- <name>`: installed by itself, without optional packages and without a network, it
   has to do its work. Add what that is to `scripts/standalone.mjs`.
6. **Do not trust its tests, nor its chart.** `fleet-collab`, `state` and `vljepa-abtesting` took this way in December 2026. All 477
   of their tests passed, and their charts called them the closest to ready. Reading the code found replicas that never agreed,
   counters that lost counts, and statistics that called every improvement underpowered. Test what the package promises, against
   something that was written by somebody else if there is anything.

`swarm` is the closest now, once its signatures are real.

## Retired and deleted work

- [Six files of tests](retired-tests/README.md) whose subject was a mock, or was never written.
- 313 compiled files (`.js`, `.d.ts` and maps) that lay beside their sources, and were out of date, were deleted in pull
  request #97. They are in the history at commit `0ddd60f`. Only one, `CacheInvalidator.js` in `cascade`, had code that its
  source lacked, and it was brought back.
