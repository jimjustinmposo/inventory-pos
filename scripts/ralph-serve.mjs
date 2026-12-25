#!/usr/bin/env node
/**
 * Start the Ralph RLM provider directly with Node.
 *
 * Workaround for @doeixd/opencode-ralph-rlm 0.4.3 on Windows: its `serve`
 * command spawns the provider with `shell: true`, which breaks when Node is
 * installed under "C:\Program Files\nodejs\node.exe". Launching the provider
 * entry directly avoids the shell entirely.
 *
 * Usage: pnpm run ralph:serve   (or: node scripts/ralph-serve.mjs)
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const entry = require.resolve("@doeixd/opencode-ralph-rlm/provider");
const port = process.env.RALPH_PROVIDER_PORT?.trim() || "8787";
const worktree = resolve(process.env.RALPH_WORKTREE?.trim() || process.cwd());
const opencodeUrl = process.env.OPENCODE_BASE_URL?.trim() || "http://127.0.0.1:4096";

const child = spawn("node", [entry], {
  stdio: "inherit",
  env: {
    ...process.env,
    RALPH_PROVIDER_PORT: port,
    RALPH_WORKTREE: worktree,
    OPENCODE_BASE_URL: opencodeUrl,
    NITRO_PORT: port,
    PORT: port,
    HOST: "127.0.0.1",
  },
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
