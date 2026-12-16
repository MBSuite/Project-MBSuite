// G0-4 forced-state Playwright checks (LOCAL/DISPOSABLE ONLY).
// Requires Playwright chromium installed. Use PW_EXECUTABLE_PATH if needed.
// Env: BASE_URL MODULE=core|pharmacy|retail|hotel|service|rental|fnb
//      CASE=quota-full|read-only|expired-label|quota-upgrade
//      LOGIN_EMAIL LOGIN_PASSWORD
// Core notes: login /login -> form /admin/members/new (no /staff/users, no banner).
//   quota-full: DB state max_users=1 with 1 admin user. read-only: DB state expired
//   (seat gate merges expired into the same quota message; see STATUS-2026-12-14).
//   quota-upgrade (core): DB state seats available -> create must succeed.
//   expired-label (core): unsupported (Core has no such banner; see expired seat/gate cases).
// Module mock cases (expired-label, quota-upgrade) prerequisites:
//   1) mock-mba.mjs running (default 127.0.0.1:5999)
//   2) app env MBA_LICENSE_VERIFY_URL=http://127.0.0.1:5999/api/license/verify
//      + MBS_LICENSE_VERIFY_TOKEN=<any> (mock accepts as-is)
//   3) DB store_settings licenseKey contains EXPIRED (expired-label) or
//      UPGRADE-<n> (quota-upgrade, e.g. TEST-UPGRADE-3)
//   4) DB user count < licensed seats for quota-upgrade (e.g. 2 users, max 3)
//   5) restart the module app (or wait >60s) when switching cases: license
//      result is cached 60s per company in-process (lib/license.ts).
import { chromium } from 'playwright';

const base = process.env.BASE_URL || '';
const mod = (process.env.MODULE || '').toLowerCase();
const email = process.env.LOGIN_EMAIL || 'g03-admin@test.local';
const password = process.env.LOGIN_PASSWORD || 'Test1234!';
const testCase = process.env.CASE || 'quota-full';
const allowNonLocal = process.env.ALLOW_NONLOCAL === '1';
const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(base);
if (!isLocal && !allowNonLocal) {
  console.error('Refusing non-local BASE_URL:', base, '(set ALLOW_NONLOCAL=1 for safe client-side-only cases)'); process.exit(2);
}

const loginPaths = {
  core: '/login',
  pharmacy: '/owner/login',
  retail: '/login',
  hotel: '/login',
  service: '/login',
  rental: '/login',
  fnb: '/login',
};
const loginPath = loginPaths[mod];
if (!loginPath) { console.error('Unknown MODULE', mod); process.exit(2); }

const extraPaths = {
  core: '/admin/company',
  pharmacy: '/staff/products',
  retail: '/staff/products',
  hotel: '/staff/rooms',
  service: '/staff/products',
  rental: '/staff/assets',
  fnb: '/staff/products',
};

