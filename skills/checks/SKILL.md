---
name: checks
description: Moves every mechanical rule out of prose and into lint, git hooks and CI, with a ready setup of oxlint and its flint plugin, oxfmt, prek, committed, typos, zizmor, mise and Rust workspace lints. Use when starting a repository, adding a rule, finding a rule repeated in CLAUDE.md or review comments, or when an agent keeps breaking the same convention.
allowed-tools: Bash(flint init*)
---

# Checks

A rule in CLAUDE.md is read, and sometimes followed. A rule in a checker runs every time. Move each rule as far left as it goes: editor hook, then pre-commit, then CI. CLAUDE.md keeps only what no check can see.

## Set up a repository

```
flint init [--directory D] [--force]
```

It copies `assets/` into the repository, keeps any file that exists unless `--force`, adds the `lint`, `format` and `test` scripts that are missing from `package.json`, and adds the Rust setup when it finds a `Cargo.toml`. Then run what it prints:

```
mise install && bun add -d oxlint oxfmt knip typescript @types/bun && prek install
```

Edit `allowed_scopes` in `committed.toml` for the repository's scopes.

## Where each rule lives

| Rule | Checker | Config |
| --- | --- | --- |
| No comments, no abbreviated names | oxlint, `flint` JS plugin | `scripts/lint.ts`, `.oxlintrc.json` |
| No TODO/FIXME/HACK/XXX | oxlint `no-warning-comments` | `.oxlintrc.json` |
| No one-letter names | oxlint `id-length` | `.oxlintrc.json` |
| No `any` across layers | oxlint `no-explicit-any` | `.oxlintrc.json` |
| One lowercase word per file and folder | `scripts/naming.ts` in prek | `prek.toml` |
| Formatting | oxfmt, rustfmt | `.oxfmtrc.json` |
| Unused files, exports, dependencies | knip, cargo-shear | `knip.json` |
| Conventional, imperative, 72 and 100 columns | committed | `committed.toml` |
| Lowercase English message, no tool credit | prek `deny-pattern` | `prek.toml` |
| No `Co-authored-by` | prek `check-commit-trailers` | `prek.toml` |
| Spelling | typos | `typos.toml` |
| Workflow security | zizmor | CI |
| unused, dead_code, dbg!, todo!, unimplemented! | rustc and clippy workspace lints | `Cargo.toml` |
| Dependency licenses and advisories | cargo-deny | `deny.toml`, created by `cargo deny init` |
| Tool versions | mise | `mise.toml` |
| npm, rebase, force-push, `--no-verify` | flint guard hook (Claude Code) | flint configuration |

## Add a rule

1. Look for a native rule first: `bunx oxlint --rules` lists 889 rules, and prek ships builtins such as `deny-pattern`, `require-filename-pattern` and `check-commit-trailers`.
2. Otherwise add a rule to `scripts/lint.ts`. It is an ESLint-shaped JS plugin, so a rule is `create(context)` that returns AST visitors and calls `context.report`. Test it by linting a sample file.
3. A rule over files, not code: add a local hook to `prek.toml` with `language = "system"`.
4. Delete the sentence from CLAUDE.md in the same change.

## Gotchas

- oxfmt is pre-1.0 (0.83). Pin it, and expect formatting changes between minor versions.
- `committed --commit-file` skips the merge-commit check. CI runs `committed base..head` on the pull request head, not on `HEAD`, because a pull request checkout is a synthetic merge commit.
- Clippy reads `[workspace.lints]` only in crates with `[lints] workspace = true`.
- The guard hook acts only inside Claude Code. prek and CI are what stop everyone else.
