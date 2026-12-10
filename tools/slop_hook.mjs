#!/usr/bin/env node
// Non-blocking editing hook wrapper for slop_check.mjs (Day 24, G10; Block SL1).
// Prints at most 5 findings for a changed file and ALWAYS exits 0 so editing is never blocked.
// Usage: node tools/slop_hook.mjs <changed-file>
import { existsSync, readFileSync } from "node:fs";
import { analyzeSource, formatHookOutput } from "./slop_check.mjs";

const file = process.argv[2];
if (file && existsSync(file)) {
  try {
    const findings = analyzeSource(readFileSync(file, "utf8"), file);
    const out = formatHookOutput(findings, 5);
    if (out) console.log(out);
  } catch {
    // Hook must never block an edit on parse or IO errors.
  }
}
process.exit(0);
