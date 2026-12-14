import { numberAt, parseJsonLines, textAt, type Runner } from "./runner.ts";

const readingTools = [
  "Read",
  "Grep",
  "Glob",
  "Bash(git diff:*)",
  "Bash(git log:*)",
  "Bash(git show:*)",
  "Bash(git status:*)",
];

const forbiddenWhileWriting = [
  "Bash(git push:*)",
  "Bash(git rebase:*)",
  "Bash(git reset --hard:*)",
  "Bash(git worktree:*)",
  "Bash(npm:*)",
  "Bash(npx:*)",
  "Bash(pnpm:*)",
  "Bash(yarn:*)",
];

export const claude: Runner = {
  build(invocation) {
    const effort = invocation.effort === undefined ? [] : ["--effort", invocation.effort];
    const access =
      invocation.access === "write"
        ? [
            "--permission-mode",
            "acceptEdits",
            "--allowedTools=Bash,Read,Grep,Glob,Edit,Write",
            `--disallowedTools=${forbiddenWhileWriting.join(",")}`,
          ]
        : [`--allowedTools=${readingTools.join(",")}`, "--disallowedTools=Edit,Write"];
    return {
      command: [
        "claude",
        "-p",
        "--output-format",
        "json",
        "--model",
        invocation.model,
        ...effort,
        ...access,
        invocation.prompt,
      ],
      environment: {},
    };
  },
  read(log) {
    const result = parseJsonLines(log).findLast((event) => event["type"] === "result");
    return {
      text: textAt(result, "result"),
      cost: numberAt(result, "total_cost_usd"),
      inputTokens: numberAt(result, "usage", "input_tokens"),
      outputTokens: numberAt(result, "usage", "output_tokens"),
    };
  },
};
