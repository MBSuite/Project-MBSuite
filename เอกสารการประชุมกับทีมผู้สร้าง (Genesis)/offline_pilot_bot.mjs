#!/usr/bin/env node
/**
 * Offline Pilot Bot (LOCAL / DISPOSABLE ONLY)
 * - Runs Playwright against a LOCAL module dev server.
 * - Simulates offline via browser context.setOffline(true) (works even if machine has internet).
 * - Collects evidence to offline-check-logs/offline-pilot-<ts>.{json,md}
 *
 * Usage:
 *   node "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_pilot_bot.mjs" --module retail --base-url http://localhost:4314
 * Options:
 *   --module retail|fnb|pharmacy|service|rental|hotel   (default: retail)
 *   --base-url http://localhost:PORT                     (required)
 *   --email ... --password ...                           (optional; defaults per module test env)
 *   --out-dir <dir>                                      (default: <this folder>/offline-check-logs)
 *
 * NOTE: This proves browser-offline behavior against the target URL only.
 * Real branch/offline install proof also requires local app+local DB and OFFLINE-PILOT-ACCEPTANCE-TEST.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const get = (k, d=null) => { const i=args.indexOf(`--${k}`); return i>=0 ? (args[i+1] ?? d) : d; };
const moduleName = (get('module','retail')||'retail').toLowerCase();
const baseUrl = get('base-url');
if (!baseUrl) { console.error('Missing --base-url (e.g. http://localhost:4314)'); process.exit(2); }
const outDir = get('out-dir', path.join(path.dirname(fileURLToPath(import.meta.url)), 'offline-check-logs'));
fs.mkdirSync(outDir, { recursive: true });
const ts = new Date().toISOString().replace(/[-:]/g,'').replace(/\..+/,'').replace('T','-');
const result = {
  generated_at: new Date().toISOString(),
  module: moduleName,
  base_url: baseUrl,
  mode: 'LOCAL_BROWSER_OFFLINE_SIMULATION',
  steps: [],
  notes: [
    'Browser offline simulated with Playwright context.setOffline(true).',
    'Does NOT prove real on-prem power-loss/sync/idempotency without local DB+sync stack.',
    'No secrets recorded.'
  ]
};

const defaults = {
  retail:   { email: get('email','g03-admin@test.local'), password: get('password','Test1234!'), login: '/login' },
  fnb:      { email: get('email','g03-admin@test.local'), password: get('password','Test1234!'), login: '/login' },
  pharmacy: { email: get('email','g03-admin@test.local'), password: get('password','Test1234!'), login: '/login' },
  service:  { email: get('email','g03-admin@test.local'), password: get('password','Test1234!'), login: '/login' },
  rental:   { email: get('email','g03-admin@test.local'), password: get('password','Test1234!'), login: '/login' },
  hotel:    { email: get('email','g03-admin@test.local'), password: get('password','Test1234!'), login: '/login' },
};
const cfg = defaults[moduleName] || defaults.retail;
cfg.email = get('email', cfg.email);
cfg.password = get('password', cfg.password);

function record(id, name, ok, detail) {
  const row = { id, name, ok: !!ok, detail: detail ?? null, at: new Date().toISOString() };
  result.steps.push(row);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${detail ? ' :: ' + detail : ''}`);
  return row;
}

async function safeText(locator) {
  try { return (await locator.first().textContent({ timeout: 1500 }))?.trim().slice(0,200) || ''; } catch { return ''; }
}

async function login(page) {
  await page.goto(baseUrl + cfg.login, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);
  const email = page.locator('input[type="email"], input[name="email"], input[type="text"]').first();
  const pass = page.locator('input[type="password"]').first();
  if (await email.count()) await email.fill(cfg.email);
  if (await pass.count()) await pass.fill(cfg.password);
  const btn = page.getByRole('button', { name: /เข้าสู่ระบบ|login|sign in/i }).first();
  if (await btn.count()) await btn.click();
  await page.waitForTimeout(3000);
  return !page.url().includes('/login');
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', e => consoleErrors.push(String(e).slice(0,200)));
  page.on('console', msg => { if (msg.type()==='error') consoleErrors.push(msg.text().slice(0,200)); });

  try {
    // OFF-00 precondition: app reachable online
    const res = await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(e => ({ err: String(e) }));
    record('OFF-00', 'app reachable (online)', res && !res.err && (res.status ? res.status() < 500 : true), res?.err || `status=${res?.status?.() ?? 'n/a'} url=${page.url()}`);

    const logged = await login(page).catch(e => { record('OFF-01a','login (online)',false,String(e)); return false; });
    if (result.steps.find(s=>s.id==='OFF-01a')==null) record('OFF-01a','login (online)', logged, `url=${page.url()}`);

    // capture an authenticated page while online
    await page.screenshot({ path: path.join(outDir, `offline-pilot-${ts}-${moduleName}-online.png`), fullPage: true }).catch(()=>{});

    // OFF-01: go offline then navigate/reload
    await context.setOffline(true);
    let offlineNavOk = false;
    try {
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });
      offlineNavOk = true;
    } catch (e) {
      record('OFF-01', 'reload page while browser offline', false, `reload failed: ${String(e).slice(0,180)}`);
    }
    if (!result.steps.find(s=>s.id==='OFF-01')) {
      const body = await safeText(page.locator('body'));
      record('OFF-01', 'reload page while browser offline', body.length > 20, `bodyLen=${body.length}`);
    }
    await page.screenshot({ path: path.join(outDir, `offline-pilot-${ts}-${moduleName}-offline-reload.png`), fullPage: true }).catch(()=>{});

    // OFF-02/03: attempt to open a create flow while offline (best-effort, module-specific)
    let createAttempt = { ok: false, detail: 'not attempted' };
    try {
      // try common nav links
      const link = page.locator('a[href*="new"], a[href*="create"], button:has-text("เพิ่ม"), button:has-text("สร้าง")').first();
      if (await link.count()) {
        await link.click({ timeout: 3000 });
        await page.waitForTimeout(1500);
        createAttempt = { ok: true, detail: `opened create-like UI while offline url=${page.url()}` };
      } else {
        createAttempt = { ok: false, detail: 'no create/new control visible while offline' };
      }
    } catch (e) {
      createAttempt = { ok: false, detail: `create navigation failed offline: ${String(e).slice(0,160)}` };
    }
    record('OFF-02', 'open create flow while offline (best-effort)', createAttempt.ok, createAttempt.detail);
    await page.screenshot({ path: path.join(outDir, `offline-pilot-${ts}-${moduleName}-offline-create.png`), fullPage: true }).catch(()=>{});

    // OFF-05: back online
    await context.setOffline(false);
    let backOnline = false;
    try {
      await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
      backOnline = (await page.locator('body').textContent())?.length > 20;
    } catch (e) {
      record('OFF-05', 'recover after going back online', false, String(e).slice(0,180));
    }
    if (!result.steps.find(s=>s.id==='OFF-05')) record('OFF-05', 'recover after going back online', backOnline, `url=${page.url()}`);
    await page.screenshot({ path: path.join(outDir, `offline-pilot-${ts}-${moduleName}-back-online.png`), fullPage: true }).catch(()=>{});

    // OFF-08: limitation note (informational)
    record('OFF-08', 'limitation disclosure (informational)', true, 'This bot only simulates browser offline. It does NOT test power loss, local DB durability, or sync/idempotency/conflict. Use OFFLINE-PILOT-ACCEPTANCE-TEST.md for real on-prem pilot.');

    result.console_errors = consoleErrors.slice(0,20);
    result.summary = {
      pass: result.steps.filter(s=>s.ok).length,
      fail: result.steps.filter(s=>!s.ok).length,
      total: result.steps.length
    };
  } finally {
    await context.close().catch(()=>{});
    await browser.close().catch(()=>{});
  }

  const jsonPath = path.join(outDir, `offline-pilot-${ts}-${moduleName}.json`);
  const mdPath = path.join(outDir, `offline-pilot-${ts}-${moduleName}.md`);
  fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2));
  const md = [
    `# Offline Pilot Bot Report`,
    ``,
    `- Generated: ${result.generated_at}`,
    `- Module: ${moduleName}`,
    `- Base URL: ${baseUrl}`,
    `- Mode: ${result.mode}`,
    `- Summary: PASS ${result.summary.pass} / FAIL ${result.summary.fail} / TOTAL ${result.summary.total}`,
    ``,
    `## Steps`,
    ...result.steps.map(s => `- ${s.ok?'PASS':'FAIL'} ${s.id} ${s.name}${s.detail?` — ${s.detail}`:''}`),
    ``,
    `## Notes`,
    ...result.notes.map(n=>`- ${n}`),
    `- Console errors captured: ${result.console_errors?.length || 0}`,
    ``,
    `## Evidence files`,
    `- ${path.basename(jsonPath)}`,
    `- screenshots: offline-pilot-${ts}-${moduleName}-*.png (if created)`,
  ].join('\n');
  fs.writeFileSync(mdPath, md);
  console.log(`WROTE ${mdPath}`);
  console.log(`WROTE ${jsonPath}`);
  if (result.summary.fail > 0) process.exit(1);
}

main().catch(e => { console.error(e); process.exit(1); });
