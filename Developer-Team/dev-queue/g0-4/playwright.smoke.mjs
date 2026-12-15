// G0-4 Playwright smoke (local only). Requires: npx playwright install chromium
// Run with local apps running on ports 4311-4316 (see README).
import { chromium } from 'playwright';

const all = [
  { name: 'Rental', url: 'http://localhost:4311/login' },
  { name: 'Hotel', url: 'http://localhost:4312/login' },
  { name: 'Pharmacy', url: 'http://localhost:4313/login' },
  { name: 'Retail', url: 'http://localhost:4314/login' },
  { name: 'Service', url: 'http://localhost:4315/login' },
  { name: 'FNB', url: 'http://localhost:4316/login' },
];
const only = (process.env.ONLY || '').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
const targets = only.length ? all.filter(t => only.includes(t.name.toLowerCase())) : all;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
let pass = 0, fail = 0;
for (const t of targets) {
  const page = await context.newPage();
  try {
    const res = await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    const ok = res && res.status() < 400;
    const body = await page.textContent('body');
    const hasText = (body || '').length > 20;
    if (ok && hasText) { pass++; console.log(`✅ ${t.name} login page loads`); }
    else { fail++; console.log(`❌ ${t.name} status=${res?.status()} hasText=${hasText}`); }
  } catch (e) {
    fail++; console.log(`❌ ${t.name} ${e.message}`);
  } finally {
    await page.close();
  }
}
await browser.close();
console.log(`\nResult: ${pass} passed, ${fail} failed (${targets.length} targets)`);
process.exit(fail ? 1 : 0);
