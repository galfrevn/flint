---
name: sharpen
description: Makes a task deeper, not bigger, then rewrites the prompt to ask for exactly that. Use for /sharpen.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Sharpen

The owner wants a deeper version of this task, not a bigger one. Before rewriting it, do four things:

1. Say what a top professional in this field would do here that the prompt does not ask for.
2. Name the rawest material they would start from instead of what has already been digested.
3. Name the specific methods and tools they would use.
4. Say what, other than an agent or the owner, would show the result is right.

Then rewrite the prompt to ask for exactly that.

The rewritten prompt asks the agent to prototype any choice an experiment can settle and to recommend an option based on what it observed. Product and preference choices that no experiment can settle stay with the owner.
