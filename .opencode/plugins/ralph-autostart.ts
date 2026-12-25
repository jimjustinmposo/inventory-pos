/**
 * Ralph provider auto-start.
 *
 * Starts the Ralph provider when OpenCode loads so you don't have to run it by
 * hand. Idempotent — the provider refuses to bind a port that already has a
 * Ralph provider. Disable with RALPH_AUTOSTART=0 (or delete this file).
 * Provider logs go to <tmp>/opencode-ralph-rlm/provider.log.
 *
 * NOTE (Windows fix): the upstream 0.4.3 CLI spawns the provider with
 * `shell: true`, which breaks when Node is installed under "C:\Program Files".
 * This plugin launches the provider entry directly with `node` (no shell).
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { openSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const RalphAutostartPlugin = async (ctx) => {
  const flag = (process.env.RALPH_AUTOSTART ?? "").trim().toLowerCase();
  if (flag === "0" || flag === "false" || flag === "no") return {};
  try {
    const entry = createRequire(import.meta.url).resolve("@doeixd/opencode-ralph-rlm/provider");
    const port = process.env.RALPH_PROVIDER_PORT?.trim() || "8787";
    const wt = ctx?.worktree && ctx.worktree !== "/" ? ctx.worktree : process.cwd();
    const logDir = join(tmpdir(), "opencode-ralph-rlm");
    try { mkdirSync(logDir, { recursive: true }); } catch {}
    const out = openSync(join(logDir, "provider.log"), "a");
    // Launch with `node` (NOT process.execPath — that is the opencode binary here)
    // and pipe stdio to a file (NOT "ignore" — a detached child with ignored
    // stdio is killed on Windows). detached + unref lets the provider outlive
    // OpenCode and be reused on the next launch. windowsHide stops a console
    // window from popping up on Windows.
    const child = spawn("node", [entry], {
      detached: true,
      stdio: ["ignore", out, out],
      windowsHide: true,
      env: {
        ...process.env,
        RALPH_PROVIDER_PORT: port,
        RALPH_WORKTREE: wt,
        OPENCODE_BASE_URL: process.env.OPENCODE_BASE_URL?.trim() || "http://127.0.0.1:4096",
        NITRO_PORT: port,
        PORT: port,
        HOST: "127.0.0.1",
      },
    });
    child.unref();
  } catch {
    // best-effort — provider can still be started with `pnpm run ralph:serve`
  }
  return {};
};

export default RalphAutostartPlugin;
