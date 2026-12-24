# Protocol stability

How far you can rely on each part of `@lsi/protocol`, and how it changes. The levels are the `StabilityLevel` values in
[`registry.ts`](registry.ts), which `ProtocolRegistry` keeps for every registered protocol.

## Levels

| Level | What you can rely on |
|---|---|
| **Experimental** | Nothing. It can change or go away in any release. Pin an exact version. |
| **Stable** | It changes only as the versioning policy below allows. |
| **Deprecated** | It still works and has a replacement. It will be removed in a later major version. |
| **Retired** | It is gone. The registry keeps the entry, so that old messages can still be explained. |

## Versioning policy

The package follows [Semantic Versioning](https://semver.org), `MAJOR.MINOR.PATCH`:

- **MAJOR**: a stable type, field or behaviour is removed or changes its meaning.
- **MINOR**: something is added that existing code can ignore, or something becomes deprecated.
- **PATCH**: a fix that makes the code do what the types and comments already say.

Two versions of a protocol work together when `isVersionCompatible` says so. Changes to experimental parts can come in any release.

## Deprecation Process

1. **Announce.** Mark the export `@deprecated` in its comment and name the replacement. Set `stability: "deprecated"` and the
   `deprecation` details in the registry. This is a minor release.
2. **Wait.** Keep it working for at least one minor release.
3. **Remove.** Take it out in the next major release, and set its level to retired.
4. **Write it down.** The changelog says what was removed, why, and what to use.
