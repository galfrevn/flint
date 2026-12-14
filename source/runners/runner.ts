import type { Access, Price } from "../configuration.ts";

export interface Invocation {
  directory: string;
  model: string;
  prompt: string;
  access: Access;
  effort?: string;
  lastMessagePath: string;
}

interface Command {
  command: string[];
  environment: Record<string, string>;
}

export interface Outcome {
  text: string;
  cost: number;
  inputTokens: number;
  outputTokens: number;
}

export interface Runner {
  build(invocation: Invocation): Command;
  read(log: string, lastMessage: string, price: Price | undefined): Outcome;
}

export function parseJsonLines(log: string): Record<string, unknown>[] {
  return log
    .split("\n")
    .filter((line) => line.trim().startsWith("{"))
    .flatMap((line) => {
      try {
        return [JSON.parse(line) as Record<string, unknown>];
      } catch {
        return [];
      }
    });
}

export function priced(
  inputTokens: number,
  outputTokens: number,
  price: Price | undefined,
): number {
  if (price === undefined) {
    return 0;
  }
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}

export function numberAt(value: unknown, ...path: string[]): number {
  let current = value;
  for (const key of path) {
    if (typeof current !== "object" || current === null) {
      return 0;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "number" ? current : 0;
}

export function textAt(value: unknown, ...path: string[]): string {
  let current = value;
  for (const key of path) {
    if (typeof current !== "object" || current === null) {
      return "";
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "string" ? current : "";
}
