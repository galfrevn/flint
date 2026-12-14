---
name: authoring
description: How to write and ship skills, subagents and rules for this toolkit and any agent, covering spec limits, description writing, progressive disclosure, bundled scripts and binaries, configuration, cross-agent portability, validation and evals. Use when creating or editing a SKILL.md, an agent definition or a rule, or when a skill does not trigger or misbehaves.
allowed-tools: Bash(flint validate*)
---

# Authoring

## Limits that matter

| Item | Limit | Source |
| --- | --- | --- |
| `name` | 1-64 chars, `[a-z0-9-]`, equals the folder, no "anthropic" or "claude" | agentskills.io spec |
| `description` | 1-1024 chars, no XML tags | spec |
| Listing shown to the model | description truncated at 1,536 chars; all skills share 1% of the context | Claude Code docs |
| Cost while idle | about 100 tokens per skill | Anthropic overview |
| SKILL.md body | under 500 lines, under 5k tokens | best practices |
| After compaction | 5k tokens per skill, 25k shared | Claude Code docs |
| Reference over 100 lines | starts with `## Contents` | best practices |
| Rule in `rules/` | under 60 lines: it loads in every session | this toolkit |

`flint validate` checks every row it can. Field details per agent: [references/frontmatter.md](references/frontmatter.md).

## Write the description first

- Third person: what it does, then "Use when ..." with the words the owner actually types, Spanish triggers included.
- Key use case first: hosts truncate.
- Models undertrigger skills, so be explicit about when it applies.
- No dash as punctuation in a description; `flint validate` rejects it.

## Body

- Defaults, not menus: one recommended path, alternatives only when they matter.
- Match freedom to fragility: exact commands for fragile steps, goals for open ones.
- Deterministic work goes in a script or `flint` subcommand: only its output costs tokens, and it can be tested.
- A Gotchas section holds what already cost time.
- No dates or versions that rot in prose; data that changes lives in a file a command refreshes (see `toolchain`).
- References link one level deep from SKILL.md.

## Bundle

- `scripts/` and `assets/` sit next to SKILL.md; refer to them by relative path.
- Executables shared by several skills live in the plugin's `bin/`, which Claude Code adds to PATH. `flint install` links `bin/flint` into `~/.local/bin` for the other agents.
- A plugin cannot ship CLAUDE.md. Always-on rules live in `rules/` and are linked into `~/.claude/rules`.
- Configuration is layered JSON read by the command, not by the model: defaults in the repository, then `~/.config/flint/configuration.json`, then the project's `flint.json`. The skill tells the model to run `flint configuration`.

## Portability

- Frontmatter keeps to the 6 spec keys (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`) plus `disable-model-invocation`, which Claude Code, opencode and Cursor honor. A skill invoked only by `/name` sets it: it then costs no tokens in the listing. Other Claude-only keys (`context: fork`, `hooks`, `model`) break claude.ai uploads and other agents.
- Codex, Gemini CLI and opencode read `~/.agents/skills`; `flint install` links every skill there.
- Subagents in `agents/` are Claude Code only and run Claude models. Other vendors run through `flint` roles.

## Ship a change

1. `flint validate` and `bun run test` pass.
2. Try the skill in a fresh session; then in one with the skill turned off, to see it earn its place.
3. Bump `version` in `.claude-plugin/plugin.json`; installs update with `claude plugin update flint@flint`.

## Borrowed skills

A skill adapted from another project keeps that project's license file in its folder and names the source in `metadata.source`. `reframe`, `unslop`, `sharpen`, `correct`, `prune`, `radius`, `interrogate`, `arena`, `tdd`, `why` and `reflect` come from pstack (MIT).
