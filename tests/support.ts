import { describe, expect, test } from "bun:test";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { flintRoot, mergeLayers } from "../source/configuration.ts";
import { install, plannedLinks } from "../source/install.ts";
import { formatEntry, parseLedger, summarize, totalSpent, type Entry } from "../source/ledger.ts";
import { placements, scaffold } from "../source/scaffold.ts";
import {
  normalizeVersion,
  pinnedInMise,
  readCatalog,
  renderReference,
} from "../source/versions.ts";
import { findNamingViolations } from "../skills/checks/assets/scripts/naming.ts";

function destinations(isRust: boolean): string[] {
  return placements(isRust).map((placement) => placement.to);
}

const temporary = (prefix: string) => mkdtempSync(join(tmpdir(), `flint-${prefix}-`));

describe("the configuration", () => {
  test("a later layer overrides one role field and keeps the rest", () => {
    const merged = mergeLayers(
      { budget: 25, roles: { worker: { runner: "opencode", model: "a" } } },
      { roles: { worker: { model: "b" } } },
    );
    expect(merged).toEqual({ budget: 25, roles: { worker: { runner: "opencode", model: "b" } } });
  });

  test("a later list replaces the earlier one", () => {
    expect(mergeLayers({ escalation: ["a", "b"] }, { escalation: ["c"] })).toEqual({
      escalation: ["c"],
    });
  });
});

describe("the ledger", () => {
  const entry: Entry = {
    time: "2026-12-14T10:00:00Z",
    kind: "worker",
    slice: "parser",
    role: "worker",
    model: "cheap",
    cost: 0.125,
    inputTokens: 1000,
    outputTokens: 200,
  };

  test("reads back what it writes", () => {
    expect(parseLedger(`${formatEntry(entry)}\n`)).toEqual([entry]);
  });

  test("adds the spend and groups it by kind, role and model", () => {
    const entries = [entry, { ...entry, cost: 0.375 }];
    expect(totalSpent(entries)).toBeCloseTo(0.5);
    expect(summarize(entries)).toHaveLength(1);
  });
});

describe("the versions", () => {
  test.each([
    ["v1.33.1", "1.33.1"],
    ["rust-v0.177.4", "0.177.4"],
    ["knip@6.56.1", "6.56.1"],
    ["bun-v1.4.5", "1.4.5"],
    ["v2026.12.8", "2026.12.8"],
    ["7.1.0-rc.4", "7.1.0-rc.4"],
  ])("reads %s as %s", (tag, version) => {
    expect(normalizeVersion(tag)).toBe(version);
  });

  test("reads the pins of a mise.toml by tool name", () => {
    const path = join(temporary("mise"), "mise.toml");
    writeFileSync(path, '[tools]\nprek = "0.6.1"\n"github:Boshen/cargo-shear" = "1.14.1"\n');
    expect(pinnedInMise(path)).toEqual({ prek: "0.6.1", "cargo-shear": "1.14.1" });
  });

  test("the reference is generated from the catalog", () => {
    const reference = readFileSync(join(flintRoot, "skills/toolchain/references/tools.md"), "utf8");
    expect(reference).toBe(renderReference(readCatalog()));
  });
});

describe("the naming rule", () => {
  test("accepts one lowercase word and the names tools require", () => {
    expect(
      findNamingViolations(["source/main.ts", "skills/swarm/SKILL.md", ".oxlintrc.json"]),
    ).toEqual([]);
  });

  test("rejects two words in a file or a folder", () => {
    const names = findNamingViolations(["source/run_worker.ts", "deep-folder/main.ts"]).map(
      (violation) => violation.name,
    );
    expect(names).toEqual(["run_worker.ts", "deep-folder"]);
  });
});

describe("the scaffold", () => {
  test("adds the rust setup only to a rust repository", () => {
    expect(destinations(false)).not.toContain("rust-toolchain.toml");
    expect(destinations(true)).toContain(".github/workflows/rust.yml");
    expect(destinations(false)).toContain("prek.toml");
  });

  test("keeps existing files and adds only missing scripts", () => {
    const target = temporary("scaffold");
    writeFileSync(join(target, "prek.toml"), "mine\n");
    writeFileSync(join(target, "package.json"), JSON.stringify({ scripts: { test: "mine" } }));
    const report = scaffold(target, false);
    expect(report.skipped).toContain("prek.toml");
    expect(readFileSync(join(target, "prek.toml"), "utf8")).toBe("mine\n");
    const manifest = JSON.parse(readFileSync(join(target, "package.json"), "utf8"));
    expect(manifest.scripts.test).toBe("mine");
    expect(manifest.scripts.lint).toContain("oxlint");
    expect(existsSync(join(target, "scripts", "lint.ts"))).toBe(true);
  });
});

describe("the installation", () => {
  test("a dry run links nothing", () => {
    const home = temporary("home");
    install(true, home);
    expect(existsSync(join(home, ".local", "bin", "flint"))).toBe(false);
  });

  test("links every rule, skill and the command, and leaves a foreign file alone", () => {
    const home = temporary("home");
    mkdirSync(join(home, ".agents", "skills"), { recursive: true });
    writeFileSync(join(home, ".agents", "skills", "swarm"), "foreign");
    const lines = install(false, home);
    expect(lstatSync(join(home, ".local", "bin", "flint")).isSymbolicLink()).toBe(true);
    expect(lines.filter((line) => line.startsWith("left alone"))).toHaveLength(1);
    expect(install(false, home).every((line) => !line.startsWith("linked"))).toBe(true);
    expect(plannedLinks(home).length).toBe(lines.length);
  });
});
