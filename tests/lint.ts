import { describe, expect, test } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { flintRoot } from "../source/configuration.ts";

function lint(source: string): string {
  const folder = mkdtempSync(join(tmpdir(), "flint-lint-"));
  writeFileSync(
    join(folder, ".oxlintrc.json"),
    JSON.stringify({
      jsPlugins: [join(flintRoot, "skills/checks/assets/scripts/lint.ts")],
      rules: { "flint/no-comments": "error", "flint/unabbreviated": "error" },
    }),
  );
  writeFileSync(join(folder, "sample.ts"), source);
  const result = Bun.spawnSync([join(flintRoot, "node_modules/.bin/oxlint"), "sample.ts"], {
    cwd: folder,
  });
  return result.stdout.toString() + result.stderr.toString();
}

describe("the flint lint plugin", () => {
  test("reports every comment", () => {
    expect(lint("export const answer = 1;\n// why\n")).toContain("flint(no-comments)");
  });

  test("reports an abbreviated declaration with its full word", () => {
    expect(lint("export const config = 1;\n")).toContain("configuration, not config");
  });

  test("reports an abbreviated parameter", () => {
    expect(lint("export function handle(err: Error) { return err; }\n")).toContain(
      "error, not err",
    );
  });

  test("leaves long names and strings alone", () => {
    const output = lint('export const configuration = "// not a comment, config";\n');
    expect(output).not.toContain("flint(");
  });
});
