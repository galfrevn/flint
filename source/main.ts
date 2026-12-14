import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { flintRoot, loadConfiguration } from "./configuration.ts";
import { install } from "./install.ts";
import { Ledger, stateDirectory, summarize } from "./ledger.ts";
import { scaffold } from "./scaffold.ts";
import {
  commitsSince,
  execute,
  prepareWorktree,
  removeWorktree,
  repositoryRootOf,
  reviewerPrompt,
  workerPrompt,
} from "./swarm.ts";
import { validateToolkit } from "./validate.ts";
import { compareCatalog, isOutdated, pinnedInMise, readCatalog, writeCatalog } from "./versions.ts";

const usage = `flint: personal agent toolkit

  flint configuration                       merged configuration and the files it came from
  flint run <role> <brief> [--directory D]  run one role on a brief file, here or in D
  flint worker <slice> <brief> [--role R] [--base B]
                                            run a worker in its own worktree and branch swarm/<slice>
  flint review <slice> [brief] [--role R] [--base B]
                                            read-only review of swarm/<slice>, with an optional extra brief
  flint ledger                              spend so far in this repository
  flint cleanup <slice>                     remove the worktree, and the branch once merged
  flint init [--directory D] [--force]      copy the lint, hook and CI setup into a repository
  flint validate [--directory D]            check skills, agents and rules against the spec
  flint versions [--write] [--check]        compare the curated tools and mise.toml with the latest releases
  flint install [--dry-run]                 link rules, skills and this command for every agent`;

