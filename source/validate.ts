import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";

export interface Violation {
  path: string;
  message: string;
}

interface Document {
  frontmatter: Record<string, unknown> | undefined;
  body: string;
}

const portableSkillKeys = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
  "disable-model-invocation",
]);

const agentKeys = new Set([
  "name",
  "description",
  "tools",
  "disallowedTools",
  "model",
  "maxTurns",
  "skills",
  "memory",
  "background",
  "effort",
  "isolation",
  "color",
]);

const agentModels = /^(opus|sonnet|haiku|fable|inherit|claude-[a-z0-9-]+)$/;
const skillName = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const reservedWords = /anthropic|claude/;
const whenToUse = /\bUse (when|for|to|before|after|it)\b/;
const nonAsciiLetter = /(?![a-zA-Z])\p{Letter}/u;
const markdownLink = /\]\(([^)#\s]+)(#[^)]*)?\)/g;
const tableOfContents = /^##\s+(Contents|Table of contents)\s*$/im;

const limits = {
  nameLength: 64,
  descriptionLength: 1024,
  skillBodyLines: 500,
  referenceLinesWithoutContents: 100,
  ruleLines: 60,
};

function parseDocument(text: string): Document {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (match === null) {
    return { frontmatter: undefined, body: text };
  }
  let parsed: unknown;
  try {
    parsed = Bun.YAML.parse(match[1] ?? "");
  } catch {
    return { frontmatter: undefined, body: text };
  }
  const frontmatter =
    typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : {};
  return { frontmatter, body: match[2] ?? "" };
}

function lineCount(text: string): number {
  return text.trimEnd().split("\n").length;
}

function findNonEnglish(path: string, text: string): Violation[] {
  return text
    .split("\n")
    .flatMap((line, index) =>
      nonAsciiLetter.test(line)
        ? [{ path: `${path}:${index + 1}`, message: "write in english: non-ascii letter found" }]
        : [],
    );
}

function relativeLinks(text: string): string[] {
  return [...text.matchAll(markdownLink)]
    .map((match) => match[1] ?? "")
    .filter((target) => !/^[a-z]+:/.test(target) && target !== "");
}

export function validateSkill(directory: string): Violation[] {
  const path = join(directory, "SKILL.md");
  if (!existsSync(path)) {
    return [{ path: directory, message: "a skill folder holds a SKILL.md" }];
  }
  const text = readFileSync(path, "utf8");
  const { frontmatter, body } = parseDocument(text);
  if (frontmatter === undefined) {
    return [
      {
        path,
        message: 'SKILL.md starts with valid yaml frontmatter: quote a description that holds ": "',
      },
    ];
  }
  const violations: Violation[] = [];
  const report = (message: string) => violations.push({ path, message });
  for (const key of Object.keys(frontmatter)) {
    if (!portableSkillKeys.has(key)) {
      report(`frontmatter key ${key} is outside the agent skills spec`);
    }
  }
  const name = typeof frontmatter["name"] === "string" ? frontmatter["name"] : "";
  if (!skillName.test(name) || name.length > limits.nameLength) {
    report(
      `name must be lowercase words joined by hyphens, at most ${limits.nameLength} characters`,
    );
  }
  if (name !== basename(directory)) {
    report(`name ${name} must match the folder ${basename(directory)}`);
  }
  if (reservedWords.test(name)) {
    report("name must not contain the reserved words anthropic or claude");
  }
  const description =
    typeof frontmatter["description"] === "string" ? frontmatter["description"] : "";
  if (description.length === 0 || description.length > limits.descriptionLength) {
    report(`description must have 1 to ${limits.descriptionLength} characters`);
  }
  if (/\s[-\u2013\u2014]\s/.test(description)) {
    report("description uses a dash as punctuation: use a period, comma or colon");
  }
  if (/<[a-z]/i.test(description)) {
    report("description must not contain xml tags");
  }
  if (!whenToUse.test(description)) {
    report('description says when to use the skill: "Use when ..." or "Use for ..."');
  }
  if (lineCount(body) > limits.skillBodyLines) {
    report(`body must stay under ${limits.skillBodyLines} lines: move detail into references`);
  }
  violations.push(...findNonEnglish(path, text));
  violations.push(...validateReferences(directory, body));
  return violations;
}

function validateReferences(directory: string, skillBody: string): Violation[] {
  const violations: Violation[] = [];
  for (const target of relativeLinks(skillBody)) {
    const linked = resolve(directory, target);
    if (!existsSync(linked)) {
      violations.push({ path: join(directory, "SKILL.md"), message: `broken link ${target}` });
      continue;
    }
    if (!linked.endsWith(".md") || statSync(linked).isDirectory()) {
      continue;
    }
    const text = readFileSync(linked, "utf8");
    const nested = relativeLinks(text).filter((link) => link.endsWith(".md"));
    if (nested.length > 0) {
      violations.push({
        path: linked,
        message: `references link one level deep from SKILL.md, found ${nested.join(", ")}`,
      });
    }
    if (lineCount(text) > limits.referenceLinesWithoutContents && !tableOfContents.test(text)) {
      violations.push({
        path: linked,
        message: `a reference over ${limits.referenceLinesWithoutContents} lines starts with ## Contents`,
      });
    }
    violations.push(...findNonEnglish(linked, text));
  }
  return violations;
}

export function validateAgent(path: string): Violation[] {
  const text = readFileSync(path, "utf8");
  const { frontmatter } = parseDocument(text);
  if (frontmatter === undefined) {
    return [{ path, message: "an agent file starts with valid yaml frontmatter" }];
  }
  const violations: Violation[] = [];
  const report = (message: string) => violations.push({ path, message });
  for (const key of Object.keys(frontmatter)) {
    if (!agentKeys.has(key)) {
      report(`frontmatter key ${key} is not one a plugin agent honors`);
    }
  }
  if (frontmatter["name"] !== basename(path, ".md")) {
    report("name must match the file name");
  }
  if (typeof frontmatter["description"] !== "string" || frontmatter["description"] === "") {
    report("an agent has a description that says when to delegate to it");
  }
  const model = frontmatter["model"];
  if (model !== undefined && (typeof model !== "string" || !agentModels.test(model))) {
    report(
      "model is a claude alias, a claude model id or inherit: other vendors run through flint",
    );
  }
  violations.push(...findNonEnglish(path, text));
  return violations;
}

function validateRule(path: string): Violation[] {
  const text = readFileSync(path, "utf8");
  const violations = findNonEnglish(path, text);
  if (lineCount(text) > limits.ruleLines) {
    violations.push({
      path,
      message: `a rule loads in every session: keep it under ${limits.ruleLines} lines`,
    });
  }
  return violations;
}

function listMarkdown(folder: string): string[] {
  return existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => name.endsWith(".md"))
        .map((name) => join(folder, name))
    : [];
}

export function validateToolkit(root: string): Violation[] {
  const skills = join(root, "skills");
  const skillFolders = existsSync(skills)
    ? readdirSync(skills)
        .map((name) => join(skills, name))
        .filter((folder) => statSync(folder).isDirectory())
    : [];
  return [
    ...skillFolders.flatMap(validateSkill),
    ...listMarkdown(join(root, "agents")).flatMap(validateAgent),
    ...listMarkdown(join(root, "rules")).flatMap(validateRule),
  ].map((violation) => ({ ...violation, path: relative(root, violation.path) }));
}
