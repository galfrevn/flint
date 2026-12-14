import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

export type Access = "read" | "write";
export type RunnerName = "opencode" | "codex" | "claude";

export interface Role {
  runner: RunnerName;
  model: string;
  access: Access;
  effort?: string;
}

export interface Price {
  input: number;
  output: number;
}

export interface Guard {
  rebase: boolean;
  forcePush: boolean;
  skipHooks: boolean;
  packageManager: "lockfile" | "bun" | "off";
}

export interface Configuration {
  budget: number;
  escalation: string[];
  roles: Record<string, Role>;
  prices: Record<string, Price>;
  panels: Record<string, string[]>;
  guard: Guard;
}

export interface LoadedConfiguration {
  configuration: Configuration;
  sources: string[];
}

type Layer = Record<string, unknown>;

export const flintRoot = resolve(import.meta.dir, "..");

function configurationLayers(projectRoot: string | undefined): string[] {
  const userHome = process.env["XDG_CONFIG_HOME"] ?? join(homedir(), ".config");
  const layers = [
    join(flintRoot, "configuration", "defaults.json"),
    join(userHome, "flint", "configuration.json"),
  ];
  return projectRoot === undefined ? layers : [...layers, join(projectRoot, "flint.json")];
}

export function mergeLayers(base: Layer, override: Layer): Layer {
  const merged: Layer = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = merged[key];
    merged[key] =
      isPlainObject(current) && isPlainObject(value) ? mergeLayers(current, value) : value;
  }
  return merged;
}

export function loadConfiguration(projectRoot: string | undefined): LoadedConfiguration {
  const sources = configurationLayers(projectRoot).filter((path) => existsSync(path));
  const merged = sources.reduce<Layer>(
    (accumulated, path) => mergeLayers(accumulated, JSON.parse(readFileSync(path, "utf8"))),
    {},
  );
  delete merged["$schema"];
  return { configuration: merged as unknown as Configuration, sources };
}

export function findRole(configuration: Configuration, name: string): Role {
  const role = configuration.roles[name];
  if (role === undefined) {
    const known = Object.keys(configuration.roles).join(", ");
    throw new Error(`unknown role ${name}: the configuration defines ${known}`);
  }
  return role;
}

function isPlainObject(value: unknown): value is Layer {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
