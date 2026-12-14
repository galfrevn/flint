---
name: why
description: Explains why code works the way it does, why an option was picked, or why a threshold has its value, from the commit and pull request record rather than the code. Use for /why, design rationale, regressions and postmortems.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Why

Answer from the record, not the code. Read the commits and pull request discussions that introduced the target and each later change (`git log -L`, `git log -S`, `gh pr view`), then other sources if the trail is thin.

Cite what the authors wrote. Mark your own inferences as inferences. Say what the record does not answer.
