---
name: writing
description: Prose rules for everything written for others or for agents (documentation, READMEs, pull requests, commit bodies, decisions, skills, briefs), in English, short, led by the conclusion and backed by numbers with sources. Use when writing or editing any of those, or when a draft feels long, vague or padded.
---

# Writing

## Rules

- English, always, in every artifact: code, commits, pull requests, documentation, skills, briefs. Talk to the owner in Spanish.
- Lead with the conclusion. Then the evidence, then the detail.
- Every claim of speed, size, cost or quality carries a number and a source: "50-100x faster than ESLint ([bench](https://github.com/oxc-project/bench-linter))", not "much faster".
- Short sentences, one idea each. A paragraph over four sentences becomes a list or a table.
- Compare in tables. List steps in numbered lists.
- Use the same word for the same thing throughout. Define a term once.
- Say plainly what was not verified. Do not hedge what was.
- Neutral tone in anything public: nothing about the owner, about agents writing the code, or about where research came from.
- Never credit a tool or co-author.

## Cut

Run `/unslop` as the last pass: it lists the word-level patterns to remove, by stable number.

## Shapes

- **Pull request**: title is the conventional commit. Body: what changed and why in up to three lines, then what was verified and what was not.
- **Decision**: Status, Context, Decision, Consequences. One screen.
- **Commit body**: lowercase, why the change, not what the diff shows.
- **Skill or brief**: see the `authoring` and `delegation` skills.

## Check before sending

1. Can the first sentence stand alone?
2. Does every adjective that claims quality have a number?
3. Can any sentence go without losing information? Cut it.
