# Security Policy

## Supported versions

The latest published release of the newest major receives fixes. Please upgrade
to the most recent version before reporting.

| Version | Supported |
|---------|-----------|
| 2.x     | ✅        |
| 1.x     | ✅ until 2.0 is on npm |
| < 1.0   | ❌        |

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report privately to **pablo@culturainteractiva.com** with:

- a description of the issue and its impact,
- steps to reproduce or a proof of concept, and
- the affected version.

We aim to acknowledge reports within a few business days and will keep you
updated on the fix and disclosure timeline. Thanks for helping keep the project
and its users safe.

## Supply chain

- Releases are published from GitHub Actions with npm **trusted publishing**
  (OIDC, no stored token) and carry **provenance** attestations: check them
  with `npm audit signatures`.
- Every third-party GitHub Action is pinned to a full commit SHA, and each
  workflow's token has only the permissions it needs.
- The package has no runtime dependencies; dev dependencies are checked with
  `npm audit` and, on pull requests, the dependency-review action.

## Scope notes

This is a build-time code generator plus a set of dependency-free SVG React
components. It performs no network access or data collection at runtime; the
only network step is the optional `npm run data:fetch`, which downloads official
public boundary data from the IGN.
