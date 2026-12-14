# Structure

Two working layouts. Pick the one whose shape matches; adapt names, keep the rules.

## Desktop app with a Rust core and a web UI (basalt)

```
/
├─ app/            Tauri app and the composition root
├─ ui/             React + TypeScript + Vite; renders state, sends intents
├─ crates/
│  ├─ model/       stable types; depends on nothing
│  ├─ contract/    the only module that knows the external format
│  └─ engine/      side effects behind the model
├─ fixtures/       recorded responses for tests; real ones git-ignored
├─ documentation/  README.md, changelog.md, decisions/
├─ scripts/        naming.ts, lint.ts
├─ AGENTS.md       symlink to CLAUDE.md
└─ Cargo.toml  package.json  rust-toolchain.toml  mise.toml  prek.toml
```

## Native app with a layered Rust core (blossom)

```
crates/
├─ domain/          rules and types; no dependencies
├─ application/     state, reducer, use cases, ports
├─ infrastructure/  adapters to the outside world
├─ protocol/        wire contracts
└─ bridge/          the FFI facade and the core's composition root
apps/macos/         renders state; one composition root
adapters/           separate processes, JSON-RPC 2.0 over stdio
```

## Rules both share

- `app/` instead of `src-tauri/`: a two-word name becomes a folder.
- A file name a tool requires (`tauri.conf.json`, `vite.config.ts`) is listed as an exception in `scripts/naming.ts`.
- `AGENTS.md` is a symlink to `CLAUDE.md`, so every agent reads one file.
- CLAUDE.md holds only what no check can see. Mechanical rules live in lint, hooks and CI.
- A published plugin or adapter version is never rebuilt; a change needs a new version.
