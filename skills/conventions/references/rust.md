# Rust

- Edition 2024, workspace resolver 3, toolchain pinned in `rust-toolchain.toml` with `rustfmt` and `clippy`.
- Shared metadata and every dependency version live in `[workspace.package]` and `[workspace.dependencies]`; crates use `.workspace = true`. Crate names are `<project>-<folder>` with `publish = false`.
- Lints live in `[workspace.lints]` and every crate opts in with `[lints] workspace = true`: `unused` and `dead_code` deny, clippy `all` deny, `dbg_macro`, `todo` and `unimplemented` deny. The template is `skills/checks/assets/rust/workspace.toml`.
- Library errors use `thiserror`.
- `cargo clippy --all-targets -- -D warnings`, `cargo shear` and `cargo deny check` pass.
- Tests run with `cargo nextest run`.
- `[profile.dev.package."*"] opt-level = 2` keeps dependencies fast in development.
- Four-space indentation, set in `.editorconfig`.
