# Security patches

These patches are applied by the root `package.json` resolutions and verified by
`yarn test:security` in CI. Keep them until an upstream fix passes the same tests.
Do not suppress the advisories: version-based scanners still report the original
package versions even when Yarn installs patched code.

- **braces 3.0.3 — GHSA-vfj7-8cjw-p6xm:** bound parsed brace and parenthesis nesting
  to 128 levels before recursive AST processing. Deeper input raises `SyntaxError`;
  callers accepting untrusted patterns must handle invalid input. Ordinary expansion,
  escaping, and nesting remain supported. This guards string parsing, not arbitrary
  caller-constructed AST objects.
- **http-cache-semantics 4.3.0 — GHSA-ch52-4w7c-c8xp:** require revalidation when
  `maxAge()` is zero, before considering a request's `max-stale`. This prevents
  private, no-store, no-cache, authenticated, and cookie-bearing responses from
  bypassing security-imposed freshness limits. Public responses with positive
  freshness lifetimes retain normal cache behavior. Version 4.3.0 still reuses a
  private response with `max-stale` without this patch.

The documentation site uses Rspress 2 and no longer depends on either package.

## Build patch

`react-native-nitro-modules` `1.0.0-nightly.145.g8bde43445887`: add the C++ flags that React Native 0.89 needs on
Android. It applies only to this repository. Remove it when a Nitro release sets the flags.

## Compatibility patches

- **@react-native-harness/config 1.6.0 — zod 4:** Harness requires zod 3, and every
  zod 3 release is affected by GHSA-mrhx-c7xc-m3w5. A `resolutions` entry installs
  zod 4 for the `^3.25.67` range that Harness asks for. The patch replaces the two zod 3
  APIs that zod 4 removed: `z.function().args()` and `ZodError.errors`.
  Remove the patch and the `zod@npm:^3.25.67` resolution when Harness supports zod 4.
