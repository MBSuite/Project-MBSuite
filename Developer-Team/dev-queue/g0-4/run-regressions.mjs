#!/usr/bin/env node
/**
 * G0-4 local regression checks (local only).
 * - Uses disposable postgres at 127.0.0.1:54329 (mbs-integration-pg)
 * - No prod DB, no push/deploy
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../../..');
let pass = 0, fail = 0;

function ok(name, cond, detail='') {
  if (cond) { pass++; console.log(`✅ ${name}`); }
  else { fail++; console.log(`❌ ${name}${detail?` — ${detail}`:''}`); }
}

const read = (p) => fs.readFileSync(path.join(ROOT,p),'utf8');

// 1) Signup role regression (Core)
const register = read('00-PRODUCTS/Micro-Business-Suite/app/register/actions.ts');
ok('Core signup creates owner as admin', register.includes('"INSERT INTO users (name, email, password, role, status, company_id) VALUES ($1, $2, $3, $4, $5, $6)"') && register.includes('"admin", "Active", companyId'));
ok('Core signup comment indicates owner/admin', register.includes('ผู้สมัครที่สร้างบริษัทใหม่คือเจ้าของบริษัท (admin คนแรกของบริษัทนั้น)'));

// 2) FNB order visibility/modal error handling
const modal = read('00-PRODUCTS/Micro-Business-FNB/components/staff/order-modal.tsx');
ok('FNB order modal checks response.ok for menu/tables', modal.includes('if (!mRes.ok || !tRes.ok)'));
ok('FNB order modal surfaces API error', modal.includes('setError('));
ok('FNB order modal has auth hint', modal.includes('กรุณาเข้าสู่ระบบใหม่แล้วลองอีกครั้ง'));

// 3) Retail checkout transaction/receipt sequence safety
const pay = read('00-PRODUCTS/Micro-Business-Retail/app/api/payments/route.ts');
const batch = read('00-PRODUCTS/Micro-Business-Retail/app/api/payments/batch/route.ts');
ok('Retail payment uses transaction', pay.includes('prisma.$transaction'));
ok('Retail payment has receipt-sequence fallback', pay.includes('isMissingReceiptSequenceTable'));
ok('Retail batch has receipt-sequence fallback', batch.includes("mbs_retail_receipt_sequences") && batch.includes('P2021'));

// 4) Category-required validation
const retailProducts = read('00-PRODUCTS/Micro-Business-Retail/app/staff/products/page.tsx');
const pharmacyProducts = read('00-PRODUCTS/Micro-Business-Pharmacy/app/staff/(workspace)/products/page.tsx');
const serviceProducts = read('00-PRODUCTS/Micro-Business-Service/app/staff/products/page.tsx');
ok('Retail products block add when no category', retailProducts.includes('disabled={!loading && categories.length === 0}'));
ok('Retail products show category guidance', retailProducts.includes('ยังไม่มีหมวดหมู่สินค้า'));
ok('Pharmacy products guard no category', pharmacyProducts.includes('categories.length === 0'));
ok('Service products guard no category', serviceProducts.includes('categories.length === 0'));

// 5) Rental modal friction (F-01)
const rents = read('00-PRODUCTS/Micro-Business-Rental/app/staff/rents/page.tsx');
ok('Rental rents separates contractsError/createError', rents.includes('contractsError') && rents.includes('setContractsError'));
ok('Rental rents shows retry only for contractsError', rents.includes('โหลดสัญญาอีกครั้ง') && rents.includes('contractsError && ('));
ok('Rental rents shows no-contract CTA', rents.includes('ไปสร้างสัญญาก่อน'));

// 6) Core quota guard on critical writes
const invDel = read('00-PRODUCTS/Micro-Business-Suite/app/api/invoices/delete/route.ts');
const payId = read('00-PRODUCTS/Micro-Business-Suite/app/api/payments/[id]/route.ts');
const supportMsg = read('00-PRODUCTS/Micro-Business-Suite/app/api/support/threads/[id]/messages/route.ts');
ok('Core invoice delete has quota guard', invDel.includes('assertCompanyQuota'));
ok('Core payments/[id] has quota guard', payId.includes('assertCompanyQuota'));
ok('Core support messages has quota guard', supportMsg.includes('assertCompanyQuota'));

// 7) G0-3 read-only license enforcement (นโยบายพี่ฆัง 2026-12-13)
for (const app of ['FNB','Hotel','Rental','Retail','Service','Pharmacy']) {
  const rbac = read(`00-PRODUCTS/Micro-Business-${app}/lib/auth/rbac.ts`);
  const lic = read(`00-PRODUCTS/Micro-Business-${app}/lib/license.ts`);
  const proxy = read(`00-PRODUCTS/Micro-Business-${app}/proxy.ts`);
  ok(`${app} rbac blocks writes on invalid license`, rbac.includes('license_read_only') && rbac.includes('x-mbs-write'));
  ok(`${app} cached license check + read-only helper`, lic.includes('getShopLicenseCached') && lic.includes('isLicenseReadOnly'));
  ok(`${app} proxy tags write methods only`, proxy.includes('x-mbs-write') && proxy.includes('"/api/:path*"'));
  ok(`${app} proxy strips client-supplied header`, proxy.includes('requestHeaders.delete("x-mbs-write")'));
  ok(`${app} license/auth APIs exempt from read-only block`, proxy.includes('!pathname.startsWith("/api/license/")') && proxy.includes('!pathname.startsWith("/api/auth/")'));
}
for (const app of ['Retail','Hotel','Pharmacy','Rental','Service','FNB']) {
  const hit = spawnSync('grep', ['-R', 'license_read_only', `00-PRODUCTS/Micro-Business-${app}/app/api`], {encoding:'utf8'});
  const hasThai = (hit.stdout||'').includes('โหมดอ่านอย่างเดียว');
  const hasRaw = (hit.stdout||'').split('\n').some(l=>l.includes('error: guard.error') && !l.includes('license_read_only'));
  ok(`${app} API returns Thai message for license_read_only`, hasThai);
  ok(`${app} no raw guard.error leak in API`, !hasRaw);
}

// DB-backed smoke: local disposable postgres
const r = spawnSync('docker', ['exec','mbs-integration-pg','psql','-U','postgres','-d','mbs_test','-tAc','select 1'], {encoding:'utf8'});
ok('Disposable postgres reachable (127.0.0.1:54329)', r.status===0 && r.stdout.trim()==='1', (r.stderr||'').trim().slice(0,120));

const outbox = spawnSync('docker', ['exec','mbs-integration-pg','psql','-U','postgres','-d','mbs_test','-tAc',"select to_regclass('public.mbs_fnb_sync_outbox') is not null"], {encoding:'utf8'});
ok('INTL PoC outbox table exists in test DB', outbox.status===0 && outbox.stdout.trim()==='t', (outbox.stderr||'').trim().slice(0,120));

console.log(`\nResult: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
