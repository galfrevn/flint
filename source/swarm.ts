import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { findRole, flintRoot, type Configuration, type Role } from "./configuration.ts";
import { Ledger, stateDirectory } from "./ledger.ts";
import { runners } from "./runners/registry.ts";
import type { Outcome } from "./runners/runner.ts";

const preambles = join(flintRoot, "skills", "swarm", "assets");

export interface Run {
  kind: string;
  slice: string;
  roleName: string;
  directory: string;
  prompt: string;
}

export function repositoryRootOf(directory: string): string {
  const result = Bun.spawnSync(["git", "rev-parse", "--show-toplevel"], { cwd: directory });
  if (result.exitCode !== 0) {
    throw new Error("flint swarm commands run inside a git repository");
  }
  return result.stdout.toString().trim();
}

function worktreeOf(repositoryRoot: string, slice: string): string {
  return join(dirname(repositoryRoot), `${basename(repositoryRoot)}-swarm`, slice);
}

function guardBudget(configuration: Configuration, ledger: Ledger): void {
  const spent = ledger.spent();
  if (spent >= configuration.budget) {
    throw new Error(`budget reached: spent $${spent.toFixed(4)} of $${configuration.budget}`);
  }
}

export async function execute(
  configuration: Configuration,
  repositoryRoot: string,
  run: Run,
): Promise<Outcome & { role: Role; logPath: string }> {
  const role = findRole(configuration, run.roleName);
  const ledger = new Ledger(stateDirectory(repositoryRoot));
  guardBudget(configuration, ledger);
  const stamp = Date.now();
  const logPath = join(stateDirectory(repositoryRoot), `${run.slice}.${run.kind}.${stamp}.jsonl`);
  const lastMessagePath = `${logPath}.last`;
  const runner = runners[role.runner];
  const { command, environment } = runner.build({
    directory: run.directory,
    model: role.model,
    prompt: run.prompt,
    access: role.access,
    lastMessagePath,
    ...(role.effort === undefined ? {} : { effort: role.effort }),
  });
  const child = Bun.spawn(command, {
    cwd: run.directory,
    env: { ...Bun.env, ...environment },
    stdout: Bun.file(logPath),
    stderr: Bun.file(`${logPath}.err`),
    stdin: "ignore",
  });
  await child.exited;
  const log = existsSync(logPath) ? readFileSync(logPath, "utf8") : "";
  const lastMessage = existsSync(lastMessagePath) ? readFileSync(lastMessagePath, "utf8") : "";
  const outcome = runner.read(log, lastMessage, configuration.prices[role.model]);
  ledger.record({
    time: new Date().toISOString(),
    kind: run.kind,
    slice: run.slice,
    role: run.roleName,
    model: role.model,
    cost: outcome.cost,
    inputTokens: outcome.inputTokens,
    outputTokens: outcome.outputTokens,
  });
  return { ...outcome, role, logPath };
}

export function prepareWorktree(repositoryRoot: string, slice: string, base: string): string {
  const tree = worktreeOf(repositoryRoot, slice);
  if (!existsSync(tree)) {
    const result = Bun.spawnSync(
      ["git", "worktree", "add", "-q", "-b", `swarm/${slice}`, tree, base],
      { cwd: repositoryRoot },
    );
    if (result.exitCode !== 0) {
      throw new Error(result.stderr.toString().trim());
    }
  }
  return tree;
}

export function workerPrompt(brief: string): string {
  return `${readFileSync(join(preambles, "worker.md"), "utf8")}\n${brief}`;
}

export function reviewerPrompt(base: string, extra: string): string {
  const instructions = `${readFileSync(join(preambles, "reviewer.md"), "utf8")}
Review the change on this branch: run \`git diff ${base}...HEAD\` and \`git log ${base}..HEAD\`. Read CLAUDE.md or AGENTS.md first.`;
  return extra.trim() === "" ? instructions : `${instructions}\n\n${extra}`;
}

export function commitsSince(tree: string, base: string): string {
  return Bun.spawnSync(["git", "log", "--oneline", `${base}..HEAD`], { cwd: tree })
    .stdout.toString()
    .trim();
}

export function removeWorktree(repositoryRoot: string, slice: string): string {
  Bun.spawnSync(["git", "worktree", "remove", "--force", worktreeOf(repositoryRoot, slice)], {
    cwd: repositoryRoot,
  });
  const deleted = Bun.spawnSync(["git", "branch", "-d", `swarm/${slice}`], { cwd: repositoryRoot });
  return deleted.exitCode === 0 ? `removed swarm/${slice}` : `kept unmerged branch swarm/${slice}`;
}
