#!/usr/bin/env node
/**
 * G0-4 combined runner (LOCAL/DISPOSABLE ONLY).
 * Runs: regressions + forced-state users matrix + banner-check (outside /staff/users) + rental load-failure.
 * Requires: disposable postgres (127.0.0.1:54329), temp app dirs under /tmp/opencode/*-g03, mock-mba on :5999, playwright chromium.
 *
 * Usage:
 *   node Developer-Team/dev-queue/g0-4/run-g0-4-all.mjs            # full
 *   node Developer-Team/dev-queue/g0-4/run-g0-4-all.mjs --quick    # regressions + banner-check only
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const quick = process.argv.includes("--quick");
const py = "python3";
const runCase = path.join(root, "Developer-Team/dev-queue/g0-4/run-case.py");
const regs = path.join(root, "Developer-Team/dev-queue/g0-4/run-regressions.mjs");
const logPath = path.join(root, "Developer-Team/dev-queue/g0-4", `run-all-${Date.now()}.log`);
const results = [];

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", cwd: root, timeout: opts.timeout || 300000, env: { ...process.env, ...(opts.env || {}) } });
  const out = (r.stdout || "") + (r.stderr || "");
  return { ok: r.status === 0, status: r.status, out };
}

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const line = `${ok ? "✅" : "❌"} ${name}${detail ? " — " + detail : ""}`;
  console.log(line);
  fs.appendFileSync(logPath, line + "\n");
}

fs.writeFileSync(logPath, `G0-4 combined run ${new Date().toISOString()} quick=${quick}\n\n`);
console.log(`Log: ${logPath}`);

// 1) regressions
{
  const r = run("node", [regs], { timeout: 120000 });
  const m = r.out.match(/Result: (\d+) passed, (\d+) failed/);
  record("regressions", r.ok && m && m[2] === "0", m ? m[0] : `exit=${r.status}`);
  fs.appendFileSync(logPath, r.out + "\n");
}

const modules = ["pharmacy", "retail", "hotel", "service", "rental", "fnb"];

// 2) banner-check outside /staff/users (expired-label state)
for (const m of modules) {
  const r = run(py, [runCase, m, "banner-check", "TEST-EXPIRED-LABEL"], { timeout: 300000 });
  const last = r.out.trim().split("\n").slice(-2).join(" | ");
  record(`${m} banner-check (outside /staff/users)`, r.ok && /✅/.test(r.out), last);
  fs.appendFileSync(logPath, `\n--- ${m} banner-check ---\n${r.out}\n`);
}

// 2b) action-level mutation checks outside /staff/users (expired-label/read-only state)
for (const m of modules) {
  const r = run(py, [runCase, m, "action-check", "TEST-EXPIRED-LABEL"], { timeout: 300000 });
  const last = r.out.trim().split("\n").slice(-3).join(" | ");
  record(`${m} action-check (outside /staff/users)`, r.ok && /✅/.test(r.out), last);
  fs.appendFileSync(logPath, `\n--- ${m} action-check ---\n${r.out}\n`);
}

if (!quick) {
  // 3) forced-state users matrix
  const cases = [
    ["quota-full", "TEST-VALID"],        // valid license, max_users=2, DB trimmed to 2 users => quota full
    ["read-only", "TEST-READONLY"],       // unknown key => mock returns invalid => read-only mode
    ["expired-label", "TEST-EXPIRED-LABEL"],
    ["quota-upgrade", "TEST-UPGRADE-3"],
  ];
  for (const m of modules) {
    for (const [c, key] of cases) {
      const r = run(py, [runCase, m, c, key], { timeout: 300000 });
      const last = r.out.trim().split("\n").slice(-2).join(" | ");
      record(`${m} users ${c}`, r.ok && /✅/.test(r.out), last);
      fs.appendFileSync(logPath, `\n--- ${m} ${c} ---\n${r.out}\n`);
    }
  }
  // 4) rental load-failure (local)
  {
    const r = run(py, [runCase, "rental", "load-failure", "TEST-VALID"], { timeout: 300000 });
    const last = r.out.trim().split("\n").slice(-2).join(" | ");
    record("rental load-failure (/staff/rents)", r.ok && /✅/.test(r.out), last);
    fs.appendFileSync(logPath, `\n--- rental load-failure ---\n${r.out}\n`);
  }
}

const passed = results.filter(r => r.ok).length;
const failed = results.filter(r => !r.ok).length;
const summary = `\nSUMMARY: ${passed} passed, ${failed} failed, ${results.length} total`;
console.log(summary);
fs.appendFileSync(logPath, summary + "\n");
process.exit(failed ? 1 : 0);
