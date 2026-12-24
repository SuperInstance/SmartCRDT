# SmartCRDT

**SmartCRDT** is infrastructure for AI applications powered by Conflict-free Replicated Data Types (CRDTs): distributed state for agents, in a TypeScript monorepo with a small pure-Python package beside it.

<p align="center">
  <img src="assets/images/hero-convergence.jpg" width="680" alt="Separate lamplit logbooks in the dark, all settling to the same glowing page — convergence without a captain's order">
</p>

## Why It Matters

Distributed AI agents need shared state that survives network partitions, concurrent writes, and offline operation. Traditional distributed databases require consensus protocols (Paxos, Raft) that block under partition. CRDTs sidestep this entirely: their merge operation is mathematically guaranteed to converge regardless of operation order, for replicas that follow the protocol, making them **partition-tolerant by construction**. Convergence is not correctness: in [CodeCRDT](https://arxiv.org/abs/2510.18893) (a 2025 preprint, 600 trials of LLM agents sharing CRDT state) every run converged, yet 5–10% still had semantic conflicts. SmartCRDT packages CRDT types (G-Counter, PN-Counter, G-Set, OR-Set, LWW-Register, LWW-Map, OR-Map) in TypeScript and Python. This makes CRDT-based state management accessible to full-stack applications without requiring each developer to re-derive the commutativity proofs.

## How It Works

*Replicas that have never spoken still agree — every ledger, given the same entries, settles to the same page.*

### CRDT Fundamentals

```mermaid
flowchart LR
    A[Replica A<br/>node-1] -- "op / state" --> M(( ⨆ merge ))
    B[Replica B<br/>node-2] -- "op / state" --> M
    C[Replica C<br/>offline → rejoins] -- "replay" --> M
    M --> CA[Converged state<br/>s₁ ⊔ s₂ ⊔ s₃]
```

A CRDT is a data structure where all concurrent updates commute — any two replicas that receive the same set of updates (in any order) converge to the same state. There are two families:

**State-based (CvRDT)**: Replicas send their full state; merge is via a least-upper-bound (LUB) operation:
```
merge(s₁, s₂) = s₁ ⊔ s₂  (join semilattice)
```

**Operation-based (CmRDT)**: Replicas send operations; as long as operations commute, convergence is guaranteed:
```
apply(s, op₁ ∘ op₂) = apply(s, op₂ ∘ op₁)
```

> **Python:** `pip install git+https://github.com/SuperInstance/SmartCRDT` installs the dependency-free `smartcrdt`
> package. See the [Python guide](docs/python-crdts.md) and run `python examples/python/partition.py`.

### Implemented CRDT Types

| Type | Merge Semantics | Complexity | TypeScript | Python |
|------|----------------|------------|:---:|:---:|
| G-Counter | Vector max element-wise | O(n) nodes | yes | yes |
| PN-Counter | (G-Counter+) − (G-Counter−) | O(n) | yes | yes |
| G-Set | Set union | O(\|S\|) | | yes |
| OR-Set | Element + unique-tag; union on merge | O(\|S\|) | yes | |
| LWW-Register | Highest timestamp wins, then node id | O(1) | yes | yes |
| LWW-Map | Per-key LWW registers | O(k) | yes | |
| OR-Map | Concurrent values of a key are all kept | O(values written) | | yes |

### Ideas, not built

These were described here as features. The code does not have them:

- **Sequence CRDT (RGA)** for ordered lists and text. When it is built, see [Eg-walker](https://arxiv.org/abs/2409.14252) and [Fugue](https://arxiv.org/abs/2305.00583): merging concurrent insertions well takes more than matching positions.
- **Vector search over CRDT state**: `Agent state (CRDT) → Embedding → ChromaDB → Top-K search`, to ask "find all agents whose current state is semantically similar to X" while they keep changing it. There is an experimental [`vector-db`](docs/experimental/charts/vector-db.md) package (in memory, Pinecone, Weaviate), not joined to the CRDTs and with no ChromaDB adapter.
- **Merge observability**: dashboards for merge events, `divergence(A, B) = |stateA △ stateB|` and `convergence_time = wall_clock(merge_complete) - wall_clock(update)`. The experimental [`observability`](docs/experimental/charts/observability.md) package has general metrics and tracing code that does not load yet, and measures neither.

## Quick Start

### Docker (fastest)

```bash
git clone https://github.com/SuperInstance/SmartCRDT.git
cd SmartCRDT
docker-compose up -d  # PostgreSQL, Redis, ChromaDB, Ollama
```

### From source

```bash
pnpm install
pnpm build
npm run test:required
```

(`pnpm test` also runs the experimental packages, and some of their tests fail: see below.)

### What is ready, and what is not

Seventeen packages and the Python package are **required**: their type check, lint and tests pass, and nothing is merged that
breaks them. [`required-packages.json`](required-packages.json) lists them. The other packages are **experimental**, and
several of those return made-up results. Read [their charts](docs/experimental/README.md) before you use one; they say what
each does, what is wrong with it and how to go on. What is still open in the required packages is
[written down too](docs/experimental/required-packages.md).

```bash
npm run typecheck && npm run lint:required && npm run test:required
npm run build && npm run test:standalone
python3 -m pytest
```

### Each part stands by itself

You can take one package and leave the rest. Every required package installs alone and does its work without a network, an API
key, a database or a local model. CI checks that by installing each into an empty folder and using it. Eleven of them need nothing
from npm at all.

What makes more possible is optional, and joins when it is there:

| With | You get | Without |
|---|---|---|
| an OpenAI, Claude, Gemini or Cohere key, or Ollama | answers from those models, and embeddings with meaning | routing, caching and privacy work; the offline embeddings only recognise the same text again |
| `ioredis`, `redis` | a cache and metrics that several processes share | both are kept in memory |
| `systeminformation` | graphics cards, network speed, temperatures outside Linux | processor, memory and temperature from the operating system |
| the experimental packages | their specialities, with [their rocks](docs/experimental/README.md) | nothing in the required packages imports one |

### TypeScript usage

The TypeScript CRDTs are in `@lsi/fleet-collab`, used from inside this repository (`pnpm install && pnpm build`).

```typescript
import { GCounter } from '@lsi/fleet-collab';

const counter = new GCounter();
counter.increment('node-1', 3);
counter.increment('node-1', 2);

const replica = new GCounter();
replica.increment('node-2', 5);

counter.merge(replica);
console.log(counter.value()); // 10 (3+2 from node-1, 5 from node-2)
```

## API

| Package | Key Types | Description |
|---------|-----------|-------------|
| `@lsi/fleet-collab` | GCounter, PNCounter, ORSet, LWWRegister, LWWMap | TypeScript CRDT types and the fleet task board, state and HTTP API built on them |
| `smartcrdt` (Python) | GCounter, PNCounter, GSet, LWWRegister, ORMap, VectorClock | Dependency-free Python CRDTs ([guide](docs/python-crdts.md)) |

Experimental, so [read the chart first](docs/experimental/README.md): the Rust CRDTs in [`native/`](docs/experimental/charts/native.md), their TypeScript front [`crdt-native`](docs/experimental/charts/crdt-native.md), and the [Python interface to them](docs/experimental/charts/python.md).

## Architecture Notes

SmartCRDT is the distributed state backbone of SuperInstance. It embodies γ + η = C at the infrastructure level: γ is the constructive merge (G-Counter increment, OR-Set add) and η is the subtractive side (PN-Counter decrement, tombstone removal). CRDTs guarantee that γ and η commute — any order of constructive and subtractive operations converges to the same C (competence state). Semantic queries over this state are one of the ideas above. See [ARCHITECTURE.md](https://github.com/SuperInstance/SuperInstance/blob/main/ARCHITECTURE.md).

## References

1. Shapiro, M., Preguiça, N., Baquero, C., & Zawirski, M. (2011). "Conflict-free replicated data types." *SSS*, LNCS 6976, 386–400. — Definitive CRDT paper.
2. Kleppmann, M., Wiggins, A., van Hardenberg, P., & McGranaghan, M. (2019). "Local-first software: you own your data, in spite of the cloud." *Onward! Essays*. — CRDTs for offline-first applications.
3. Baquero, C., et al. (2014). "Composition of State-based CRDTs." *PaPEC*.

## License

MIT
