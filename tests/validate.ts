import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { flintRoot } from "../source/configuration.ts";
import { validateAgent, validateSkill, validateToolkit } from "../source/validate.ts";

function skill(
  name: string,
  frontmatter: string,
  body: string,
  files: Record<string, string> = {},
): string {
  const folder = join(mkdtempSync(join(tmpdir(), "flint-skill-")), name);
  mkdirSync(join(folder, "references"), { recursive: true });
  writeFileSync(join(folder, "SKILL.md"), `---\n${frontmatter}\n---\n${body}`);
  for (const [path, text] of Object.entries(files)) {
    writeFileSync(join(folder, path), text);
  }
  return folder;
}

const messages = (folder: string) => validateSkill(folder).map((violation) => violation.message);
const valid = "name: probing\ndescription: Probes things. Use when probing.";

describe("a skill", () => {
  test("that follows the spec passes", () => {
    expect(messages(skill("probing", valid, "# Probing\n"))).toEqual([]);
  });

  test("names its folder", () => {
    expect(messages(skill("other", valid, "body\n")).join()).toContain("must match the folder");
  });

  test("keeps to the portable frontmatter keys", () => {
    const folder = skill("probing", `${valid}\ncontext: fork`, "body\n");
    expect(messages(folder).join()).toContain("outside the agent skills spec");
  });

  test("says when to use it", () => {
    const folder = skill("probing", "name: probing\ndescription: Probes things.", "body\n");
    expect(messages(folder).join()).toContain("when to use");
  });

  test("stays under five hundred lines", () => {
    const folder = skill("probing", valid, "line\n".repeat(501));
    expect(messages(folder).join()).toContain("under 500 lines");
  });

  test("may opt out of model invocation", () => {
    const folder = skill("probing", `${valid}\ndisable-model-invocation: true`, "body\n");
    expect(messages(folder)).toEqual([]);
  });

  test("does not use a dash as punctuation in its description", () => {
    const folder = skill(
      "probing",
      "name: probing\ndescription: Probes - things. Use when probing.",
      "b\n",
    );
    expect(messages(folder).join()).toContain("dash as punctuation");
  });

  test("reports frontmatter that is not valid yaml", () => {
    const folder = skill(
      "probing",
      "name: probing\ndescription: Probes: things. Use when probing.",
      "b\n",
    );
    expect(messages(folder).join()).toContain("valid yaml");
  });

  test("is written in english", () => {
    expect(messages(skill("probing", valid, "Usá esto.\n")).join()).toContain("english");
  });

  test("links references that exist, one level deep", () => {
    const broken = skill("probing", valid, "See [missing](references/missing.md).\n");
    expect(messages(broken).join()).toContain("broken link");
    const nested = skill("probing", valid, "See [one](references/one.md).\n", {
      "references/one.md": "See [two](two.md).\n",
      "references/two.md": "end\n",
    });
    expect(messages(nested).join()).toContain("one level deep");
  });

  test("gives a long reference a table of contents", () => {
    const folder = skill("probing", valid, "See [long](references/long.md).\n", {
      "references/long.md": "row\n".repeat(120),
    });
    expect(messages(folder).join()).toContain("## Contents");
  });
});

describe("an agent", () => {
  test("uses a claude model; other vendors go through flint", () => {
    const folder = mkdtempSync(join(tmpdir(), "flint-agent-"));
    const path = join(folder, "outsider.md");
    writeFileSync(
      path,
      "---\nname: outsider\ndescription: Asks another vendor.\nmodel: gpt-6\n---\nbody\n",
    );
    expect(
      validateAgent(path)
        .map((violation) => violation.message)
        .join(),
    ).toContain("claude alias");
  });
});

describe("this toolkit", () => {
  test("passes its own validation", () => {
    expect(validateToolkit(flintRoot)).toEqual([]);
  });
});
