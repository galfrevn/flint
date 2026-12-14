---
name: swarm
description: Runs parallel workers on cheap models from any vendor (opencode, codex or claude CLIs) through the flint command, each in its own git worktree, with a spend ledger, a budget, model escalation and a cross-vendor review. Use for "swarm", "lanza workers", "paraleliza esto", or when many independent slices should be built cheaply in parallel.
allowed-tools: Bash(flint *)
---

# Swarm

This session orchestrates; workers on cheaper models write the code. Read the `delegation` skill first: slicing, briefs and verification are the same.

## Commands

```
flint configuration                         roles, models, budget and the files they came from
flint worker <slice> <brief> [--role R] [--base main]
flint review <slice> [brief] [--role R] [--base main]
flint run <role> <brief> [--directory D]    one role, no worktree
flint ledger                                spend in this repository
flint cleanup <slice>                       remove the worktree, and the branch once merged
```

- A worker runs in `../<repository>-swarm/<slice>` on branch `swarm/<slice>`. Running it again on the same slice continues there.
- Logs and the ledger live in `~/.local/state/flint/<repository>/`, never in the repository. Briefs go in the session scratchpad.
- Every command refuses to start once the ledger reaches `budget`. Tell the owner before spend passes 80% of it.
- Launch each worker with the Bash tool and `run_in_background: true`, all in one message. Do not poll.

## Roles

Defaults live in `configuration/defaults.json`; `~/.config/flint/configuration.json` and the repository's `flint.json` override them, field by field.

| Role | Runner | Model | Access |
| --- | --- | --- | --- |
| `worker` | opencode | opencode-go/deepseek-v4.1-flash | write |
| `senior` | opencode | opencode-go/minimax-m4 | write |
| `principal` | claude | opus, effort high | write |
| `reviewer` | opencode | opencode-go/gemini-4-argon | read |
| `auditor` | opencode | opencode-go/gpt-6-luna | read |
| `judge` | claude | opus, effort high | read |

A role is `{ "runner", "model", "access", "effort"? }`. Add one in the configuration and it exists. The defaults run on two subscriptions: opencode Go for the `opencode-go/` models and Claude Max for `claude`. Writers come from DeepSeek, MiniMax and Anthropic and the reviewer from Google, so no slice is reviewed by its own vendor, even after escalation. The ledger counts list prices: claude and opencode report a cost; codex reports tokens only, so add a codex model to `prices` to count it against the budget.

## Loop

1. **Plan waves** of 3 to 6 slices with disjoint files; foundations first.
2. **Brief** each slice with `skills/delegation/assets/brief.md`.
3. **Fan out** `flint worker` per slice.
4. **Triage.** `PASS`: review it. `ISSUES` or `BLOCKED`: send a short follow-up brief to the same slice. After two failed runs, rerun with `--role` set to the next role in `escalation`.
5. **Review** with `flint review`, from a vendor other than the one that wrote the code. On `FIX`, send the findings back as a brief. Skip it only for config and docs.
6. **Merge** `git merge --no-ff swarm/<slice>`; run the full checks on `main` after each merge.
7. **Clean up** and plan the next wave from `main`.

Report after each wave: slices, status, spend so far, next.
