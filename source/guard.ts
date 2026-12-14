import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { loadConfiguration, type Guard } from "./configuration.ts";

interface HookInput {
  cwd?: string;
  tool_input?: { command?: string };
}

interface ForbiddenCommand {
  pattern: RegExp;
  reason: string;
}

const blockingExitCode = 2;
const startOfCommand = String.raw`(?:^|[;&|(]|\$\()\s*(?:sudo\s+)?`;
const hereDocument = /<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\s*(?:\n|$)/g;
const quoted = /'[^']*'|"(?:\\.|[^"\\])*"/g;
const bunLockfiles = ["bun.lock", "bun.lockb"];
const otherLockfiles = ["package-lock.json", "pnpm-lock.yaml", "yarn.lock"];

const rebase: ForbiddenCommand = {
  pattern: new RegExp(`${startOfCommand}git\\s+(rebase\\b|pull\\b[^;&|\\n]*\\s--rebase\\b)`, "m"),
  reason:
    "merge, do not rebase: git merge main, with the message chore(repo): merge main into <branch>",
};

const forcePush: ForbiddenCommand = {
  pattern: new RegExp(
    `${startOfCommand}git\\s+push\\b[^;&|\\n]*\\s(--force(-with-lease)?|-f)\\b`,
    "m",
  ),
  reason: "never force-push: merge instead",
};

const skipHooks: ForbiddenCommand = {
  pattern: new RegExp(
    `${startOfCommand}git\\s+(commit\\b[^;&|\\n]*\\s(--no-verify|-n)\\b|(push|merge)\\b[^;&|\\n]*\\s--no-verify\\b)`,
    "m",
  ),
  reason: "never skip the hooks: fix what they report",
};

const otherPackageManagers: ForbiddenCommand = {
  pattern: new RegExp(`${startOfCommand}(npm|npx|pnpm|yarn)\\b`, "m"),
  reason: "this repository runs everything through bun: use bun run <script> or bunx",
};

export function usesBun(directory: string): boolean {
  let current = directory;
  while (true) {
    const has = (names: string[]) => names.some((name) => existsSync(join(current, name)));
    if (has(bunLockfiles)) {
      return !has(otherLockfiles);
    }
    if (has(otherLockfiles) || existsSync(join(current, ".git"))) {
      return false;
    }
    const parent = dirname(current);
    if (parent === current) {
      return false;
    }
    current = parent;
  }
}

export function forbiddenCommands(guard: Guard, directory: string): ForbiddenCommand[] {
  const packageManager =
    guard.packageManager === "bun" || (guard.packageManager === "lockfile" && usesBun(directory));
  return [
    ...(guard.rebase ? [rebase] : []),
    ...(guard.forcePush ? [forcePush] : []),
    ...(guard.skipHooks ? [skipHooks] : []),
    ...(packageManager ? [otherPackageManagers] : []),
  ];
}

export function findForbiddenCommand(
  command: string,
  forbidden: readonly ForbiddenCommand[],
): string | undefined {
  const runnable = command.replace(hereDocument, "\n").replace(quoted, "''");
  return forbidden.find((candidate) => candidate.pattern.test(runnable))?.reason;
}

if (import.meta.main) {
  const input: HookInput = await Bun.stdin.json();
  const directory = input.cwd ?? process.cwd();
  const { configuration } = loadConfiguration(directory);
  const reason = findForbiddenCommand(
    input.tool_input?.command ?? "",
    forbiddenCommands(configuration.guard, directory),
  );
  if (reason !== undefined) {
    console.error(reason);
    process.exit(blockingExitCode);
  }
}
