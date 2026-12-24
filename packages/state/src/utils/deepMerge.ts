/**
 * Deep merge utility for combining state objects
 */

import { isUnsafeKey } from "./pathSelector.js";

/**
 * Deep merge two objects
 * Arrays are replaced (not merged) to avoid ambiguity
 */
export function deepMerge<T extends Record<string, unknown>>(
  base: T,
  update: Partial<T>
): T {
  const result: Record<string, unknown> = { ...base };

  for (const [key, value] of Object.entries(update)) {
    // JSON may hold a key `__proto__`, which would change the object and not add to it
    if (isUnsafeKey(key)) continue;
    const old = result[key];
    result[key] = isPlain(old) && isPlain(value) ? deepMerge(old, value) : value;
  }

  return result as T;
}

/** An object with keys of its own, unlike a date, a map or a list, which are replaced whole */
function isPlain(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Deep merge multiple objects
 */
export function deepMergeMany<T extends Record<string, unknown>>(
  base: T,
  ...updates: Array<Partial<T>>
): T {
  return updates.reduce<T>((acc, update) => deepMerge(acc, update), base);
}

/**
 * Check if two values are deeply equal
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  // NaN is the same as itself here: a value that did not change is no change
  if (Object.is(a, b) || a === b) {
    return true;
  }
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
    return false;
  }
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return false;
  }

  // These hold their value where their keys do not show it
  if (a instanceof Date) {
    return Object.is(a.getTime(), (b as Date).getTime());
  }
  if (a instanceof RegExp) {
    return String(a) === String(b);
  }
  if (a instanceof Map || a instanceof Set) {
    return a.size === (b as typeof a).size && deepEqual([...a], [...(b as typeof a)]);
  }

  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every(
      key =>
        Object.hasOwn(b, key) &&
        deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
    )
  );
}
