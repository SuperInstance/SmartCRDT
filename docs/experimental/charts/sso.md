# sso

<!-- Written by scripts/experimental/chart.mjs. Change notes/sso.md instead. -->

Single sign-on: SAML 2.0, OAuth 2.0/OpenID Connect, JWT, provisioning and roles.

## Rocks

- **SAML accepted every response** until 23 December 2026: `verifySignature` returned `true`, so anybody could sign in as anybody. It now refuses every response, which makes SAML unusable and safe. If a version from before that date is deployed, take it down.
- SAML is read with regular expressions. Even with a signature check, that invites wrapping attacks; use a real XML parser.
- The JWT check encodes the header and payload again instead of verifying the bytes that arrived, so valid tokens can be refused.

## Why tests fail

- Not traced: a user with the administrator role is refused, since the permissions of the role are not found.

## To resume

- Use `jose` for tokens and `@node-saml/node-saml` for SAML. Keep the provisioning and role code from here.

## Measured

On 2026-12-24 at `0a70394-dirty` with Node v22.24.0. [All of it](../results/sso.json).

| | |
|---|---|
| Where | [`packages/sso`](../../../packages/sso) |
| Size | 3,842 lines in 9 files, and 1 test file |
| Tests | 11 passed, 3 failed |
| Type errors | 46 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 3 failing tests said

| Times | Message | For example |
|---:|---|---|
| 2 | `AssertionError: expected false to be true // Object.is equality` | SSOService > RBAC > should check user permissions<br>`packages/sso/src/SSOService.test.ts:275:29` |
| 1 | `Error: Promise returned by 'expect(actual).resolves.toHaveProperty(expected)' was not awaited. This assertion is asynchr` | SSOService > OAuth Provider > should generate OAuth authorization request<br>`packages/sso/src/SSOService.test.ts:190:26` |
