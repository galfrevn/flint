---
name: tdd
description: Fixes a bug by first writing a focused regression test that fails for the right reason, then the smallest fix that makes it pass. Use for /tdd, when the owner asks for a failing or regression test, or when the bug has an obvious cheap local test target.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# TDD bug fix

Make the broken behavior executable before changing production code: a focused regression test that fails before the fix and passes after it.

Do not force a test that needs broad harness setup, brittle mocks, slow end-to-end infrastructure, production-only state or large fixture churn. Use the closest useful check instead.

## Workflow

1. **Understand the bug**: intended behavior, current behavior, affected path, smallest reproduction.
2. **Choose the narrowest check**: the closest unit, component or integration test already used for that path.
3. **Write the failing test**: the smallest test that would have caught the bug. It encodes intended behavior, not the implementation.
4. **Run it before fixing.** It must fail for the intended reason. If it passes or fails for another reason, fix the test first.
5. **Fix** with the smallest production change that satisfies the behavior.
6. **Rerun** the test and the nearby suite.

## When a failing test is impractical

Use a targeted script, a reproduction command, browser automation or a focused integration check. No new test beats a bad test: one that mostly tests mocks, encodes implementation details, depends on timing, or would be deleted right after.

## Guardrails

- Never change a test to match a wrong implementation.
- Never weaken an assertion unless the expected behavior changed, and say why.
- A flaky bug gets a deterministic test where possible.

## Report

The failing-before check and its failure, the passing-after run, and nearby validation. If failing-before evidence could not be shown, say why and what was used instead.
