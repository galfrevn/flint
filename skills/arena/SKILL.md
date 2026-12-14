---
name: arena
description: Runs several candidates from different models and vendors at the same task, picks a base with a judge from another vendor, and grafts the strongest parts of the others into it. Use for /arena, "arena this", or when one attempt at a non-trivial artifact would lock in the wrong shape.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Arena

Track one entry per phase: Frame, Fan out, Cross-judge, Pick, Graft, Verify.

## Frame

Every candidate gets the same prompt, so the prompt is the contract.

1. State the artifact each candidate produces.
2. Derive a rubric of 3 to 6 gradeable criteria for this task. Only the picker sees it.
3. Read the `arena` panel with `flint configuration`. `claude:<model>` is a Claude Code subagent; any other seat is a flint role. Keep at least two seats; say which ones dropped and why.
4. Give each candidate its own place: a worktree (`isolation: worktree` for subagents, `flint worker arena-<n> <brief> --role <role>` for flint roles).

## Fan out

Launch every seat in one message, in the background. Each gets the task, pointers to the shared material, its output place, and an instruction to end with a short rationale naming the alternatives it rejected. A seat that produces nothing drops out; note it.

## Cross-judge

When all candidates finish, run one read-only judge from the `judge` panel whose vendor differs from yours (`flint run <role> <brief>`). It scores each candidate, by label, on each rubric criterion and recommends a base.

## Pick a base

Read every candidate end to end. Score each criterion by criterion and compare with the judge. Agreement confirms the pick; disagreement means bias or an ambiguous rubric, so read both rationales. Pick the base a maintainer can extend most easily; when tied, the smaller interface.

## Graft

Walk each losing candidate for what is worth porting, usually one or two things each. Fold each in by hand so the result keeps one mental model. If candidates converge, ship the shared shape. If they diverge wildly, the frame was under-specified: reframe and rerun instead of averaging.

## Verify

Verify the result like any other change. A problem found now means the frame was wrong (rerun) or a graft was missed (go back).

## Output

The artifact, plus a note naming the base and why, the judge's verdict, each graft and its source, what was rejected and why, dropouts, the verification result, and `flint ledger` spend.
