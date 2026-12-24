"""Replicas that hold the same updates must read the same values, whatever order the updates arrived in."""

from __future__ import annotations

import itertools
import json
import random

import pytest
from smartcrdt import GCounter, GSet, LWWRegister, ORMap, PNCounter


def test_ormap_concurrent_puts_read_the_same_on_both_replicas():
    a, b = ORMap(), ORMap()
    a.put("k", 1, "a")
    b.put("k", 2, "b")
    ab, ba = a.merged(b), b.merged(a)
    assert ab.get("k") == ba.get("k") == 2
    assert ab == ba and ab.items() == ba.items()
    assert ab.get_all("k") == ba.get_all("k") == [2, 1]


def test_ormap_a_later_put_settles_the_conflict_everywhere():
    a, b = ORMap(), ORMap()
    a.put("k", 1, "a")
    b.put("k", 2, "b")
    a.merge(b)
    a.put("k", 3, "a")
    b.merge(a)
    assert a.get_all("k") == b.get_all("k") == [3]


def test_ormap_repeated_puts_do_not_pile_up():
    m = ORMap()
    for i in range(100):
        m.put("k", i, "a")
    assert m.get_all("k") == [99]


def test_lww_same_timestamp_same_node():
    a, b = LWWRegister(), LWWRegister()
    a.set("x", timestamp=5)
    b.set("y", timestamp=5)
    assert a.merged(b).value == b.merged(a).value


@pytest.mark.parametrize("seed", range(40))
def test_any_merge_order_converges(seed):
    rnd = random.Random(seed)
    replicas = [{"map": ORMap(), "reg": LWWRegister(), "set": GSet(), "count": GCounter(), "pn": PNCounter()} for _ in range(3)]

    def sync(into, frm):
        for k in into:
            into[k].merge(frm[k])

    for step in range(60):
        i = rnd.randrange(3)
        r, node = replicas[i], f"n{i}"
        op, key = rnd.randrange(6), rnd.choice("xyz")
        if op == 0:
            r["map"].put(key, step, node)
        elif op == 1:
            r["map"].remove(key)
        elif op == 2:
            r["reg"].set(step, timestamp=rnd.randrange(5), node=node)
        elif op == 3:
            r["set"].add(step)
        elif op == 4:
            r["count"].increment(node)
            r["pn"].decrement(node, rnd.randrange(3))
        else:
            sync(r, rnd.choice(replicas))
    for a, b in itertools.permutations(replicas, 2):
        sync(a, b)
    for a, b in itertools.permutations(replicas, 2):
        sync(a, b)
    views = [(sorted(r["map"].items()), r["reg"].value, r["set"].elements(), r["count"].value, r["pn"].value) for r in replicas]
    assert views[0] == views[1] == views[2]


def test_ormap_and_gset_survive_json():
    m = ORMap()
    m.put("k", {"v": 1}, "a")
    m.put("gone", 1, "a")
    m.remove("gone")
    back = ORMap.from_dict(json.loads(json.dumps(m.to_dict())))
    assert back == m
    old = ORMap.from_dict(m.to_dict())
    old._tombstones.clear()
    assert back.merged(old).get("gone") is None
    s = GSet()
    s.add("b")
    s.add("a")
    assert GSet.from_dict(json.loads(json.dumps(s.to_dict()))) == s
