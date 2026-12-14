# Curated tools

Versions checked on 2026-12-14. Generated from `assets/tools.json` by `flint versions --write`; never edit by hand.
Numbers are each project's own benchmark claims; the source column links them.

## Contents

- JavaScript and TypeScript (11)
- Python (3)
- Rust workflow (8)
- Repository and CI hygiene (11)
- Command line (14)
- Agents (3)

## JavaScript and TypeScript

| Tool | Version | Default for | Purpose | Replaces | Evidence |
| --- | --- | --- | --- | --- | --- |
| [oxlint](https://github.com/oxc-project/oxc) | 1.98.0 | lint | JS/TS linter | ESLint | [50-100x faster than ESLint](https://github.com/oxc-project/bench-linter) |
| [oxfmt](https://github.com/oxc-project/oxc) | 0.83.0 | format | Prettier-compatible formatter, sorts imports and Tailwind classes | Prettier | [73-87x faster than Prettier on large repos; pre-1.0](https://github.com/oxc-project/bench-formatter) |
| [tsgolint](https://github.com/oxc-project/tsgolint) (go) | 7.0.2009 |  | Type-aware rules for oxlint --type-aware | typescript-eslint | [10-20x faster; 61 of 63 rules](https://github.com/oxc-project/tsgolint) |
| [typescript](https://github.com/microsoft/TypeScript) (go) | 7.0.2 | typecheck | Native type checker (tsgo) | tsc 5.x | [stable; tsrs (Rust port) is still a release candidate](https://www.npmjs.com/package/typescript) |
| [bun](https://github.com/oven-sh/bun) | 1.4.5 | runtime | Runtime, package manager, test runner | Node, npm, Jest | [core rewritten in Rust](https://github.com/oven-sh/bun) |
| [biome](https://github.com/biomejs/biome) | 2.6.11 |  | Linter and formatter for JS, CSS, JSON, HTML, Markdown, YAML | ESLint + Prettier | [about 25x faster than Prettier](https://github.com/biomejs/benchmark) |
| [rolldown](https://github.com/rolldown/rolldown) | 1.5.0 | bundle | Bundler behind Vite 8 | Rollup, esbuild | [10-30x faster than Rollup](https://rolldown.rs/guide/introduction) |
| [vite](https://github.com/vitejs/vite) (typescript) | 8.4.3 |  | Dev server and build on Rolldown | webpack |  |
| [tsdown](https://github.com/rolldown/tsdown) (typescript) | 0.23.10 |  | Library bundler with .d.ts | tsup |  |
| [lightningcss](https://github.com/parcel-bundler/lightningcss) | 1.33.0 |  | CSS parser, transformer, minifier | cssnano, PostCSS, autoprefixer | [4.16 ms vs 544.8 ms (cssnano) on bootstrap-4.css](https://github.com/parcel-bundler/lightningcss) |
| [knip](https://github.com/webpro-nl/knip) (typescript) | 6.56.0 |  | Unused files, exports and dependencies |  |  |

## Python

| Tool | Version | Default for | Purpose | Replaces | Evidence |
| --- | --- | --- | --- | --- | --- |
| [ruff](https://github.com/astral-sh/ruff) | 0.17.7 | lint python | Linter and formatter | Flake8, Black, isort | [10-100x faster than Flake8 and Black](https://github.com/astral-sh/ruff) |
| [uv](https://github.com/astral-sh/uv) | 0.13.15 | packages python | Packages, projects, Python versions | pip, poetry, pyenv | [10-100x faster than pip](https://github.com/astral-sh/uv/blob/main/BENCHMARKS.md) |
| [ty](https://github.com/astral-sh/ty) | 1.4.0 | typecheck python | Type checker and LSP | mypy, Pyright | [10-100x faster than mypy and Pyright](https://github.com/astral-sh/ty) |

## Rust workflow

| Tool | Version | Default for | Purpose | Replaces | Evidence |
| --- | --- | --- | --- | --- | --- |
| [rust](https://github.com/rust-lang/rust) | 1.100.1 | toolchain | Toolchain |  |  |
| [cargo-nextest](https://github.com/nextest-rs/nextest) | 0.9.152 | test | Test runner | cargo test | [up to 3.38x faster than cargo test](https://nexte.st/docs/benchmarks) |
| [cargo-shear](https://github.com/Boshen/cargo-shear) | 1.14.1 | unused dependencies | Unused and misplaced dependencies, with --fix | cargo-machete, cargo-udeps |  |
| [cargo-deny](https://github.com/EmbarkStudios/cargo-deny) | 0.22.3 | dependency policy | License, advisory, ban and source policy | cargo-audit |  |
| [cargo-binstall](https://github.com/cargo-bins/cargo-binstall) | 1.30.0 |  | Installs prebuilt binaries | cargo install |  |
| [bacon](https://github.com/Canop/bacon) | 3.27.0 |  | Background check and test watcher | cargo-watch |  |
| [cargo-semver-checks](https://github.com/obi1kenobi/cargo-semver-checks) | 0.52.0 |  | API semver break detection | manual review |  |
| [release-plz](https://github.com/release-plz/release-plz) | 0.5.0 |  | Release PRs and crate publishing | manual releases |  |

## Repository and CI hygiene

| Tool | Version | Default for | Purpose | Replaces | Evidence |
| --- | --- | --- | --- | --- | --- |
| [prek](https://github.com/j178/prek) | 0.6.1 | hooks | Git hook manager, reads prek.toml or pre-commit YAML | pre-commit, lefthook, husky | [3.4x less overhead with one no-op hook, 24x tuned](https://prek.j178.dev/benchmark) |
| [committed](https://github.com/crate-ci/committed) | 1.1.12 | commit lint | Commit message linter | commitlint | [single binary, no node_modules](https://github.com/crate-ci/committed) |
| [typos](https://github.com/crate-ci/typos) | 1.53.0 | spelling | Spell checker for code | codespell, cspell | [low false positives on identifiers](https://github.com/crate-ci/typos) |
| [zizmor](https://github.com/zizmorcore/zizmor) | 1.33.1 | actions lint | Security linter for GitHub Actions | manual review | [only Rust linter for Actions](https://github.com/zizmorcore/zizmor) |
| [rumdl](https://github.com/rvben/rumdl) | 0.4.2 | markdown | Markdown linter and formatter | markdownlint | [10.2-12.5x faster than markdownlint](https://rumdl.dev/benchmarks) |
| [tombi](https://github.com/tombi-toml/tombi) | 1.12.0 | toml | TOML formatter, linter, LSP | taplo (no release since May 2025) |  |
| [ast-grep](https://github.com/ast-grep/ast-grep) | 0.51.4 | structural lint | Structural search, lint and rewrite | grep and sed codemods |  |
| [lychee](https://github.com/lycheeverse/lychee) | 0.24.2 |  | Link checker | markdown-link-check |  |
| [mise](https://github.com/jdx/mise) | 2026.12.8 | toolchain manager | Pins tool versions, env vars and tasks | asdf, nvm, pyenv, Volta |  |
| [just](https://github.com/casey/just) | 1.59.0 |  | Command runner | make |  |
| [git-cliff](https://github.com/orhun/git-cliff) | 2.14.2 |  | Changelog from conventional commits | conventional-changelog |  |

## Command line

| Tool | Version | Default for | Purpose | Replaces | Evidence |
| --- | --- | --- | --- | --- | --- |
| [ripgrep](https://github.com/BurntSushi/ripgrep) | 16.0.0 |  | Search | grep, ag | [3.34x faster than git grep -P on the Linux kernel](https://github.com/BurntSushi/ripgrep) |
| [fd](https://github.com/sharkdp/fd) | 10.5.2 |  | Find files | find | [23x faster than find -iregex](https://github.com/sharkdp/fd) |
| [sd](https://github.com/chmln/sd) | 1.1.0 |  | Find and replace | sed | [2.35x and 11.93x faster than sed](https://github.com/chmln/sd) |
| [bat](https://github.com/sharkdp/bat) | 0.27.0 |  | Pager with syntax highlighting | cat |  |
| [eza](https://github.com/eza-community/eza) | 0.23.5 |  | Listing | ls |  |
| [zoxide](https://github.com/ajeetdsouza/zoxide) | 0.11.0 |  | Smarter cd | cd, autojump |  |
| [delta](https://github.com/dandavison/delta) | 0.23.0 |  | Git pager | diff |  |
| [difftastic](https://github.com/Wilfred/difftastic) | 0.72.0 |  | Syntax-aware diff | diff |  |
| [hyperfine](https://github.com/sharkdp/hyperfine) | 2.0.0 |  | Benchmarking | time |  |
| [tokei](https://github.com/XAMPPRocky/tokei) | 15.0.0 |  | Line counts | cloc |  |
| [watchexec](https://github.com/watchexec/watchexec) | 2.9.1 |  | Run on file change | entr, nodemon |  |
| [jj](https://github.com/jj-vcs/jj) | 0.48.0 |  | Version control on git repositories | git CLI |  |
| [dust](https://github.com/bootandy/dust) | 1.2.8 |  | Disk usage | du |  |
| [xh](https://github.com/ducaale/xh) | 0.26.3 |  | HTTP client | HTTPie, curl |  |

## Agents

| Tool | Version | Default for | Purpose | Replaces | Evidence |
| --- | --- | --- | --- | --- | --- |
| [codex](https://github.com/openai/codex) | 0.177.4 |  | OpenAI coding agent |  |  |
| [goose](https://github.com/aaif-goose/goose) | 1.63.0 |  | Open source agent |  |  |
| [opencode](https://github.com/sst/opencode) (typescript) | 2.5.1 |  | Multi-provider coding agent |  |  |