const { values: options, positionals } = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: {
    directory: { type: "string" },
    role: { type: "string" },
    base: { type: "string", default: "main" },
    force: { type: "boolean", default: false },
    write: { type: "boolean", default: false },
    check: { type: "boolean", default: false },
    "dry-run": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

const [command, ...rest] = positionals;
const workingDirectory = resolve(options.directory ?? process.cwd());

function required(value: string | undefined, name: string): string {
  if (value === undefined) {
    throw new Error(`missing <${name}>\n\n${usage}`);
  }
  return value;
}

function projectRoot(): string | undefined {
  try {
    return repositoryRootOf(workingDirectory);
  } catch {
    return undefined;
  }
}

async function main(): Promise<number> {
  if (command === undefined || options.help) {
    console.log(usage);
    return 0;
  }
  const { configuration, sources } = loadConfiguration(projectRoot());

  if (command === "configuration") {
    console.log(JSON.stringify({ sources, ...configuration }, null, 2));
    return 0;
  }

  if (command === "run") {
    const roleName = required(rest[0], "role");
    const brief = readFileSync(required(rest[1], "brief"), "utf8");
    const repositoryRoot = repositoryRootOf(workingDirectory);
    const outcome = await execute(configuration, repositoryRoot, {
      kind: "run",
      slice: "run",
      roleName,
      directory: workingDirectory,
      prompt: brief,
    });
    console.log(
      `role: ${roleName}  model: ${outcome.role.model}  cost: $${outcome.cost.toFixed(4)}`,
    );
    console.log(outcome.text);
    return 0;
  }

  if (command === "worker") {
    const slice = required(rest[0], "slice");
    const brief = readFileSync(required(rest[1], "brief"), "utf8");
    const roleName = options.role ?? "worker";
    const repositoryRoot = repositoryRootOf(workingDirectory);
    const tree = prepareWorktree(repositoryRoot, slice, options.base);
    const outcome = await execute(configuration, repositoryRoot, {
      kind: "worker",
      slice,
      roleName,
      directory: tree,
      prompt: workerPrompt(brief),
    });
    const spent = new Ledger(stateDirectory(repositoryRoot)).spent();
    console.log(`slice: ${slice}  branch: swarm/${slice}  tree: ${tree}`);
    console.log(
      `role: ${roleName}  model: ${outcome.role.model}  cost: $${outcome.cost.toFixed(4)}  total: $${spent.toFixed(4)} / $${configuration.budget}`,
    );
    console.log(`commits:\n${commitsSince(tree, options.base) || "(none)"}`);
    console.log(`--- report\n${outcome.text}`);
    return 0;
  }

  if (command === "review") {
    const slice = required(rest[0], "slice");
    const roleName = options.role ?? "reviewer";
    const repositoryRoot = repositoryRootOf(workingDirectory);
    const tree = prepareWorktree(repositoryRoot, slice, options.base);
    const outcome = await execute(configuration, repositoryRoot, {
      kind: "review",
      slice,
      roleName,
      directory: tree,
      prompt: reviewerPrompt(
        options.base,
        rest[1] === undefined ? "" : readFileSync(rest[1], "utf8"),
      ),
    });
    console.log(
      `review: ${slice}  role: ${roleName}  model: ${outcome.role.model}  cost: $${outcome.cost.toFixed(4)}`,
    );
    console.log(outcome.text);
    return 0;
  }

  if (command === "ledger") {
    const ledger = new Ledger(stateDirectory(repositoryRootOf(workingDirectory)));
    console.log(`spent: $${ledger.spent().toFixed(4)} of $${configuration.budget}`);
    for (const line of summarize(ledger.entries())) {
      console.log(`  ${line}`);
    }
    return 0;
  }

  if (command === "cleanup") {
    console.log(removeWorktree(repositoryRootOf(workingDirectory), required(rest[0], "slice")));
    return 0;
  }

  if (command === "init") {
    const report = scaffold(workingDirectory, options.force);
    for (const path of report.created) {
      console.log(`created ${path}`);
    }
    for (const path of report.skipped) {
      console.log(`kept ${path} (use --force to replace)`);
    }
    for (const note of report.notes) {
      console.log(`note: ${note}`);
    }
    console.log(
      "next: mise install && bun add -d oxlint oxfmt knip typescript @types/bun && prek install",
    );
    return 0;
  }

  if (command === "validate") {
    const root = options.directory === undefined ? flintRoot : workingDirectory;
    const violations = validateToolkit(root);
    for (const violation of violations) {
      console.error(`${violation.path}: ${violation.message}`);
    }
    return violations.length === 0 ? 0 : 1;
  }

  if (command === "versions") {
    const catalog = readCatalog();
    const comparisons = await compareCatalog(catalog);
    const latestByName = new Map(
      comparisons.map((comparison) => [comparison.name, comparison.latest]),
    );
    const outdated = comparisons.filter(isOutdated);
    for (const comparison of outdated) {
      console.log(
        `catalog  ${comparison.name.padEnd(22)} ${comparison.pinned} -> ${comparison.latest}`,
      );
    }
    for (const comparison of comparisons.filter((candidate) => candidate.latest === undefined)) {
      console.log(`catalog  ${comparison.name.padEnd(22)} could not read the latest release`);
    }
    const root = projectRoot();
    const pinned = root === undefined ? {} : pinnedInMise(resolve(root, "mise.toml"));
    for (const [name, version] of Object.entries(pinned)) {
      const latest = latestByName.get(name);
      if (latest !== undefined && latest !== version) {
        console.log(`mise.toml ${name.padEnd(21)} ${version} -> ${latest}`);
      }
    }
    if (options.write) {
      writeCatalog(catalog, comparisons, new Date().toISOString().slice(0, 10));
      console.log("wrote tools.json and references/tools.md");
    }
    if (outdated.length === 0) {
      console.log(`all ${comparisons.length} curated tools are current`);
    }
    return options.check && outdated.length > 0 ? 1 : 0;
  }

  if (command === "install") {
    for (const line of install(options["dry-run"])) {
      console.log(line);
    }
    return 0;
  }

  console.error(`unknown command ${command}\n\n${usage}`);
  return 1;
}

try {
  process.exit(await main());
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
