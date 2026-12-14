import type { RunnerName } from "../configuration.ts";
import { claude } from "./claude.ts";
import { codex } from "./codex.ts";
import { opencode } from "./opencode.ts";
import type { Runner } from "./runner.ts";

export const runners: Record<RunnerName, Runner> = { opencode, codex, claude };
