"""OR-Map — Observed-Remove Map CRDT."""

from __future__ import annotations

import copy
import uuid
from dataclasses import dataclass, field
from typing import Any, Dict, Generic, List, Optional, Set, Tuple, TypeVar

K = TypeVar("K")
V = TypeVar("V")

# Each add is tagged with a unique dot (uuid).
# Removes record which dots they observed (tombstone).


@dataclass
class ORMap(Generic[K, V]):
    """Observed-Remove Map CRDT.

    Supports add / remove / update of key-value pairs. Removes only affect
    values that have been observed, so concurrent add-remove pairs resolve
    in favor of the add (add-wins semantics).

    Values put concurrently on different replicas are all kept. Every replica
    reads the same one of them, the one with the highest dot (so the highest
    node id), whatever order the merges happened in. ``get_all`` returns the
    rest, for a caller that would rather settle a conflict itself; a later
    ``put`` replaces them all.

    Example:
        >>> m1 = ORMap()
        >>> m2 = ORMap()
        >>> m1.put("k", "v1", "node1")
        >>> m2.put("k", "v2", "node2")
        >>> m1.merge(m2)
        >>> m1.get("k") is not None
        True
    """

    # key -> list of (dot, value) entries (active additions)
    _entries: Dict[K, List[Tuple[str, V]]] = field(default_factory=dict)
    # key -> set of dots that have been removed (tombstones)
    _tombstones: Dict[K, Set[str]] = field(default_factory=dict)

    # -- mutators ----------------------------------------------------------

    def put(self, key: K, value: V, node: str) -> None:
        """Insert or update *key* with *value* on behalf of *node*."""
        dot = f"{node}:{uuid.uuid4()}"
        # Replace the visible entries (record them as tombstoned)
        for existing_dot, _ in self._entries.get(key, []):
            self._tombstones.setdefault(key, set()).add(existing_dot)
        self._entries[key] = [(dot, value)]

    def remove(self, key: K) -> None:
        """Remove *key* by tombstoning all observed dots for it."""
        if key in self._entries:
            for dot, _ in self._entries[key]:
                self._tombstones.setdefault(key, set()).add(dot)
            del self._entries[key]

    # -- queries -----------------------------------------------------------

    def get(self, key: K) -> Optional[V]:
        """Get the value for *key*, or None if absent / removed."""
        if key not in self._entries or not self._entries[key]:
            return None
        return self._winner(key)

    def get_all(self, key: K) -> List[V]:
        """Every value *key* holds, the one ``get`` returns first.

        More than one means replicas wrote concurrently.
        """
        entries = sorted(self._entries.get(key, []), key=lambda e: e[0], reverse=True)
        return [value for _, value in entries]

    def _winner(self, key: K) -> V:
        # By dot, not by position: position depends on the order of merges.
        return max(self._entries[key], key=lambda e: e[0])[1]

    def keys(self) -> Set[K]:
        """Active keys."""
        return {k for k, v in self._entries.items() if v}

    def items(self) -> List[Tuple[K, V]]:
        """Active key-value pairs."""
        result: List[Tuple[K, V]] = []
        for key, entries in self._entries.items():
            if entries:
                result.append((key, self._winner(key)))
        return result

    @property
    def size(self) -> int:
        return len(self.keys())

    def contains(self, key: K) -> bool:
        return key in self.keys()

    # -- CRDT merge --------------------------------------------------------

    def merge(self, other: ORMap[K, V]) -> None:
        """Merge *other* into self (observed-remove semantics)."""
        # Merge tombstones (union)
        for key, dots in other._tombstones.items():
            self._tombstones.setdefault(key, set()).update(dots)

        # Merge entries: add entries from other, dropping tombstoned ones
        for key, entries in other._entries.items():
            for dot, value in entries:
                if dot not in self._tombstones.get(key, set()):
                    # Check if we already have this dot
                    existing_dots = {d for d, _ in self._entries.get(key, [])}
                    if dot not in existing_dots:
                        self._entries.setdefault(key, []).append((dot, value))

        # Purge tombstoned entries from self
        for key in list(self._entries.keys()):
            self._entries[key] = [
                (d, v) for d, v in self._entries[key]
                if d not in self._tombstones.get(key, set())
            ]
            if not self._entries[key]:
                del self._entries[key]

    def merged(self, other: ORMap[K, V]) -> ORMap[K, V]:
        result = copy.deepcopy(self)
        result.merge(other)
        return result

    # -- serialization -----------------------------------------------------

    def to_dict(self) -> Dict[str, Any]:
        """Plain data for JSON. Keys and values must themselves be JSON types."""
        return {
            "entries": [[k, [[d, v] for d, v in e]] for k, e in self._entries.items()],
            "tombstones": [[k, sorted(dots)] for k, dots in self._tombstones.items()],
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> ORMap:
        return cls(
            _entries={k: [(d, v) for d, v in e] for k, e in data["entries"]},
            _tombstones={k: set(dots) for k, dots in data["tombstones"]},
        )

    # -- dunder ------------------------------------------------------------

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, ORMap):
            return NotImplemented
        return self.keys() == other.keys() and all(
            self.get(k) == other.get(k) for k in self.keys() | other.keys()
        )

    def __repr__(self) -> str:
        items = ", ".join(f"{k!r}: {v!r}" for k, v in self.items())
        return f"ORMap({{{items}}})"
