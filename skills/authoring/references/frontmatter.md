# Frontmatter

## Skills

| Key | Spec | Claude Code | Codex | opencode | Cursor |
| --- | --- | --- | --- | --- | --- |
| `name`, `description` | required | yes | yes | yes (id comes from the path) | yes |
| `license`, `compatibility`, `metadata` | optional | yes | yes | yes | `metadata` |
| `allowed-tools` | experimental | yes | no | no | no |
| `disable-model-invocation` | no | yes | in `agents/openai.yaml` | yes | yes |
| `when_to_use`, `argument-hint`, `arguments`, `user-invocable` | no | yes | no | no | no |
| `model`, `effort`, `context: fork`, `agent`, `hooks`, `paths`, `shell` | no | yes | no | no | `paths` |

Claude Code substitutes `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}` and, in plugins, `${CLAUDE_PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_DATA}` in the body and in `allowed-tools`. They are not exported to the shell. `CLAUDE_PLUGIN_ROOT` changes on every update: keep state in `CLAUDE_PLUGIN_DATA` or `~/.local/state`.

## Claude Code subagents

| Key | Note |
| --- | --- |
| `name`, `description` | required; the description says when to delegate |
| `tools`, `disallowedTools` | allow or deny lists |
| `model` | `opus`, `sonnet`, `haiku`, `fable`, a full Claude id, or `inherit` |
| `effort` | `low` to `max` |
| `isolation: worktree` | a fresh git worktree per run |
| `skills` | preloads full skill content |
| `memory`, `maxTurns`, `background`, `color` | optional |

Plugin subagents ignore `permissionMode`, `mcpServers`, `hooks` and `initialPrompt`.

## Other agents

- opencode: `~/.config/opencode/agents/*.md` with `mode: subagent` and `model: provider/model#variant`, so each agent can use another vendor.
- Codex: `.codex/agents/*.toml` with `model` and `model_reasoning_effort`; the provider is inherited. Profiles are `~/.codex/<name>.config.toml`, loaded with `--profile`.

Sources: code.claude.com/docs/en/skills, code.claude.com/docs/en/sub-agents, agentskills.io/specification, developers.openai.com/codex/skills, opencode.ai/docs/agents (read 2026-12-14).
