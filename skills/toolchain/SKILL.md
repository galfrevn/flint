---
name: toolchain
description: Curated list of developer tools written in Rust (or with a native core), with the default pick per job, latest verified versions and each project's benchmark numbers, plus how to pin them with mise and keep them current. Use when choosing a linter, formatter, hook manager, test runner, bundler or CLI tool, when pinning versions, or when a tool might be outdated.
allowed-tools: Bash(flint versions*)
---

# Toolchain

Prefer a Rust (or native) tool over a JavaScript or Python one for the same job: one static binary, no runtime, and 10x to 100x faster on the projects' own benchmarks. Always pin the latest stable version.

## Default stack

| Job | Pick | Why |
| --- | --- | --- |
| Lint JS/TS | oxlint | 50-100x faster than ESLint; JS plugins for custom rules |
| Format JS/TS | oxfmt | 73-87x faster than Prettier on large repos; pre-1.0, so pin it |
| Type check TS | typescript 7 | Native compiler; the Rust port (tsrs) is still a release candidate |
| Runtime, packages, tests | bun | One tool; never npm, npx, pnpm or yarn |
| Bundle | rolldown via vite 8 | 10-30x faster than Rollup |
| Git hooks | prek | `prek.toml`, builtin hooks, 3.4x to 24x less overhead than pre-commit |
| Commit messages | committed | Single binary instead of commitlint and its node_modules |
| Spelling | typos | Low false positives on identifiers |
| GitHub Actions | zizmor | Security lint; the only Rust option |
| Markdown | rumdl | 10-12x faster than markdownlint |
| TOML | tombi | taplo has had no release since May 2025 |
| Rust tests | cargo-nextest | Up to 3.38x faster than `cargo test` |
| Rust unused dependencies | cargo-shear | Has `--fix`; supersedes cargo-machete |
| Rust dependency policy | cargo-deny | Licenses, advisories, bans, sources |
| Python | ruff, uv, ty | 10-100x faster than Flake8, pip and mypy |
| Tool versions | mise | One `mise.toml` pins every binary for local and CI |

Full list, with versions, sources and the numbers above: [references/tools.md](references/tools.md).

## Keep it current

```
flint versions            outdated tools in the catalog and in this repository's mise.toml
flint versions --write    update assets/tools.json and regenerate references/tools.md
flint versions --check    exit 1 when the catalog is outdated (weekly CI)
```

The catalog is `assets/tools.json`. Add a tool there, never in the reference, which is generated. A tool released through a package registry instead of GitHub releases takes `"registry": { "kind": "npm" | "crates", "package": "..." }`.

## Install

- In a repository: pin the tool in `mise.toml`, then `mise install`. CI installs the same versions with `jdx/mise-action`.
- On the machine: `mise use -g <tool>@<version>`.
- A Rust tool not in mise's registry: `"github:<owner>/<repo>" = "<version>"` in `mise.toml`.

## Gotchas

- Benchmark numbers are each project's own claims, not independent measurements.
- `releases/latest` can point at an unrelated package in a monorepo (rustsec, oxc). Those tools read the npm or crates registry instead.
- GitHub and a registry can disagree (knip, sd, yazi). The catalog follows the channel the tool is installed from.
