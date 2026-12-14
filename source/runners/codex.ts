import { numberAt, parseJsonLines, priced, textAt, type Runner } from "./runner.ts";

export const codex: Runner = {
  build(invocation) {
    const effort =
      invocation.effort === undefined
        ? []
        : ["-c", `model_reasoning_effort="${invocation.effort}"`];
    return {
      command: [
        "codex",
        "exec",
        "--json",
        "--ephemeral",
        "-m",
        invocation.model,
        ...effort,
        "-s",
        invocation.access === "write" ? "workspace-write" : "read-only",
        "-C",
        invocation.directory,
        "-o",
        invocation.lastMessagePath,
        invocation.prompt,
      ],
      environment: {},
    };
  },
  read(log, lastMessage, price) {
    const events = parseJsonLines(log);
    const turns = events.filter((event) => event["type"] === "turn.completed");
    const inputTokens = turns.reduce(
      (total, turn) => total + numberAt(turn, "usage", "input_tokens"),
      0,
    );
    const outputTokens = turns.reduce(
      (total, turn) => total + numberAt(turn, "usage", "output_tokens"),
      0,
    );
    const messages = events.filter(
      (event) =>
        event["type"] === "item.completed" && textAt(event, "item", "type") === "agent_message",
    );
    const last = messages.at(-1);
    const fallback = last === undefined ? "" : textAt(last, "item", "text");
    return {
      text: lastMessage.trim() === "" ? fallback : lastMessage,
      cost: priced(inputTokens, outputTokens, price),
      inputTokens,
      outputTokens,
    };
  },
};
