import { readFileSync } from "node:fs";
import { join } from "node:path";
import { flintRoot } from "../configuration.ts";
import { numberAt, parseJsonLines, priced, textAt, type Runner } from "./runner.ts";

const permissions = join(flintRoot, "skills", "swarm", "assets", "opencode");

export const opencode: Runner = {
  build(invocation) {
    return {
      command: [
        "opencode",
        "run",
        "--standalone",
        "--auto",
        "--archived",
        "--format",
        "json",
        "-m",
        invocation.model,
        invocation.prompt,
      ],
      environment: {
        OPENCODE_CONFIG_CONTENT: readFileSync(
          join(permissions, `${invocation.access}.json`),
          "utf8",
        ),
      },
    };
  },
  read(log, _lastMessage, price) {
    const events = parseJsonLines(log);
    const steps = events.filter((event) => event["type"] === "step_finish");
    const texts = events.filter((event) => event["type"] === "text");
    const inputTokens = steps.reduce(
      (total, step) => total + numberAt(step, "part", "tokens", "input"),
      0,
    );
    const outputTokens = steps.reduce(
      (total, step) => total + numberAt(step, "part", "tokens", "output"),
      0,
    );
    const reported = steps.reduce((total, step) => total + numberAt(step, "part", "cost"), 0);
    const last = texts.at(-1);
    return {
      text: last === undefined ? "" : textAt(last, "part", "text"),
      cost: reported > 0 ? reported : priced(inputTokens, outputTokens, price),
      inputTokens,
      outputTokens,
    };
  },
};
