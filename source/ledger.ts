import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";

export interface Entry {
  time: string;
  kind: string;
  slice: string;
  role: string;
  model: string;
  cost: number;
  inputTokens: number;
  outputTokens: number;
}

export function stateDirectory(repositoryRoot: string): string {
  const stateHome = process.env["XDG_STATE_HOME"] ?? join(homedir(), ".local", "state");
  const directory = join(stateHome, "flint", basename(repositoryRoot));
  mkdirSync(directory, { recursive: true });
  return directory;
}

export function parseLedger(text: string): Entry[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const [time = "", kind = "", slice = "", role = "", model = "", cost, input, output] =
        line.split("\t");
      return {
        time,
        kind,
        slice,
        role,
        model,
        cost: Number(cost ?? 0),
        inputTokens: Number(input ?? 0),
        outputTokens: Number(output ?? 0),
      };
    });
}

export function formatEntry(entry: Entry): string {
  return [
    entry.time,
    entry.kind,
    entry.slice,
    entry.role,
    entry.model,
    entry.cost.toFixed(6),
    entry.inputTokens,
    entry.outputTokens,
  ].join("\t");
}

export function totalSpent(entries: readonly Entry[]): number {
  return entries.reduce((total, entry) => total + entry.cost, 0);
}

export function summarize(entries: readonly Entry[]): string[] {
  const groups = new Map<string, { runs: number; cost: number; tokens: number }>();
  for (const entry of entries) {
    const key = `${entry.kind} ${entry.role} ${entry.model}`;
    const group = groups.get(key) ?? { runs: 0, cost: 0, tokens: 0 };
    group.runs += 1;
    group.cost += entry.cost;
    group.tokens += entry.inputTokens + entry.outputTokens;
    groups.set(key, group);
  }
  return [...groups.entries()].map(
    ([key, group]) =>
      `${key.padEnd(64)} runs ${String(group.runs).padStart(3)}  tokens ${String(group.tokens).padStart(9)}  $${group.cost.toFixed(4)}`,
  );
}

export class Ledger {
  readonly path: string;

  constructor(directory: string) {
    this.path = join(directory, "ledger.tsv");
  }

  entries(): Entry[] {
    return existsSync(this.path) ? parseLedger(readFileSync(this.path, "utf8")) : [];
  }

  spent(): number {
    return totalSpent(this.entries());
  }

  record(entry: Entry): void {
    appendFileSync(this.path, `${formatEntry(entry)}\n`);
  }
}
