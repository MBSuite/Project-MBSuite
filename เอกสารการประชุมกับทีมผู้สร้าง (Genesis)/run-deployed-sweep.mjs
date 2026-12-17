#!/usr/bin/env node
/**
 * Deployed login preflight (READ-ONLY login + nav fetch). No secrets printed.
 * Run from npx playwright cache so 'playwright' resolves:
 *   cd /home/neon13/.npm/_npx/e41f203b7505f1fb && \
 *   PW_EXECUTABLE_PATH=/home/neon13/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell \
 *   ONLY=core,hotel,fnb,retail,service,rental,pharmacy \
 *   node "/home/neon13/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/run-deployed-sweep.mjs"
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  try {
    ({ chromium } = require("/home/neon13/.npm/_npx/e41f203b7505f1fb/node_modules/playwright"));
  } catch {
    const mod = await import("file:///home/neon13/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs");
    chromium = mod.chromium;
  }
}

const ROOT = "/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS";
const outDir = "/home/neon13/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs";
mkdirSync(outDir, { recursive: true });
const ts = new Date().toISOString().replace(/[-:]/g,'').replace(/\..+/,'').replace('T','-');

function envFile(p) {
  const out = {};
  if (!existsSync(p)) return out;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^"|"$/g, "");
  }
  return out;
}
function zippedAdminPairs(modDir) {
  const out = [];
  for (const f of [`${ROOT}/${modDir}/.env.local`, `${ROOT}/${modDir}/.env`]) {
    if (!existsSync(f)) continue;
    const users = [], passes = [];
    for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!m) continue;
      const v = m[2].trim().replace(/^"|"$/g, "");
      if (m[1] === "USER_ADMIN") users.push(v);
      if (m[1] === "PASS_ADMIN") passes.push(v);
    }
    for (let i = 0; i < Math.min(users.length, passes.length); i++) out.push({ email: users[i], password: users[i] ? passes[i] : "", shopCode: "" });
  }
  return out;
}
function credentialsFor(mod) {
  const primary = envFile(`${ROOT}/${mod.dir}/.env.local`);
  const fallback = envFile(`${ROOT}/${mod.dir}/.env`);
  const e = { ...fallback, ...primary };
  const cands = [];
  if (e.CUSTOMER_EMAIL && e.CUSTOMER_PASSWORD) cands.push({ email: e.CUSTOMER_EMAIL, password: e.CUSTOMER_PASSWORD, shopCode: e.CUSTOMER_CODE || e.TEST_QA_SHOP_CODE || "" });
  cands.push(...zippedAdminPairs(mod.dir));
  if (e.ADMIN_EMAIL && e.ADMIN_PASSWORD) cands.push({ email: e.ADMIN_EMAIL, password: e.ADMIN_PASSWORD, shopCode: e.TEST_QA_SHOP_CODE || "" });
  if (e.SEED_ADMIN_EMAIL && e.SEED_ADMIN_PASSWORD) cands.push({ email: e.SEED_ADMIN_EMAIL, password: e.SEED_ADMIN_PASSWORD, shopCode: e.TEST_QA_SHOP_CODE || "" });
  if (e.TEST_QA_OWNER_EMAIL && e.TEST_QA_OWNER_PASSWORD) cands.push({ email: e.TEST_QA_OWNER_EMAIL, password: e.TEST_QA_OWNER_PASSWORD, shopCode: e.TEST_QA_SHOP_CODE || "" });
  const seen = new Set();
  return cands.filter(c => c.email && c.password && !seen.has(c.email) && seen.add(c.email));
}
async function login(page, mod, cred) {
  await page.goto(`${mod.url}/login`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(1200);
  const email = page.locator('input[type="email"], input[name="email"]').first();
  if (await email.count() === 0) return { ok: false, reason: "no-email-field" };
  await email.fill(cred.email);
  await page.locator('input[type="password"]').first().fill(cred.password);
  if (cred.shopCode) {
    const shop = page.locator('input[name="shopCode"], input[placeholder*="รหัสร้าน"], input[placeholder*="shop" i]').first();
    if (await shop.count()) await shop.fill(cred.shopCode);
  }
  await page.getByRole("button", { name: /login|เข้าสู่ระบบ|sign in/i }).first().click().catch(() => null);
  await page.waitForTimeout(2500);
  return { ok: !page.url().includes("/login"), reason: page.url() };
}

const all = [
  { name: "FNB", url: "https://micro-business-fnb.vercel.app", dir: "Micro-Business-FNB" },
  { name: "Retail", url: "https://micro-business-retail.vercel.app", dir: "Micro-Business-Retail" },
  { name: "Service", url: "https://micro-business-service.vercel.app", dir: "Micro-Business-Service" },
  { name: "Rental", url: "https://micro-business-rental.vercel.app", dir: "Micro-Business-Rental" },
  { name: "Pharmacy", url: "https://micro-business-pharmacy.vercel.app", dir: "Micro-Business-Pharmacy" },
  { name: "Core", url: "https://micro-business-suite.vercel.app", dir: "Micro-Business-Suite" },
  { name: "Hotel", url: "https://micro-business-hotel.vercel.app", dir: "Micro-Business-Hotel" },
];
const only = (process.env.ONLY || "").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
const targets = only.length ? all.filter(t=>only.includes(t.name.toLowerCase())) : all;

const report = { generated_at: new Date().toISOString(), mode: 'DEPLOYED_READ_ONLY_LOGIN_PREFLIGHT', results: [] };
const browser = await chromium.launch({ executablePath: process.env.PW_EXECUTABLE_PATH, headless: true });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
for (const mod of targets) {
  const page = await context.newPage();
  const errs = [];
  page.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  page.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 150)); });
  const creds = credentialsFor(mod);
  const row = { name: mod.name, url: mod.url, creds_found: creds.length, login_ok: false, logged_in_as: null, nav_checks: [], console_errors: 0, note: null };
  console.log(`\n=== ${mod.name} (${mod.url}) creds=${creds.length} ===`);
  let logged = null;
  for (const cred of creds) {
    try {
      const r = await login(page, mod, cred);
      console.log(`  try ${cred.email} shop=${cred.shopCode||'-'} => ${r.ok?'OK':'FAIL'} ${r.reason}`);
      if (r.ok) { logged = cred.email; break; }
    } catch (e) {
      console.log(`  try ${cred.email} => ERROR ${String(e).slice(0,120)}`);
      row.note = String(e).slice(0,200);
    }
  }
  row.login_ok = !!logged;
  row.logged_in_as = logged ? '(redacted-email-matched)' : null;
  if (logged) {
    await page.screenshot({ path: path.join(outDir, `deployed-login-${ts}-${mod.name.toLowerCase()}.png`), fullPage:true }).catch(()=>{});
    const links = await page.$$eval("a[href]", as => as.map(a=>a.getAttribute("href")||"").filter(Boolean));
    const same = [...new Set(links.filter(h => h.startsWith("/") && !h.startsWith("//") && !h.startsWith("/login")).map(h => h.split("#")[0]))].slice(0,10);
    for (const href of same) {
      try {
        const res = await page.goto(`${mod.url}${href}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
        const status = res?.status?.() ?? 0;
        const body = await page.content();
        const has404 = /404|not found/i.test(body.slice(0, 2000));
        row.nav_checks.push({ href, status, ok: status < 400 && !has404 });
        console.log(`  nav ${href} => ${status}${has404?' (404 text)':''}`);
      } catch (e) {
        row.nav_checks.push({ href, status: 0, ok: false, error: String(e).slice(0,120) });
        console.log(`  nav ${href} => ERROR`);
      }
    }
  } else {
    await page.screenshot({ path: path.join(outDir, `deployed-login-failed-${ts}-${mod.name.toLowerCase()}.png`), fullPage:true }).catch(()=>{});
  }
  row.console_errors = errs.length;
  report.results.push(row);
  await page.close();
}
await context.close();
await browser.close();
const jsonPath = path.join(outDir, `deployed-login-preflight-${ts}.json`);
const mdPath = path.join(outDir, `deployed-login-preflight-${ts}.md`);
writeFileSync(jsonPath, JSON.stringify(report, null, 2));
const md = ['# Deployed Login Preflight (read-only)', '', `- Generated: ${report.generated_at}`, `- Mode: ${report.mode}`, '',
  ...report.results.map(r => `## ${r.name}\n- URL: ${r.url}\n- creds found: ${r.creds_found}\n- login: ${r.login_ok ? 'PASS' : 'FAIL'}\n- nav checks: ${r.nav_checks.map(n=>`${n.href}:${n.status}${n.ok?'':' FAIL'}`).join(', ') || '(none)'}\n- console errors: ${r.console_errors}\n- note: ${r.note || '-'}\n`),
  '## Notes', '- No passwords/secrets recorded.', '- PASS login means a known local test account could sign in; it does not prove full business flow.', '- FAIL may mean wrong/stale credentials, env mismatch, or network issue.'
].join('\n');
writeFileSync(mdPath, md);
console.log(`\nWROTE ${mdPath}`);
console.log(`WROTE ${jsonPath}`);
