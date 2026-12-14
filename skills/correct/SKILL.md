---
name: correct
description: Finds the mistakes agents keep repeating in a repository and makes each one impossible, trying architecture, then types, then a lint or hook whose error names the fix, then a test, and prose last. Each check is proven to fail on a real past mistake. Use for /correct, and each time the owner corrects the same thing twice.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Correct

The owner keeps correcting agents in this repository for the same mistakes. Change the repository so the next agent cannot make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example and takes the shortest path that compiles. A change that looks right from one file must be right for the whole repository.

## Find the mistake classes

Read recent commits, reverts, review comments, CLAUDE.md and AGENTS.md, and any workaround the code shows. Group the mistakes into classes. A class counts once it happened twice.

## Fix each class at the highest level that works

1. **Architecture.** One owner per piece of state, one supported way per task. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways an agent would copy.
2. **Types**, so the bad state cannot be written.
3. **A check whose error names the fix.** An oxlint rule in `scripts/lint.ts`, a native oxlint rule, a prek hook in `prek.toml`, or a CI step (the `checks` skill). If the pattern is already common, fail only when a change adds more.
4. **A test of the behavior.** Fix or delete any test that passes when its behavior breaks, or fails when only internals change.
5. **Prose last**, only for judgment calls. Nothing fails when an agent skips it.

## Fix and prove

Fix the most frequent classes now, one commit each. Prove each new check fails on a real past mistake. The same command runs locally and in CI. An exception sits on the offending line with a reason and the owner's approval.

## Keep the rule table

CLAUDE.md keeps a table pairing each rule with what enforces it. When the owner corrects you, fix the mistake and add the rule. A rule already there with nothing enforcing it is a repeat: enforce it in the same change. Drop a rule once its mistake cannot happen.

**Reply:** each class with its evidence, the level picked, and why a higher level did not work.