const executablePath = process.env.PW_EXECUTABLE_PATH || undefined;
const browser = await chromium.launch({ headless: true, executablePath });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await context.newPage();
try {
  await page.goto(base + loginPath, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.getByRole('textbox', { name: /อีเมล|ที่อยู่อีเมล|อีเมลพนักงาน/ }).first().fill(email);
  const passCount = await page.getByRole('textbox', { name: 'รหัสผ่าน' }).count();
  if (passCount) await page.getByRole('textbox', { name: 'รหัสผ่าน' }).first().fill(password);
  else await page.locator('input[type="password"]').first().fill(password); // Core login password has no accessible name
  await page.getByRole('button', { name: /เข้าสู่ระบบ/ }).first().click();
  await page.waitForTimeout(5000);
  if (page.url().includes('/login')) throw new Error('login failed: still on login page');

  if (mod === 'core') {
    if (testCase === 'expired-label') {
      console.error('core expired-label unsupported: Core has no license banner; use CASE=read-only (expired seat) + gate evidence');
      process.exit(2);
    }
    // Core: no /staff/users, no read-only banner. Form is /admin/members/new directly.
    await page.goto(base + '/admin/members/new', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);
    if (page.url().includes('/login')) throw new Error('not authorized for /admin/members/new with this session');
    const submittedEmail = `core-${testCase}-${Date.now()}@test.local`;
    await page.locator('input[type="text"]').first().fill(testCase === 'quota-upgrade' ? 'Upgrade E2E' : 'Quota E2E');
    await page.locator('input[type="email"]').first().fill(submittedEmail);
    await page.locator('input[type="password"]').first().fill('Test1234!');
    await page.getByRole('button', { name: 'เพิ่มสมาชิกใหม่', exact: true }).first().click();
    await page.waitForTimeout(3000);
    const after = await page.textContent('body') || '';
    if (testCase === 'quota-upgrade') {
      const ok = !after.includes('จำนวนผู้ใช้ครบตามสิทธิ์แล้ว') && after.includes(submittedEmail);
      console.log(ok ? `✅ core quota-upgrade created` : `❌ core quota-upgrade NOT created`);
      process.exit(ok ? 0 : 1);
    }
    const ok = after.includes('จำนวนผู้ใช้ครบตามสิทธิ์แล้ว');
    console.log(ok ? `✅ core ${testCase} blocked` : `❌ core ${testCase} NOT blocked`);
    process.exit(ok ? 0 : 1);
  }

  if (testCase === 'banner-check') {
    // Flow outside /staff/users: verify read-only/expired banner appears on a second page.
    const extraPath = process.env.EXTRA_PATH || extraPaths[mod];
    if (!extraPath) { console.error('no extra path for', mod); process.exit(2); }
    await page.goto(base + extraPath, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);
    if (page.url().includes('/login')) throw new Error('not authorized for ' + extraPath + ' with this session');
    const body = await page.textContent('body') || '';
    const hasBanner = body.includes('โหมดอ่านอย่างเดียว') || body.includes('License ไม่ถูกต้องหรือหมดอายุ') || body.includes('license หมดอายุ') || body.includes('ตรวจสอบไม่ได้');
    const title = await page.title();
    console.log(`banner=${hasBanner} path=${extraPath} title=${title}`);
    console.log(hasBanner ? `✅ ${mod} banner-check (${extraPath})` : `❌ ${mod} banner-check (${extraPath}) NOT confirmed`);
    process.exit(hasBanner ? 0 : 1);
  }

  await page.goto(base + '/staff/users', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2500);
  if (page.url().includes('/login')) throw new Error('not authorized for /staff/users with this session');

  if (testCase === 'load-failure') {
    // Case 2: forced load failure (client-side interception; safe for deployed/local).
    if (mod !== 'rental') {
      console.error(`load-failure automation currently implemented for rental only (got ${mod})`);
      process.exit(2);
    }
    await page.goto(base + '/staff/rents', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);
    if (page.url().includes('/login')) throw new Error('not authorized for /staff/rents with this session');
    // Intercept contracts API to simulate real load failure.
    await page.route('**/api/contracts', async (route) => {
      await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'forced_load_failure' }) });
    });
    await page.getByRole('button', { name: /สร้างงวดค่าเช่า/ }).first().click();
    await page.waitForTimeout(2000);
    const body1 = await page.textContent('body') || '';
    const hasError = body1.includes('โหลดสัญญาไม่สำเร็จ');
    const hasRetry = await page.getByRole('button', { name: /โหลดสัญญาอีกครั้ง/ }).count() > 0;
    const mixedValidation = body1.includes('กรุณากำหนดสัญญา จำนวนเงิน และวันครบกำหนด');
    // Retry while still failing should keep error state (no mixed validation)
    if (hasRetry) await page.getByRole('button', { name: /โหลดสัญญาอีกครั้ง/ }).first().click();
    await page.waitForTimeout(2000);
    const body2 = await page.textContent('body') || '';
    const stillError = body2.includes('โหลดสัญญาไม่สำเร็จ');
    const stillNoMixed = !body2.includes('กรุณากำหนดสัญญา จำนวนเงิน และวันครบกำหนด');
    console.log(`hasError=${hasError} hasRetry=${hasRetry} mixedValidation=${mixedValidation} stillError=${stillError} stillNoMixed=${stillNoMixed}`);
    const ok = hasError && hasRetry && !mixedValidation && stillError && stillNoMixed;
    console.log(ok ? `✅ ${mod} load-failure blocked with retry (no mixed validation)` : `❌ ${mod} load-failure NOT confirmed`);
    process.exit(ok ? 0 : 1);
  }

  const body = await page.textContent('body') || '';
  const hasBanner = body.includes('โหมดอ่านอย่างเดียว') || body.includes('License ไม่ถูกต้องหรือหมดอายุ');

  await page.getByRole('button', { name: /\+ เพิ่มพนักงาน/ }).first().click();
  await page.waitForTimeout(1200);
  const submittedEmail = `${testCase}-${Date.now()}@test.local`;
  const nameBox = page.getByRole('textbox', { name: /ชื่อ-นามสกุล|ชื่อพนักงาน/ }).first();
  await nameBox.fill(testCase === 'quota-upgrade' ? 'Upgrade E2E' : (testCase === 'quota-full' ? 'Quota E2E' : 'Readonly E2E'));
  const emailBox = page.getByRole('textbox', { name: /อีเมลสำหรับเข้าสู่ระบบ|อีเมล/ }).first();
  await emailBox.fill(submittedEmail);
  const passBox = page.getByRole('textbox', { name: /รหัสผ่าน/ }).first();
  await passBox.fill('Test1234!');
  // submit: FNB uses "เพิ่มพนักงาน", others use "เพิ่ม"
  const submit = page.getByRole('button', { name: 'เพิ่ม', exact: true });
  if (await submit.count()) await submit.first().click();
  else await page.getByRole('button', { name: /^เพิ่มพนักงาน$/ }).first().click();
  await page.waitForTimeout(2500);
  const after = await page.textContent('body') || '';

  if (testCase === 'quota-full') {
    const ok = after.includes('จำนวนผู้ใช้ครบตามสิทธิ์แล้ว');
    console.log(ok ? `✅ ${mod} quota-full blocked` : `❌ ${mod} quota-full NOT blocked`);
    process.exit(ok ? 0 : 1);
  }
  if (testCase === 'read-only') {
    const blocked = after.includes('โหมดอ่านอย่างเดียว') || after.includes('license หมดอายุ') || after.includes('ตรวจสอบไม่ได้');
    console.log((hasBanner && blocked) ? `✅ ${mod} read-only blocked` : `❌ ${mod} read-only NOT confirmed`);
    console.log(`banner=${hasBanner} blocked=${blocked}`);
    process.exit((hasBanner && blocked) ? 0 : 1);
  }
  if (testCase === 'expired-label') {
    const bannerOk = body.includes('License ไม่ถูกต้องหรือหมดอายุ') && body.includes('(License หมดอายุ)');
    const blocked = after.includes('โหมดอ่านอย่างเดียว');
    console.log((bannerOk && blocked) ? `✅ ${mod} expired-label blocked` : `❌ ${mod} expired-label NOT confirmed`);
    console.log(`bannerOk=${bannerOk} blocked=${blocked}`);
    process.exit((bannerOk && blocked) ? 0 : 1);
  }
  if (testCase === 'quota-upgrade') {
    const quotaMsg = after.includes('จำนวนผู้ใช้ครบตามสิทธิ์แล้ว');
    const created = after.includes(submittedEmail);
    const ok = !quotaMsg && created;
    console.log(ok ? `✅ ${mod} quota-upgrade created` : `❌ ${mod} quota-upgrade NOT created`);
    console.log(`quotaMsg=${quotaMsg} emailInList=${created}`);
    process.exit(ok ? 0 : 1);
  }
  console.error('Unknown CASE'); process.exit(2);
} finally {
  await context.close();
  await browser.close();
}
