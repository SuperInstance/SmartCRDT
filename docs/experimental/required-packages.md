# Lessons and rocks in the required packages

The required packages pass their type check, lint and tests. That does not make them finished. This page keeps what is still
wrong in them, what was measured, and which mistakes were found while getting them to pass, since each of those had survived
for months behind a green or an ignored test.

## Still wrong

### Privacy

- **Differentially private intent vectors say almost nothing at the default setting.** With ε = 1 the noise is far larger than
  the signal. The two columns are the cosine similarity of two encodings of the same query, and of two unrelated ones:

  | ε | same query | unrelated |
  |---:|---:|---:|
  | 0.1 | 0.000 | 0.003 |
  | **1 (default)** | **0.073** | **0.008** |
  | 2 | 0.230 | 0.003 |
  | 5 | 0.655 | −0.006 |
  | 10 | 0.883 | −0.003 |
  | 50 | 0.995 | −0.002 |
  | 200 and more | 1.000 | −0.003 |

  20 pairs, 768 dimensions, with the offline embedder. **With OpenAI it is much worse.** The noise has the same size for every
  embedder, but OpenAI's vectors have length 1 and the offline ones about 22.6. The same measurement with the offline vectors
  scaled to length 1:

  | ε | same query | unrelated |
  |---:|---:|---:|
  | 1 | 0.002 | 0.005 |
  | 10 | 0.008 | −0.012 |
  | 50 | 0.262 | 0.002 |
  | 100 | 0.592 | 0.010 |
  | 200 | 0.855 | 0.002 |
  | 1,000 | 0.993 | 0.001 |

  So with a real embedder, vectors become useful at about ε = 100, where hardly any privacy is left, and at the default they
  are noise. There is no setting here that is both. (An earlier version of this page said that another embedder makes no
  difference. That was a guess, and wrong.)
- **The guarantee itself is not established.** `satisfiesDP` is always `true`. The Gaussian noise lacks the factor
  √(2 ln(1.25/δ)), the Laplacian noise is scaled to the wrong norm (L2 for L1), and both come from `Math.random`, which can be
  predicted. The reduction in dimensions uses a placeholder matrix.
- **The text still leaves the machine** if the embedder is a cloud service: it is embedded first and blurred afterwards.
- **Encrypted embeddings are slow**: about 20 ms per dimension, so 15 to 20 seconds to encrypt 768, and 5 to 6 to decrypt.
- Vectors with negative numbers that were encrypted before December 2026 decrypt to other values now. The old values were wrong
  as soon as two of them were added.
- `privacy/zkp` and `privacy/vm` are experimental: [zkp](charts/privacy-zkp.md), [vm](charts/privacy-vm.md).

### Command line and components

- **`aequor pull` installs only a manifest.** `ComponentRegistry.download` and `install` are not written. The working installer
  is in `@lsi/manager`, and the command does not call it.
- **`aequor app run` starts nothing.** It marks the components as running, and prints a warning that says so. The checks of
  ports and of health always succeed.
- If the process that called `ComponentManager.run` dies first, the component stays recorded as running, and `run` then refuses it.
- `aequor status` reads fields that the services do not have.
- Several options are accepted and have no effect. Their parameters begin with `_`, so `grep -rn "_[a-z]*:" packages/*/src`
  finds them. One is `includeSearch` of the documentation generator.

### Embeddings

- `CachedEmbeddingService.findSimilar` stores the text that it is asked about before it searches, so the best match is that text
  itself, with a similarity of 1.
- The offline embedder has no notion of meaning. Two texts are the same to it or have nothing to do with each other. Offline
  embeddings that were stored before 24 December 2026 do not match new ones; clear such a cache.

### Network

- Requests go through Node's own `fetch` since 24 December 2026, and not through axios. It does not read `HTTP_PROXY` by itself: behind a
  proxy, start a recent Node with `NODE_USE_ENV_PROXY=1`. It also refuses a few ports that browsers refuse, such as 6000.

### Hardware

- The NUMA strategies in `core` ignore what they are asked for.
- The native cache in `cascade` falls back to TypeScript, always, because [the binding does not compile](charts/native.md).

### Fleets of agents (`fleet-collab`)

- **The HTTP server asks nobody who they are.** Whoever reaches it can replace all data. It listens to this machine only unless it is
  given another address; put something in front of it that checks before you do that.
- A replica that lost its data must come back under a new name. Under the old one it counts from zero, and the others keep the
  higher number, so what it counts is lost until it catches up.
- Two agents can claim one task while their replicas cannot see each other. The later claim wins when they meet, and the other has
  worked in vain. That cannot be avoided without asking everybody first; keep tasks harmless to do twice.
- What was removed from a set is remembered for ever, so a set with much coming and going keeps growing.

### Style

- ESLint reports `any` as an error, except in 65 older files (177 places) that `.eslintrc.cjs` lists, and in tests. There it
  is a warning. Take a file off the list when you have cleaned it; do not add any.

## Measurements

**The vector index in `cascade`** was a list with links that a search walked greedily, and `efConstruction` was ignored.
Random vectors, which are the hardest case; ten neighbours; one core:

