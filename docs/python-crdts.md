# Python CRDTs

`smartcrdt` is a small, dependency-free Python package of conflict-free replicated data types. Each replica changes its own
copy without asking anyone. Replicas merge when they can, and end up reading the same values.

```bash
pip install git+https://github.com/SuperInstance/SmartCRDT
```

## Choosing a type

| You need | Use | When two replicas change it at once |
|---|---|---|
| One current value (a mode, a setting) | `LWWRegister` | the later timestamp wins, then the higher node id |
| Named values that come and go | `ORMap` | both are kept; every replica's `get` returns the same one |
| Things that are only ever added (a log) | `GSet` | both are kept |
| A total that only grows | `GCounter` | both count |
| A total that goes up and down | `PNCounter` | both count |
| To know what a peer has not seen | `VectorClock` | |

## The pattern

Every type has `merge(other)`, which changes the receiver, and `merged(other)`, which returns a new object. Merging is
commutative, associative and idempotent, so messages may be late, repeated or out of order.

```python
from smartcrdt import ORMap

a, b = ORMap(), ORMap()
a.put("LX 12", "slow fade", node="a")
b.put("LX 12", "hold for haze", node="b")   # neither has seen the other

a.merge(b)
b.merge(a)
a.get("LX 12") == b.get("LX 12")            # True: "hold for haze", the higher node id
a.get_all("LX 12")                          # ["hold for haze", "slow fade"]
a.put("LX 12", "hold, then fade", node="a") # replaces both, here and wherever this is merged
```

To send one over a network, use `to_dict()` and `from_dict()` with JSON:

```python
wire = json.dumps(a.to_dict())
b.merge(ORMap.from_dict(json.loads(wire)))
```

[`examples/python/partition.py`](../examples/python/partition.py) runs the whole story: two desks, a lost link, conflicting
notes, and agreement.

## What to watch for

- **Give every replica its own node id**, and keep it across restarts. Counters depend on it.
- **`LWWRegister` trusts clocks.** A replica whose clock runs ahead wins until the others catch up. Run NTP, or pass
  `timestamp=` from a logical clock that moves past every timestamp it has seen.
- **`ORMap` keeps a tombstone for each value replaced or removed**, so it grows with the number of writes, not of keys.
- **`VectorClock.concurrent_with` is true for two equal clocks.** Compare with `==` first if that matters to you.

## Used in

[superinstance-pchi-plugins](https://github.com/SuperInstance/superinstance-pchi-plugins) keeps several live-show
conductors in step with a `GSet` log, `LWWRegister`s over a hybrid logical clock, and `VectorClock`s to resume dropped links.
