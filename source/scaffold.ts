import {
  appendFileSync,
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { mkdirSync } from "node:fs";
import { flintRoot } from "./configuration.ts";

const assets = join(flintRoot, "skills", "checks", "assets");

export interface Placement {
  from: string;
  to: string;
}

export interface ScaffoldReport {
  created: string[];
  skipped: string[];
  notes: string[];
}

const scripts: Record<string, string> = {
  lint: "tsc && oxlint --deny-warnings && oxfmt --check && knip && bun scripts/naming.ts",
  format: "oxfmt",
  test: "bun test",
};

const rustPlacements: Placement[] = [
  { from: "rust/rust-toolchain.toml", to: "rust-toolchain.toml" },
  { from: "rust/ci.yml", to: ".github/workflows/rust.yml" },
];

function listFiles(root: string): string[] {
  return readdirSync(root).flatMap((name) => {
    const path = join(root, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

export function placements(isRust: boolean): Placement[] {
  const common = listFiles(assets)
    .map((path) => relative(assets, path))
    .filter((path) => !path.startsWith("rust/"))
    .map((path) => ({ from: path, to: path }));
  return isRust ? [...common, ...rustPlacements] : common;
}

export function scaffold(target: string, force: boolean): ScaffoldReport {
  const isRust = existsSync(join(target, "Cargo.toml"));
  const report: ScaffoldReport = { created: [], skipped: [], notes: [] };
  for (const placement of placements(isRust)) {
    const destination = join(target, placement.to);
    if (existsSync(destination) && !force) {
      report.skipped.push(placement.to);
      continue;
    }
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(join(assets, placement.from), destination);
    report.created.push(placement.to);
  }
  if (isRust && report.created.includes("mise.toml")) {
    appendFileSync(
      join(target, "mise.toml"),
      readFileSync(join(assets, "rust", "mise.toml"), "utf8"),
    );
  }
  if (isRust) {
    report.notes.push(
      `merge ${join(assets, "rust", "workspace.toml")} into Cargo.toml, and add [lints] workspace = true to every crate`,
    );
  }
  report.notes.push(...addScripts(target));
  return report;
}

function addScripts(target: string): string[] {
  const path = join(target, "package.json");
  if (!existsSync(path)) {
    return ["no package.json: create one with bun init, then run flint init again for its scripts"];
  }
  const manifest = JSON.parse(readFileSync(path, "utf8")) as { scripts?: Record<string, string> };
  const existing = manifest.scripts ?? {};
  const added = Object.keys(scripts).filter((name) => existing[name] === undefined);
  manifest.scripts = {
    ...existing,
    ...Object.fromEntries(added.map((name) => [name, scripts[name] ?? ""])),
  };
  writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`);
  return added.length === 0 ? [] : [`added package.json scripts: ${added.join(", ")}`];
}
