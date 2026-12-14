---
name: radius
description: Finds what a change could break outside its diff before it ships, and proves the one fact its safety rests on by running real code instead of writing it up. Use for /radius, "what could this break", or a small diff you do not trust.
license: MIT, see LICENSE
metadata:
  source: pstack 0.15.51 by Lauren Tan, adapted for flint
disable-model-invocation: true
---

# Radius

Listing callers is not the job; grep does that in a second. The job is the breakage grep will not show.

## Do not trust your own writeup

A writeup that sounds right reads the same whether or not it is true. Find the one or two facts the change's safety depends on and prove them. For each, get as far down this ladder as is cheap, and say where it stopped:

1. You said so. Worthless alone.
2. You pointed at the line: a real `path:line`, or the library's own source.
3. You walked the failure step by step and it does not reach.
4. You ran it: a script or test that calls the real code and fails loudly if you are wrong.
5. You reproduced it in the running app.

## Steps

1. Read the change: the diff, the symbols it adds, changes and deletes, and what it now does differently that the diff does not spell out.
2. Find the one fact it is safe because of. Spend the time here, not on a long list of maybes.
3. Look where grep stops: the source and pinned version of a library you call, when things run (microtasks, teardown, render order), JSON an API returns, a database column, a wire format, another language reading the same bytes, a feature flag, code three hops away.
4. Rate each risk by real likelihood and cost. Keep confirmed risks; list cleared ones apart. Cite real `path:line`; never invent a caller or an API.
5. Prove the one fact with a script or test that runs the real code. Paste what happened.
6. For a wide change, run `/interrogate`: models from other vendors catch other bugs.

## Hand back

- **What it does**, including the part that is not obvious.
- **The fact it is safe because of**, its ladder step and the proof, or "unproven".
- **Risks**: how it breaks, `path:line`, likelihood and cost, how to check.
- **Cleared**: what was checked and why it is fine.
- **Before merging**: the cheapest test or reproduction that catches the real bug.

Pass the writeup through `unslop`.