| Vectors | recall@10 before | after | search before | after | adding before | after |
|---|---:|---:|---:|---:|---:|---:|
| 100 × 64 | 100% | 100% | 0.2 ms | 0.1 ms | 0.17 ms | 0.18 ms |
| 1,000 × 64 | 85% | 100% | 2.0 ms | 0.3 ms | 0.14 ms | 0.39 ms |
| 5,000 × 64 | 46% | 97% | 3.4 ms | 0.8 ms | 0.17 ms | 1.08 ms |
| 1,000 × 768 | 75% | 97% | 3.2 ms | 1.1 ms | 0.49 ms | 1.09 ms |

Adding is up to six times slower, which is the price. A function that compared this index with the native one returned numbers
that somebody had made up; it was removed.

**Slow tests** are skipped unless `RUN_SLOW_TESTS=1` is set: the memory of a cache of 100,000 entries, and encryption in 768
dimensions.

## Mistakes that were found, December 2026

**Data that went where it must not**

- The cascade router sent queries marked *sovereign* to the cloud, and to a cloud embedder.
- The classifiers returned `SOVEREIGN` and `SSN` where the protocol has other values, so the firewall and the router did not
  recognise them. Two parts that agree only by spelling need a test that runs both.
- `PIIDetector` missed personal data on every other call: `test()` on a shared regular expression with the `g` flag remembers
  where it stopped.
- `PHEIntentEncoder` returned plain text with encryption switched on.
- The redactor left half of an e-mail address when a second pattern matched the domain as a URL.
- The privacy budget was counted and never enforced.
- Firewalls shared one list of default rules, so switching a rule off in one switched it off in all.

**Results that were wrong and looked right**

- Offline, 13% of unrelated questions had a similarity above 0.85, which the semantic cache takes for the same question. The
  hash was negative for some texts, `%` keeps the sign, and all their vectors leaned the same way. A privacy test passed only
  because of it.
- On a machine with 80 to 95% load, the dispatcher decided to run a query locally and did not say on what.
- Adding two encrypted negative numbers gave 9,007,199,232.
- One vector with a `NaN` in it spoiled every later search of the index.
- Three cache warmers warmed nothing, and the native cache stored nothing.
- Every hit in the cache changed the cached decision, since callers were given the object itself.

**Replicas, state and statistics** (found on the way from experimental to required, with all tests passing)

- `fleet-collab`: replicas disagreed for good after two writes within one millisecond. A change made on a machine whose clock was
  behind was lost. Two replicas that counted for one agent overwrote each other's count. Marking an agent as silent recorded that it
  had just been heard from. The server listened on every network and could be told by anybody to replace all data.
- `state`: a path such as `__proto__.x` changed every object in the program. Two different dates counted as equal, so changing one
  told nobody. Setting a key to `undefined` replaced the whole state with the name of the key. Clearing it cleared everything
  that the web site had stored.
- `vljepa-abtesting`: the effect had the wrong sign, so every clear improvement was reported as underpowered. "Fisher's exact test"
  was another test, the bootstrap made up its data and knew two p-values, and the t-test was wrong for small samples. All of it is
  now compared with SciPy. Measurements that arrived during a save were lost, and nothing could win where less is better.
- `cascade`: when a streamed answer arrived in pieces, whatever was cut in the middle of a line was dropped without a word.
- `core`: without the package `systeminformation`, the hardware monitor described an invented machine with four idle cores.

**Things that stopped or destroyed**

- After three fallbacks the fallback manager refused for good. Its test was merged failing in pull request #97, and is
  corrected now.
- `ComponentManager.pull` waited for a lock that it held itself. Resuming a download damaged the file, and repairing returned
  the broken copy.
- An export could not be imported again.
- `ComponentManager.run` missed the end of a program that finished quickly, recorded it as running for ever, and never
  started it again. It showed as a test that hung once in CI. A test that hangs now and then deserves a cause, not a longer
  time limit.
- Watching a configuration file that was deleted created it anew with the defaults.
- Automatic recovery of an application had no end.
- An identifier in an import could name a path outside the directory of the cache.

**Tests that passed by luck**

- A test of `config` passed only where an earlier run had left files in `~/.aequor`, and the tests of the command line
  overwrote the settings of whoever ran them. Every run now gets an empty home directory (`vitest.config.ts`).
- One test of the Laplacian noise failed about one time in six: the average of 100 samples was held to a limit of 0.2 and
  varies by 0.14. Work out how much a statistic varies before choosing its limit.
- A test that identical queries look more alike than different ones failed about one time in ten at the default ε = 1. That
  is not a fault of the test but the rock described under *Privacy*. It now uses ε = 50, where the claim holds.
- Three tests read the clock twice and expected the same millisecond (making `Date.now` advance at every call finds these), and one expected the machine to be idle.
- 440 requests in every run went to `api.openai.com` with the key `test-key`. The tests passed because each was refused and
  the encoder fell back to its offline embedder, and one ran out of time in CI, where being refused takes longer. Tests can
  no longer reach other machines (`tests/setup/no-network.mjs`). The first guess, that the arithmetic was slow, was wrong:
  it takes 1 ms per query. Measure before correcting.
- All of these passed for whoever wrote them. Running the tests three times while other work kept both cores busy found them
  within minutes. Do that before calling a test reliable.
