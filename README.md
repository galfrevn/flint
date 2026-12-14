# flint

My agent toolkit: one orchestrator, cheap workers from any vendor, and a reviewer that never wrote the code. Packaged as a Claude Code plugin and marketplace, with skills that also install into Codex, Gemini CLI and opencode.

| Part | What it holds |
| --- | --- |
| `skills/` | Model-invoked: `conventions`, `checks`, `delegation`, `swarm`, `toolchain`, `writing`, `authoring`. Invoked with `/name`, adapted from pstack (MIT): `reframe`, `sharpen`, `unslop`, `correct`, `prune`, `radius`, `interrogate`, `arena`, `tdd`, `why`, `reflect` |
| `agents/` | Claude Code subagents: `scout`, `builder`, `critic`, `outsider` |
| `rules/` | `flint.md`, the always-loaded working rules |
| `bin/flint` | The command: multi-vendor runs, swarm, scaffolding, validation, versions |
| `hooks/` | A guard on Bash: no rebase, force-push, `--no-verify`, or npm in a bun repository |
| `configuration/` | Default roles, models, prices, budget and guard, with its JSON schema |

## Install

Claude Code:

```
claude plugin marketplace add galfrevn/flint
claude plugin install flint@flint
```

From a local clone instead: `claude plugin marketplace add /path/to/flint`.

Rules, skills for other agents and the command on PATH:

```
bin/flint install --dry-run
bin/flint install
```

This links `rules/*.md` into `~/.claude/rules`, every skill into `~/.agents/skills` and `bin/flint` into `~/.local/bin`. It never replaces a file it did not create.

## Configure

`flint configuration` prints the merged result and the files it came from. Layers, later wins, field by field:

1. `configuration/defaults.json` in this repository
2. `~/.config/flint/configuration.json`
3. `flint.json` at the root of the current repository

Example: a stronger default worker, and a new read-only role on codex. Model names are the ones each CLI lists (`opencode models`, codex's model picker). The defaults use opencode Go (`opencode-go/…`) and Claude Max (`claude`).

```json
{
  "roles": {
    "worker": { "model": "opencode-go/minimax-m4" },
    "terra": { "runner": "codex", "model": "gpt-5.6-terra", "access": "read" }
  },
  "prices": { "gpt-5.6-terra": { "input": 1, "output": 5 } }
}
```

## Develop

```
bun install
bun run lint      tsc, oxlint with the flint plugin, oxfmt, knip, naming, flint validate
bun run test
mise install && prek install
```

`CLAUDE.md` holds the rules for changing this repository.

## License

MIT. The skills adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan keep their own MIT license in their folders.
