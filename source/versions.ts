import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { flintRoot } from "./configuration.ts";

interface Registry {
  kind: "npm" | "crates";
  package: string;
}

interface Tool {
  name: string;
  category: string;
  repository: string;
  version: string;
  purpose: string;
  replaces: string;
  evidence?: string;
  source?: string;
  pick?: string;
  registry?: Registry;
  language?: string;
}

export interface Catalog {
  checked: string;
  tools: Tool[];
}

export interface Comparison {
  name: string;
  pinned: string;
  latest: string | undefined;
}

const catalogPath = join(flintRoot, "skills", "toolchain", "assets", "tools.json");
const referencePath = join(flintRoot, "skills", "toolchain", "references", "tools.md");

const versionPattern = /\d+(\.\d+)+(-[0-9A-Za-z.]+)?/;

const categoryTitles: Record<string, string> = {
  javascript: "JavaScript and TypeScript",
  python: "Python",
  rust: "Rust workflow",
  hygiene: "Repository and CI hygiene",
  cli: "Command line",
  agents: "Agents",
};

export function normalizeVersion(tag: string): string | undefined {
  return versionPattern.exec(tag)?.[0];
}

export function readCatalog(): Catalog {
  return JSON.parse(readFileSync(catalogPath, "utf8")) as Catalog;
}

async function githubLatest(repository: string): Promise<string | undefined> {
  const child = Bun.spawn(
    ["gh", "api", `repos/${repository}/releases/latest`, "--jq", ".tag_name"],
    {
      stdout: "pipe",
      stderr: "ignore",
    },
  );
  const output = await new Response(child.stdout).text();
  if ((await child.exited) === 0) {
    return normalizeVersion(output.trim());
  }
  const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`);
  if (!response.ok) {
    return undefined;
  }
  const release = (await response.json()) as { tag_name?: string };
  return normalizeVersion(release.tag_name ?? "");
}

async function registryLatest(registry: Registry): Promise<string | undefined> {
  if (registry.kind === "npm") {
    const response = await fetch(`https://registry.npmjs.org/${registry.package}/latest`);
    return response.ok ? ((await response.json()) as { version?: string }).version : undefined;
  }
  const response = await fetch(`https://crates.io/api/v1/crates/${registry.package}`, {
    headers: { "User-Agent": "flint-versions" },
  });
  if (!response.ok) {
    return undefined;
  }
  const crate = (await response.json()) as { crate?: { max_stable_version?: string } };
  return crate.crate?.max_stable_version;
}

function latestVersion(tool: Tool): Promise<string | undefined> {
  return tool.registry === undefined
    ? githubLatest(tool.repository)
    : registryLatest(tool.registry);
}

export async function compareCatalog(catalog: Catalog): Promise<Comparison[]> {
  return Promise.all(
    catalog.tools.map(async (tool) => ({
      name: tool.name,
      pinned: tool.version,
      latest: await latestVersion(tool).catch(() => undefined),
    })),
  );
}

export function pinnedInMise(path: string): Record<string, string> {
  if (!existsSync(path)) {
    return {};
  }
  const parsed = Bun.TOML.parse(readFileSync(path, "utf8")) as { tools?: Record<string, unknown> };
  const pinned: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed.tools ?? {})) {
    const name = key.split(/[:/]/).at(-1) ?? key;
    if (typeof value === "string") {
      pinned[name] = value;
    }
  }
  return pinned;
}

export function isOutdated(comparison: Comparison): boolean {
  return comparison.latest !== undefined && comparison.latest !== comparison.pinned;
}

export function renderReference(catalog: Catalog): string {
  const lines = [
    "# Curated tools",
    "",
    `Versions checked on ${catalog.checked}. Generated from \`assets/tools.json\` by \`flint versions --write\`; never edit by hand.`,
    "Numbers are each project's own benchmark claims; the source column links them.",
    "",
    "## Contents",
    "",
    ...Object.entries(categoryTitles).map(
      ([category, title]) =>
        `- ${title} (${catalog.tools.filter((tool) => tool.category === category).length})`,
    ),
  ];
  for (const [category, title] of Object.entries(categoryTitles)) {
    const tools = catalog.tools.filter((tool) => tool.category === category);
    lines.push(
      "",
      `## ${title}`,
      "",
      "| Tool | Version | Default for | Purpose | Replaces | Evidence |",
      "| --- | --- | --- | --- | --- | --- |",
    );
    for (const tool of tools) {
      const language = tool.language === undefined ? "" : ` (${tool.language})`;
      const evidence =
        tool.evidence === undefined
          ? ""
          : tool.source === undefined || tool.source === ""
            ? tool.evidence
            : `[${tool.evidence}](${tool.source})`;
      lines.push(
        `| [${tool.name}](https://github.com/${tool.repository})${language} | ${tool.version} | ${tool.pick ?? ""} | ${tool.purpose} | ${tool.replaces} | ${evidence} |`,
      );
    }
  }
  return `${lines.join("\n")}\n`;
}

export function writeCatalog(
  catalog: Catalog,
  comparisons: readonly Comparison[],
  today: string,
): Catalog {
  const latestByName = new Map(
    comparisons.map((comparison) => [comparison.name, comparison.latest]),
  );
  const updated: Catalog = {
    checked: today,
    tools: catalog.tools.map((tool) => ({
      ...tool,
      version: latestByName.get(tool.name) ?? tool.version,
    })),
  };
  writeFileSync(catalogPath, `${JSON.stringify(updated, null, 2)}\n`);
  writeFileSync(referencePath, renderReference(updated));
  return updated;
}
