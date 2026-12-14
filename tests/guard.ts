import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Guard } from "../source/configuration.ts";
import { findForbiddenCommand, forbiddenCommands, usesBun } from "../source/guard.ts";

const everything: Guard = { rebase: true, forcePush: true, skipHooks: true, packageManager: "bun" };
const forbidden = forbiddenCommands(everything, tmpdir());

function folderWith(...files: string[]): string {
  const folder = mkdtempSync(join(tmpdir(), "flint-guard-"));
  mkdirSync(join(folder, ".git"));
  for (const file of files) {
    writeFileSync(join(folder, file), "");
  }
  return folder;
}

describe("the guard of commands", () => {
  test.each([
    "npm install",
    "npx oxlint",
    "cd web && pnpm dev",
    "echo $(yarn bin)",
    "git push --force origin feature",
    "git push -f",
    "git push --force-with-lease",
    "git rebase main",
    "git pull --rebase origin main",
    "git status\n  git rebase main",
    "git commit -n -m 'feat(repo): add'",
    "git commit --no-verify -m 'fix(repo): x'",
    "git push --no-verify",
  ])("refuses %s", (command) => {
    expect(findForbiddenCommand(command, forbidden)).toBeDefined();
  });

  test.each([
    "bun install",
    "bunx oxlint",
    'grep -rn "npx " documentation',
    "git push origin feature",
    "git push -n origin feature",
    "git merge main -m 'chore(repo): merge main into feature'",
    "git commit -m 'docs(repo): explain git rebase main'",
    "cat <<'EOF'\ngit rebase main\nEOF",
  ])("allows %s", (command) => {
    expect(findForbiddenCommand(command, forbidden)).toBeUndefined();
  });

  test("a rule turned off in the configuration no longer refuses", () => {
    const relaxed = forbiddenCommands({ ...everything, rebase: false }, tmpdir());
    expect(findForbiddenCommand("git rebase main", relaxed)).toBeUndefined();
  });
});

describe("the package manager follows the lockfile", () => {
  test("a bun lockfile alone means bun", () => {
    expect(usesBun(folderWith("bun.lock"))).toBe(true);
  });

  test("another lockfile next to it means the repository is not bun only", () => {
    expect(usesBun(folderWith("bun.lock", "pnpm-lock.yaml"))).toBe(false);
  });

  test("a repository without a bun lockfile is left alone", () => {
    const folder = folderWith("package-lock.json");
    const lockfileGuard = forbiddenCommands({ ...everything, packageManager: "lockfile" }, folder);
    expect(findForbiddenCommand("npm install", lockfileGuard)).toBeUndefined();
  });

  test("a nested folder finds the lockfile at the repository root", () => {
    const folder = folderWith("bun.lock");
    const nested = join(folder, "packages", "web");
    mkdirSync(nested, { recursive: true });
    expect(usesBun(nested)).toBe(true);
  });
});
