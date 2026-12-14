import { existsSync, lstatSync, mkdirSync, readdirSync, readlinkSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { flintRoot } from "./configuration.ts";

export interface Link {
  target: string;
  path: string;
}

type LinkState = "linked" | "present" | "blocked";

export function plannedLinks(home: string): Link[] {
  const rules = readdirSync(join(flintRoot, "rules"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => ({
      target: join(flintRoot, "rules", name),
      path: join(home, ".claude", "rules", name),
    }));
  const skills = readdirSync(join(flintRoot, "skills")).map((name) => ({
    target: join(flintRoot, "skills", name),
    path: join(home, ".agents", "skills", name),
  }));
  return [
    ...rules,
    ...skills,
    { target: join(flintRoot, "bin", "flint"), path: join(home, ".local", "bin", "flint") },
  ];
}

function stateOf(link: Link): LinkState {
  if (!existsSync(link.path) && !isSymlink(link.path)) {
    return "linked";
  }
  return isSymlink(link.path) && readlinkSync(link.path) === link.target ? "present" : "blocked";
}

export function install(dryRun: boolean, home = homedir()): string[] {
  return plannedLinks(home).map((link) => {
    const state = stateOf(link);
    if (state === "linked" && !dryRun) {
      mkdirSync(dirname(link.path), { recursive: true });
      symlinkSync(link.target, link.path);
    }
    const verb = {
      linked: dryRun ? "would link" : "linked",
      present: "already linked",
      blocked: "left alone, something else is there:",
    }[state];
    return `${verb} ${link.path}`;
  });
}

function isSymlink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}
