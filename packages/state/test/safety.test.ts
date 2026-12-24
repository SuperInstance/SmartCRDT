import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LocalStorageBackend,
  MemoryBackend,
  StateManager,
  StatePersistence,
  deepEqual,
  deepMerge,
  setByPath,
} from "../src/index.js";

describe("paths and merges stay inside the object", () => {
  afterEach(() => {
    delete (Object.prototype as Record<string, unknown>).polluted;
  });

  it.each(["__proto__.polluted", "a.constructor.prototype.polluted"])("refuses %s", path => {
    const manager = new StateManager<Record<string, unknown>>({ a: {} });
    expect(() => setByPath({ a: {} }, path, 1)).toThrow("cannot be changed");
    expect(() => manager.set(path, 1)).toThrow("cannot be changed");
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("leaves __proto__ out when merging what came as JSON", () => {
    const merged = deepMerge<Record<string, unknown>>({ a: 1 }, JSON.parse('{"__proto__": {"polluted": 1}, "b": 2}'));
    expect(merged).toEqual({ a: 1, b: 2 });
    expect(merged.polluted).toBeUndefined();
  });
});

describe("what counts as a change", () => {
  it.each([
    [new Date(1), new Date(2)],
    [new Map([["a", 1]]), new Map([["a", 2]])],
    [new Set([1]), new Set([2])],
    [/a/, /b/],
    [[1], { 0: 1 }],
    [{ a: undefined }, { b: undefined }],
  ])("%o is not %o", (a, b) => {
    expect(deepEqual(a, b)).toBe(false);
  });

  it.each([
    [new Date(1), new Date(1)],
    [new Map([["a", [1]]]), new Map([["a", [1]]])],
    [NaN, NaN],
  ])("%o is the same as another", (a, b) => {
    expect(deepEqual(a, b)).toBe(true);
  });

  it("tells listeners that a date has changed, and replaces it whole", () => {
    const manager = new StateManager<Record<string, unknown>>({ due: new Date(1) });
    const listener = vi.fn();
    manager.subscribe(listener);
    manager.set("due", new Date(2));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(deepMerge<Record<string, unknown>>({ due: new Date(1) }, { due: new Date(2) }).due).toEqual(new Date(2));
  });
});

it("sets one key to undefined, and not the whole state to its name", () => {
  const manager = new StateManager<Record<string, unknown>>({ a: 1, b: 2 });
  manager.set("a", undefined);
  expect(manager.getState()).toEqual({ a: undefined, b: 2 });
});

describe("clearing", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("leaves alone what others keep in the same storage", async () => {
    const items = new Map([["theirs", "1"], ["application", "2"]]);
    vi.stubGlobal("localStorage", {
      get length() {
        return items.size;
      },
      key: (i: number) => [...items.keys()][i] ?? null,
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
      clear: () => items.clear(),
    });
    for (const storage of [new LocalStorageBackend(), new MemoryBackend()]) {
      const mine = new StatePersistence<object>(undefined, { keyPrefix: "app", storage });
      const other = new StatePersistence<object>(undefined, { keyPrefix: "app2", storage });
      await mine.save({ a: 1 });
      await mine.save({ a: 2 }, "more");
      await other.save({ a: 3 });
      await mine.clear();
      expect([await mine.load(), await mine.load("more"), await other.load()]).toEqual([null, null, { a: 3 }]);
    }
    expect([items.get("theirs"), items.get("application")]).toEqual(["1", "2"]);
  });
});
