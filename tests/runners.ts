import { describe, expect, test } from "bun:test";
import { claude } from "../source/runners/claude.ts";
import { codex } from "../source/runners/codex.ts";
import { opencode } from "../source/runners/opencode.ts";
import type { Invocation } from "../source/runners/runner.ts";

const invocation: Invocation = {
  directory: "/work/tree",
  model: "some-model",
  prompt: "do the brief",
  access: "read",
  lastMessagePath: "/state/last",
};

const lines = (...events: unknown[]) => events.map((event) => JSON.stringify(event)).join("\n");

describe("the opencode runner", () => {
  test("adds up the reported cost of every step and keeps the last text", () => {
    const log = lines(
      { type: "text", part: { text: "first" } },
      { type: "step_finish", part: { cost: 0.01, tokens: { input: 100, output: 10 } } },
      { type: "text", part: { text: "STATUS: PASS" } },
      { type: "step_finish", part: { cost: 0.02, tokens: { input: 200, output: 20 } } },
    );
    const outcome = opencode.read(log, "", undefined);
    expect(outcome.text).toBe("STATUS: PASS");
    expect(outcome.cost).toBeCloseTo(0.03);
    expect(outcome.inputTokens).toBe(300);
    expect(outcome.outputTokens).toBe(30);
  });

  test("prices the tokens when the provider reports no cost", () => {
    const log = lines({
      type: "step_finish",
      part: { tokens: { input: 1_000_000, output: 1_000_000 } },
    });
    expect(opencode.read(log, "", { input: 1, output: 5 }).cost).toBeCloseTo(6);
  });

  test("passes the permissions of the access level through the environment", () => {
    const reading = opencode.build(invocation).environment["OPENCODE_CONFIG_CONTENT"] ?? "";
    const writing =
      opencode.build({ ...invocation, access: "write" }).environment["OPENCODE_CONFIG_CONTENT"] ??
      "";
    expect(JSON.parse(reading).permission.edit).toBe("deny");
    expect(JSON.parse(writing).permission.edit).toBe("allow");
  });
});

describe("the codex runner", () => {
  test("sandboxes a reader as read-only and a writer to the workspace", () => {
    expect(codex.build(invocation).command).toContain("read-only");
    expect(codex.build({ ...invocation, access: "write" }).command).toContain("workspace-write");
  });

  test("prefers the last message file and prices the turn usage", () => {
    const log = lines(
      { type: "item.completed", item: { type: "agent_message", text: "from events" } },
      { type: "turn.completed", usage: { input_tokens: 500_000, output_tokens: 100_000 } },
    );
    const outcome = codex.read(log, "from file", { input: 2, output: 10 });
    expect(outcome.text).toBe("from file");
    expect(outcome.cost).toBeCloseTo(2);
  });

  test("falls back to the last agent message when the file is empty", () => {
    const log = lines({
      type: "item.completed",
      item: { type: "agent_message", text: "from events" },
    });
    expect(codex.read(log, "", undefined).text).toBe("from events");
  });

  test("passes the reasoning effort as a config override", () => {
    expect(codex.build({ ...invocation, effort: "high" }).command).toContain(
      'model_reasoning_effort="high"',
    );
  });
});

describe("the claude runner", () => {
  test("keeps the prompt as the last argument after the variadic tool lists", () => {
    const command = claude.build(invocation).command;
    expect(command.at(-1)).toBe("do the brief");
    expect(command.some((argument) => argument.startsWith("--allowedTools="))).toBe(true);
  });

  test("never lets a reader edit or a writer push", () => {
    expect(claude.build(invocation).command).toContain("--disallowedTools=Edit,Write");
    const writer = claude.build({ ...invocation, access: "write" }).command.join(" ");
    expect(writer).toContain("Bash(git push:*)");
  });

  test("reads the result and the reported cost", () => {
    const log = JSON.stringify({
      type: "result",
      result: "VERDICT: MERGE",
      total_cost_usd: 0.42,
      usage: { input_tokens: 10, output_tokens: 5 },
    });
    const outcome = claude.read(log, "", undefined);
    expect(outcome.text).toBe("VERDICT: MERGE");
    expect(outcome.cost).toBe(0.42);
  });
});
