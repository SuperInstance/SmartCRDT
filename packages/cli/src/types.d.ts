// Types for what has none of its own. Everything else is typed by the package itself: a
// `declare module` here would hide the real one.

declare module "@lsi/native/bindings" {
  export const native: unknown;
}
