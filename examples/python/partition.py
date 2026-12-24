#!/usr/bin/env python3
"""Two stage managers lose contact, both keep working, and agree again when the link returns.

Run from the repository root:  python examples/python/partition.py
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from smartcrdt import LWWRegister, ORMap  # noqa: E402


class Desk:
    def __init__(self, name: str):
        self.name = name
        self.notes = ORMap()  # cue -> note; concurrent notes are both kept
        self.now = LWWRegister(node=name)  # the scene; the later change wins

    def receive(self, wire: str) -> None:
        """Merge what another desk sent. Safe to repeat, and to receive out of order."""
        data = json.loads(wire)
        self.notes.merge(ORMap.from_dict(data["notes"]))
        self.now.merge(LWWRegister.from_dict(data["now"]))

    def send(self) -> str:
        return json.dumps({"notes": self.notes.to_dict(), "now": self.now.to_dict()})

    def show(self) -> None:
        print(f"  {self.name:<10} scene={self.now.value:<6} notes={dict(sorted(self.notes.items()))}")


foh, backstage = Desk("foh"), Desk("backstage")
foh.now.set("INTRO", timestamp=1, node="foh")
foh.notes.put("LX 12", "slow fade", "foh")
backstage.receive(foh.send())
print("In contact:")
foh.show()
backstage.show()

print("\nLink down, both keep working:")
foh.now.set("BUILD", timestamp=2, node="foh")
foh.notes.put("LX 12", "faster fade", "foh")
backstage.now.set("DROP", timestamp=3, node="backstage")
backstage.notes.put("LX 12", "hold for haze", "backstage")
foh.show()
backstage.show()

print("\nLink back, each hears the other:")
a, b = foh.send(), backstage.send()
foh.receive(b)
backstage.receive(a)
foh.show()
backstage.show()
assert foh.notes == backstage.notes and foh.now == backstage.now

print("\nThe two notes on LX 12 were written blind to each other. Both desks can see that:")
print(" ", foh.notes.get_all("LX 12"))
foh.notes.put("LX 12", "hold for haze, then a fast fade", "foh")
backstage.receive(foh.send())
print("One person settles it, and that is the note everywhere:")
print(" ", backstage.notes.get_all("LX 12"))
