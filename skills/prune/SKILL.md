---
name: prune
description: Audits agent-facing prose (CLAUDE.md, AGENTS.md, rules, skills, specs), replaces every enforceable rule with code, types, lints or tests, and keeps the remaining text only if an ablation shows it helps. Use for /prune, or when instruction files grow.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Prune

Scope is the repository root, or the files the owner names.

## 1. Inventory and classify

List every agent-facing text file in scope with its byte size. Classify each claim, not each file: restates code or types, mechanically enforceable, or judgment call.

## 2. Enforce first, delete dead prose

1. Delete claims that restate code, types, scripts, or rules a linter or compiler already enforces.
2. Turn each enforceable claim into a type, a lint whose message names the replacement, a prek hook or a test (the `checks` skill). Verify the check fails on a real violation, then delete the prose. Never keep both.
3. Never delete an operational, security or privacy rule because of a check you did not build and run.
4. Shrink always-on files (CLAUDE.md, `~/.claude/rules`) to what checks cannot catch. Task-specific judgment moves to an on-demand skill.

If nothing or only short guardrails survive, stop and report.

## 3. Ablate what survives

1. Pick 1 or 2 real tasks with an objective rubric and automated probes.
2. Pre-register the prune rule, for example: drop the longer text unless its median beats the shorter by 2 points with no probe regressions.
3. Run 3 fresh sessions per condition on clean commits that differ only in the text: A, full instructions; B, domain-only; C, minimal root file, no skills.
4. Read each transcript for files actually opened and for leaks between conditions.
5. Grade blinded diffs with the probes and with a judge from another vendor: the first entry of the `judge` panel in `flint configuration` whose vendor differs from yours, run with `flint run <role> <brief>`.

## 4. Report and prune

Scorecard per condition with medians, spread, probe pass rates and bytes before and after. Delete every file that fails the pre-registered rule. Turn every recurring failure into a check, not more prose.
