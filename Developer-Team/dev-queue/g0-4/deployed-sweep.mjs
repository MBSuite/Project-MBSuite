// Deployed pre-flight sweep (READ-ONLY): login with QA test accounts from
// local .env files (never printed), collect same-origin nav links, fetch
// each and report >=400. Also captures console/page errors.
import { readFileSync, existsSync } from "node:fs";
import { chromium } from "playwright";

const ROOT = "/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS";
function envFile(path) {
  const out = {};
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^"|"$/g, "");
  }
  return out;
}
function zippedAdminPairs(modDir) {
  // Some .env.local files repeat USER_ADMIN/PASS_ADMIN keys (several
  // accounts appended over time). Zip them in file order; first pair wins.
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
    for (let i = 0; i < Math.min(users.length, passes.length); i++) {
      if (users[i] && passes[i]) out.push({ email: users[i], password: passes[i], code: "" });
    }
  }
  return out;
}
function credGroups(modDir) {
  const files = [envFile(`${ROOT}/${modDir}/.env.local`), envFile(`${ROOT}/${modDir}/.env`)];
  const defs = [
    ["TEST_QA_OWNER_EMAIL", "TEST_QA_OWNER_PASSWORD", "TEST_QA_SHOP_CODE"],
    ["CUSTOMER_EMAIL", "CUSTOMER_PASSWORD", "CUSTOMER_CODE"],
    ["ADMIN_EMAIL", "ADMIN_PASSWORD", "VERIFY_SHOP_CODE"],
    ["VERIFY_EMAIL", "VERIFY_PASSWORD", "VERIFY_SHOP_CODE"],
    ["TEST_OWNER_EMAIL", "TEST_OWNER_PASSWORD", "TEST_SHOP_CODE"],
    ["TEST_ADMIN_EMAIL", "TEST_ADMIN_PASSWORD", "TEST_SHOP_CODE"],
    ["QA_NEW_EMAIL", "QA_NEW_PASSWORD", "QA_NEW_SHOP_CODE"],
    ["SEED_ADMIN_EMAIL", "SEED_ADMIN_PASSWORD", ""],
    ["TEST_USER_ADMIN", "TEST_PASS_ADMIN", "TEST_QA_SHOP_CODE"],
    ["EXAMPLE_USERNAME", "EXAMPLE_PASSWORD", "EXAMPLE_SHOP_CODE"],
    ["EXAMPLE_USERNAME_2", "EXAMPLE_PASSWORD_2", "EXAMPLE_SHOP_CODE_2"],
    ["AUDIT_USERNAME", "AUDIT_PASSWORD", "AUDIT_SHOP_CODE"],
    ["USER_ADMIN", "PASS_ADMIN", ""],
  ];
  const out = [];
  const seen = new Set();
  for (const f of files) {
    for (const [e, p, c] of defs) {
      if (f[e] && f[p]) {
        const key = f[e] + "|" + (c ? f[c] || "" : "");
        if (!seen.has(key)) { seen.add(key); out.push({ email: f[e], password: f[p], code: (c && f[c]) || "" }); }
      }
    }
  }
  return [...zippedAdminPairs(modDir), ...out].slice(0, 8);
}
const APPS = [
  { name: "core", base: "https://micro-business-suite.vercel.app", loginPath: "/login", mod: "Micro-Business-Suite" },
  { name: "fnb", base: "https://micro-business-fnb.vercel.app", loginPath: "/login", mod: "Micro-Business-FNB" },
  { name: "retail", base: "https://micro-business-retail.vercel.app", loginPath: "/login", mod: "Micro-Business-Retail" },
  { name: "hotel", base: "https://micro-business-hotel.vercel.app", loginPath: "/login", mod: "Micro-Business-Hotel" },
  { name: "pharmacy", base: "https://micro-business-pharmacy.vercel.app", loginPath: "/owner/login", mod: "Micro-Business-Pharmacy" },
  { name: "service", base: "https://micro-business-service.vercel.app", loginPath: "/login", mod: "Micro-Business-Service" },
  { name: "rental", base: "https://micro-business-rental.vercel.app", loginPath: "/login", mod: "Micro-Business-Rental" },
];
const only = (process.env.ONLY || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const targets = only.length ? APPS.filter((a) => only.includes(a.name)) : APPS;

async function tryLogin(page, app, credsList) {
  for (const creds of credsList) {
    await page.goto(app.base + app.loginPath, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(4000);
    if (!page.url().includes("/login")) return true;
    let emailBox = page.getByRole("textbox", { name: /อีเมล|ชื่อผู้ใช้|username|email/i }).first();
    if (!(await emailBox.count())) emailBox = page.locator('input[type="text"], input[type="email"]').first();
    if (!(await emailBox.count())) continue;
    await emailBox.fill(creds.email);
    const passBox = page.locator('input[type="password"]').first();
    if (await passBox.count()) await passBox.fill(creds.password);
    if (creds.code) {
      const codeBox = page.getByRole("textbox", { name: /รหัส(?!ผ่าน)|shop|hotel/i }).first();
      if (await codeBox.count()) await codeBox.fill(creds.code);
    }
    const btn = page.getByRole("button", { name: /เข้าสู่ระบบ|เข้าสู่|login|sign in/i }).first();
    if (!(await btn.count())) continue;
    await btn.click();
    await page.waitForTimeout(6500);
    if (!page.url().includes("/login")) return true;
  }
  return false;
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.PW_EXECUTABLE_PATH || undefined });
for (const app of targets) {
  const result = { app: app.name, ok: false };
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text().slice(0, 160)); });
  page.on("pageerror", (err) => consoleErrors.push("PAGEERROR: " + String(err).slice(0, 160)));
  try {
    const loginRes = await page.goto(app.base + app.loginPath, { waitUntil: "domcontentloaded", timeout: 45000 });
    result.loginStatus = loginRes ? loginRes.status() : null;
    result.loginTitle = await page.title();
    const rootRes = await page.goto(app.base + "/", { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => null);
    result.rootStatus = rootRes ? rootRes.status() : null;
    result.loggedIn = await tryLogin(page, app, credGroups(app.mod));
    result.finalPath = new URL(page.url()).pathname;
    const bodyText = (await page.textContent("body").catch(() => "")) || "";
    result.hasAppErrorOverlay = bodyText.includes("Application error") || bodyText.includes("Internal Server Error");
    if (result.loggedIn) {
      const bad = await page.evaluate(async () => {
        const hrefs = [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/") && !h.startsWith("//")))].map((h) => h.split("#")[0]).filter(Boolean);
        const uniq = [...new Set(hrefs)];
        const out = [];
        for (const path of uniq.slice(0, 70)) {
          try {
            const r = await fetch(path, { credentials: "same-origin", redirect: "follow", signal: AbortSignal.timeout(12000) });
            const finalPath = new URL(r.url).pathname;
            if (r.status >= 400) out.push({ path, status: r.status });
            else if (finalPath.includes("/login") && !path.includes("/login")) out.push({ path, status: "bounce-to-login" });
          } catch (e) {
            out.push({ path, status: "ERR:" + String(e).slice(0, 60) });
          }
        }
        return { checked: Math.min(uniq.length, 70), bad: out };
      });
      result.linksChecked = bad.checked;
      result.badLinks = bad.bad;
    }
    result.consoleErrorCount = consoleErrors.length;
    result.consoleErrors = consoleErrors.slice(0, 4);
    result.ok = result.loginStatus === 200 && result.rootStatus === 200 && result.loggedIn && !result.hasAppErrorOverlay && (!result.badLinks || result.badLinks.length === 0);
  } catch (e) {
    result.error = String(e).slice(0, 300);
  } finally {
    console.log(JSON.stringify(result));
    await context.close();
  }
}
await browser.close();
