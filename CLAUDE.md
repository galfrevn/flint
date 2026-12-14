# flint

A private Claude Code plugin and marketplace: skills, subagents, rules, a guard hook and the `flint` command (TypeScript on Bun). `README.md` maps the parts.

The conventions are the `conventions` skill; the mechanical ones are checked by `bun run lint`, prek and CI. This file holds what no check can see.

## Where things go

- `source/` is the command. `main.ts` parses arguments and prints; every rule lives in the module it names (`swarm`, `guard`, `validate`, `versions`, `scaffold`, `install`). A runner in `source/runners/` only builds a command line and reads a log.
- `skills/checks/assets/` is both the template `flint init` copies and this repository's own lint plugin and naming script. Change it once.
- `skills/toolchain/references/tools.md` is generated: edit `assets/tools.json` and run `flint versions --write`.
- Defaults belong in `configuration/defaults.json`, never in code. A new field is added to `configuration/schema.json` in the same change.

## Skills

- Frontmatter keeps to the spec keys. A skill must work when copied to another agent: relative paths, and every deterministic step behind a `flint` subcommand.
- Numbers carry a source. Data that goes stale lives in a file a command refreshes, never in prose.
- A change to a skill's behavior bumps `version` in `.claude-plugin/plugin.json`.

## Safety

- Tests never run a real agent, never touch the owner's home folder and never reach the network: temporary folders and doubles. `flint versions` is the only command that calls registries.
- `flint install` creates symlinks only and never replaces a file it did not create.
- Budget checks happen before every run; never bypass them.

## Done

1. `bun run format` leaves no diff; `bun run lint` and `bun run test` pass.
2. `claude plugin validate .` passes.
3. The README and the skill a change touches are updated in the same change.
