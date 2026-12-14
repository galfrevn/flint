---
name: interrogate
description: Adversarial review in which models from several vendors try to break a change or design, and only findings proven by a run survive. Use for /interrogate, "adversarial review", "challenge this", "stress test this", "find blind spots" or "tear this apart".
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Interrogate

Adversaries try to break a change or a design. A finding survives only when a run proves it. Report findings; do not apply fixes.

## Frame

Scope is what the owner names; otherwise the branch diff from its merge base with `main`, through the working tree. Restate the intent from the owner's message, the commits and the pull request description. Ask when the intent is unclear.

## Fan out

Read the `interrogate` panel with `flint configuration`. Each seat gets the scope, the intent and the brief below, all launched in one message, in the background.

- `claude:<model>`: a Claude Code subagent on that model, with `isolation: worktree`.
- Any other seat is a flint role on another vendor. Commit the scope to a branch first, then run `flint review <slice> <brief-file> --role <role> --base main`.

> Break this change. Prove each finding with a run against the real code: a failing test, a reproduction script, or command output that shows the wrong behavior. For a design, run a prototype or probe the current tree. Keep reproductions in your own worktree. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run: style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Rerun each finding's command yourself. Keep it when the output shows the failure and the failure breaks the intent. Drop the rest. Merge findings with one root cause. Adversaries find different failures, so keep every verified finding, not one adversary's list.

## Output

- **Intent**: the restatement.
- **Findings**: per verified finding, the command, its output, how it breaks the intent, and which seats found it. "No verified findings" when none survive.
- **Dropped**: per seat, how many findings were dropped and why.
- **Cost**: `flint ledger` for the external seats.
