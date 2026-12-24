<!--
CHECKED BY SEAGLASS 2026-12-12 — DOCS DRIFT / INCORRECT CURRENT STATUS.
Confirmed stale `no stock deduction`, `no StockMovement logic`, `no prescription/batch UI`, `no prescription→stock`, `no FEFO`, `no checkout stock`, `no receive/adjustment` claims vs F3/F5 current source.
Confirmed historical FNB audit + links to removed/not-in-scope FNB files; separate historical from current.
Confirmed F3/F5 `pnpm typecheck` + `pnpm lint` + `pnpm build` pass; no new runtime DB/E2E verification in this audit.
Confirmed conflicts recorded: POST `status=completed`, concurrency, completed/cancelled transitions, restock/delete policy, `StockBatch` DELETE vs ledger, FNB leftovers, doc precision.
-->

# Source Audit — Micro-Business-Pharmacy

> 🕓 **เอกสารประวัติ (Source Audit 2026-12-03/04).** เนื้อหาในไฟล์นี้สะท้อน source ณ วันนั้น ข้อความหลายข้อถูกแก้ไขในโค้ดภายหลังแล้ว (เช่น stock deduction, StockMovement, หน้าใบสั่งยา/ล็อตยา, `/staff/reports` ใน sidebar) จุดที่ตรวจซ้ำกับ HEAD `c8f1c82` แล้วและแก้ให้ตรงอยู่ในบรรทัดนั้น ๆ · สถานะปัจจุบันดู `AUDIT-CONTEXT.md` และ `Micro-Business-Pharmacy-SITEMAP.md` (โฟลเดอร์เดียวกัน)

**วันที่ตรวจ:** 2026-12-03 (อัปเดตล่าสุด; ฉบับเต็ม 2026-11-21)
**ขอบเขต:** static review ของ auth, tenant scoping, API, schema, หน้า UI และ env ที่โค้ดอ่านจริง รวมกับการรัน lint/typecheck/build, tenant isolation suite และ browser smoke test กับ production build บน PostgreSQL แบบ disposable; 2026-12-03 เพิ่มการรัน migration + rollback กับ PostgreSQL 18.6 จริงในเครื่อง, seed ข้อมูลทดสอบ, และตัวอย่าง RLS/Subscription ที่รันพิสูจน์แล้ว
**ผลทดสอบ Production:** เปิด production site จริงด้วย browser เพื่อดูอาการ (ไม่ส่งฟอร์ม/ไม่เขียน live DB) และทดสอบสมัคร–ล็อกอินผ่านฟอร์มเว็บจริงบน production build ที่ชี้ disposable DB สำเร็จ; ยังไม่ได้ยืนยันข้อมูลจริงของลูกค้า

## 1. สรุป

- Authentication เป็น local ทั้งหมด: `/login` + `POST /api/auth/login` และ `/register` + `POST /api/register` ไม่มี SSO/Core
- Pharmacy เป็น multi-tenant: 1 deployment หลายร้าน; tenant ของ staff/API และหน้าใบเสร็จมาจาก session ไม่ใช่ env; route ใบเสร็จปัจจุบันไม่ได้อ่าน tenant จากแถวข้อมูลสาธารณะ
- ร้านสมัครเองได้ที่ `/register`; ระบบสร้างรหัสร้าน `R`+6 และสร้างร้านใหม่เสมอ (ไม่เข้าร่วมร้านเดิม)
- โค้ดเป็น Pharmacy-only (GPP) ตามแนวทางผลิตภัณฑ์: มี Prescription/StockBatch/dashboard และ counter-sale flow ของ staff; flow เดิมถูกลบไปใน migration `mbs_pharmacy_v2_remove_restaurant_pos`
- ฟีเจอร์ Pharmacy: ณ 2026-12-03 ยังไม่ครบวงจร — **อัปเดต 2026-12-23: มีการตัดสต็อกและ StockMovement แล้ว** (`lib/stock-fefo.ts`, เรียกใน `app/api/payments/route.ts`, `app/api/payments/batch/route.ts`, `app/api/prescriptions/[id]/route.ts`) และมีหน้าใบสั่งยา/ล็อตยา; **การแจ้งเตือนตามเกณฑ์ (alert) ยังไม่มี**

## 2. ประเด็นที่พบและสถานะ

| ระดับ | ประเด็น | หลักฐานจาก source | สถานะ |
|---|---|---|---|
| กลาง | `POST /api/stock-batches` ไม่ validate schema และไม่ตรวจ ownership ของ `productId` | [`app/api/stock-batches/route.ts`](./app/api/stock-batches/route.ts) อ่าน `body` ตรง ๆ, ใช้ `body.qty || 0`, `new Date(body.expiryDate)` | แก้แล้ว — เพิ่ม zod + tenant check |
| กลาง | `PATCH /api/stock-batches/[id]` อ่าน qty เดิมแล้วเขียนค่าสัมบูรณ์ พร้อมบันทึก adjustment จากค่าเดิม — ถ้ามีการจ่ายยาลดล็อตพร้อมกัน (atomic decrement) ยอดล็อตจะไม่ตรงกับ movements | [`app/api/stock-batches/[id]/route.ts`](./app/api/stock-batches/[id]/route.ts), [`app/api/prescriptions/[id]/route.ts`](./app/api/prescriptions/[id]/route.ts) | แก้แล้ว (2026-12-15) — `SELECT ... FOR UPDATE` ล็อกแถวล็อตก่อนอ่าน/เขียนใน transaction |
| กลาง | ~~ฟีเจอร์ Pharmacy ยังไม่ครบตามทิศทางผลิตภัณฑ์~~ | ~~ไม่มีการตัดสต็อกเมื่อจ่ายยา/ชำระเงิน, ไม่มี ledger การเคลื่อนไหว, ไม่มี threshold/alert, ไม่มีหน้าจอใบสั่งยาหรือล็อตยา~~ **อัปเดต 2026-12-23: มี stock deduction + StockMovement + หน้าใบสั่งยา/ล็อตยาแล้ว; เหลือ threshold/alert** | เหลือ: พัฒนา alert ตามเกณฑ์ |
| กลาง | UI/ข้อความ legacy ของ flow เดิม | ลบ dead components และปรับข้อความเป็นคำว่ายา/รายการยาแล้ว — แก้แล้ว | แก้แล้ว — ลบ dead components และปรับข้อความให้สอดคล้องกับร้านยา |
| กลาง | ~~Sidebar ไม่ตรงกับหน้าที่มีอยู่~~ | ~~`components/staff/shell.tsx` มีลิงก์ dashboard/prescriptions/stock/products/users/settings; หน้า `/staff/reports` มีแต่ยังไม่มีลิงก์ใน sidebar~~ **อัปเดต 2026-12-23: `/staff/reports` อยู่ใน `NAV` ของ `components/staff/shell.tsx` แล้ว (`8771175`)** | ปิด |
| กลาง | Bridge sync ส่งเฉพาะ `order.paid` ของ POS | [`lib/bridge-sync.ts`](./lib/bridge-sync.ts) | เปิด — ต้องออกแบบ event เฉพาะล็อตยา/สต็อกก่อนกล่าวอ้าง |
| ต่ำ | Route ของ flow เดิมถูกลบแล้วใน migration v2 (ไม่มี route ของโต๊ะ/เมนู/QR ที่เหลือ) | [`app/staff/`](./app/staff/) | แก้แล้ว — ลบโดย migration `mbs_pharmacy_v2_remove_restaurant_pos` |
| ต่ำ | ไม่มี UI สำหรับดู/กด retry Bridge outbox (มีเฉพาะ API) | [`app/api/bridge-sync/route.ts`](./app/api/bridge-sync/route.ts) | เปิด — ต้องมีหน้าแอดมิน |
| ข้อมูล | SSO ถูกถอดออกแล้ว แต่คอลัมน์ `core_user_id` ยังอยู่ | [`prisma/schema.prisma`](./prisma/schema.prisma) ยังมี `coreUserId`; ไม่มี flow ใช้งาน | คงไว้เป็นประวัติ/ที่เชื่อม Core ในอนาคต |

## 3. สิ่งที่แก้ไขแล้ว (ยืนยันจาก source)

- ลบ SSO (Core) ออกทั้งหมด: ปุ่ม, callback, `POST /api/auth/sso`, `lib/auth/sso.ts`
- เพิ่ม self-registration ของร้านใหม่: `/register` + `POST /api/register` (รหัสร้าน `R`+6, reserved emails, rate limit)
- เพิ่มตาราง `mbs_pharmacy_shops` และผูก `core_company_id` แบบ optional
- Tenant scoping ย้ายจาก env `MBS_COMPANY_ID` → session / แถวข้อมูลสาธารณะ ทั้ง API และหน้า staff
- Email policy: อีเมลทั่วไป unique ทั้งโมดูล; อีเมลทดสอบ unique ต่อร้าน (partial unique indexes)
- `POST /api/payments` และ `POST /api/payments/batch` scope order/payment ด้วย `companyId` จาก session
- หน้าใบเสร็จใช้ active staff session และ scope order/payment ตาม `companyId` ของ session; กรณีไม่มี session ปัจจุบันส่ง `companyId` ว่างเข้า tenant parser จนเกิด error ก่อน redirect — ดู §9
- `GET /api/products`, `/api/categories`, `/api/settings` ต้องมี staff session และ scope ตามร้านแล้ว
- Prescription/StockBatch API ใช้ `companyId` จาก session guard
- Bridge outbox: เขียน event ก่อนส่ง, idempotency key unique, ร้านที่ยังไม่ผูก Core ได้สถานะ `awaiting_link`
- Core link UI: เพิ่มแท็บ "เชื่อมต่อ Core" ใน `/staff/settings` (GET/POST/DELETE `/api/core-link`) พร้อมสถานะ linked/unlinked/unsupported/unconfigured/remote_error และ replay counts; ปรับ bridge-sync route ให้ใช้ `guard.companyId` สม่ำเสมอ
- Seed กำหนด `company_id` ให้ทุกแถวและ upsert ร้านตาม `MBS_COMPANY_ID`; seed ลบเฉพาะข้อมูลของร้านนั้น
- Session production บังคับ `SESSION_SECRET` สุ่มจริง ≥ 32 ตัวอักษร และปฏิเสธ placeholder (`changeme-...`)
- Proxy ตรวจ JWT จริงก่อน redirect (cookie เก่า/ผิดถูก clears แทน redirect loop) และ `requireRole` ใช้ role จาก DB ทุก request (ไม่เชื่อ role ใน JWT ที่อาจ stale)
- Login rate limit 10 ครั้ง/10 นาทีต่อ IP+email; `getClientIp` ไม่เชื่อ `x-forwarded-for` ตัวแรกที่ client ปลอมได้
- Payment settlement ใช้ transaction/conditional claim และบันทึกยอดจาก `order.total`; อย่างไรก็ตาม order creation ยังรวมยอดด้วย JavaScript `number`, ส่วน order cancellation ยังมี read-then-write และ DELETE อนุญาตให้ยกเลิก order ที่ชำระแล้ว — ดู §9
- เลขใบเสร็จใช้ `pg_advisory_xact_lock` ต่อร้าน/วัน; บันทึก `amount` จาก `order.total` ไม่ใช่ค่าที่ client ส่ง
- Seed ปฏิเสธ non-local DB/production เว้น `ALLOW_NONLOCAL_SEED=1` / `ALLOW_PROD_SEED=1`
- Daily report ใช้ขอบเขตวันตาม `Asia/Bangkok` (+07:00) และ group สินค้าตาม `productId`
- เอกสาร `AI-HANDOFF.md`, `AI-HANDOFF/requests/`, `PROMPTS.md` ถูกลบออกแล้ว (ไม่ได้ใช้งาน); ไม่มีอ้างอิงเหลืออยู่ในโค้ด/เอกสารที่ใช้จริง

## 4. ผลการตรวจ

- `pnpm lint`: ผ่าน (0 errors, 3 warnings เดิมเรื่อง `<img>` ที่ไม่บล็อก build)
- `pnpm typecheck`: ผ่าน
- `pnpm build`: ผ่าน
- รัน `prisma migrate deploy` กับ PostgreSQL แบบ disposable: ผ่านทั้ง 5 migrations
- Seed ร้าน `1`: ผ่าน
- `pnpm test:tenant` (script `scripts/tenant-isolation-check.mjs`) กับ production build + `mbs-pharmacy-tenant-pg` (port 5441, disposable DB): **48 passed, 0 failed** (bridge ถูกข้ามเพราะไม่ได้ตั้ง mock hub)
- Browser smoke: สมัครผ่านฟอร์มเว็บจริงบน `next start` + disposable DB → ได้รหัสร้าน → ล็อกอินผ่านฟอร์มจริงจนขึ้น dashboard, console error = 0 (ไม่ได้เขียนลง live DB)
  - DB constraints, self-registration, login/tenant selection, cross-tenant API, order/payment isolation, role guard, Bridge outbox (`success`, `awaiting_link`, retry after link)
- ไม่ได้เชื่อม Dev หรือ Production

## 5. ข้อจำกัด

- Tenant suite ต้องมี app server รันอยู่ (`BASE_URL`) สำหรับ HTTP checks; ถ้าไม่ตั้งจะตรวจเฉพาะ DB constraints
- Bridge checks ต้องตั้ง `EXPECT_BRIDGE=1` และเริ่มแอปด้วย `MBS_HUB_URL`/`MBS_BRIDGE_TOKEN`
- ไม่ได้ตรวจ performance, accessibility หรือ browser compatibility เชิงลึก
- การตรวจครั้งนี้ปรับเอกสารให้ตรงกับ source; ไม่ได้เปลี่ยนพฤติกรรม product นอกเหนือจากที่ระบุในหัวข้อ 3

## 6. Validation & Ownership (2026-11-11)

**Stock-Batches API (`POST /api/stock-batches`):**
- ✓ Zod schema validation (productId, batchNo, qty, expiryDate)
- ✓ Product ownership verification: 404 if productId not owned by tenant
- ✓ Tenant isolation: GET /api/stock-batches returns only tenant's batches
- ✓ Status: Validated, tenant-scoped

**Verification:**
- Test date: 2026-11-11
- Test method: Local disposable PostgreSQL + tenant isolation suite (`scripts/tenant-isolation-check.mjs`)
- Test environment: `mbs-pharmacy-tenant-pg` (port 5441)
- Integration test scenarios: 48 cases passed on the latest run with production build + disposable DB (bridge checks were skipped: no mock hub configured)

**Last Verified:** 2026-11-21
**Verification Method:** Local disposable PostgreSQL + tenant isolation test suite
**Build Status:** ✓ TypeScript pass, ✓ Lint pass, ✓ Build pass
**Integration Tests:** All passing (existing + new tenant isolation cases)

## 7. P0 Security Hardening (2026-12-03)

โฟกัส multi-tenant SaaS + เตรียม subscription; รอบนี้แก้ช่องที่กระทบข้อมูลข้ามร้านก่อน

### แก้แล้ว

| ประเด็น | การแก้ | หลักฐาน |
|---|---|---|
| พนักงานที่ถูกปิดใช้งานยังเข้าหน้า `/staff/*` ได้ถึง 7 วัน (layout/dashboard เช็คแค่ JWT) | เพิ่ม `getActiveSession()` ตรวจ `active`, `companyId` และ role จาก DB ทุกครั้ง; layout/dashboard/receipt ใช้ helper นี้; ถ้าไม่ผ่าน → `GET /api/auth/logout?next=/login` ล้าง cookie | [`lib/auth/active-session.ts`](./lib/auth/active-session.ts), [`app/staff/layout.tsx`](./app/staff/layout.tsx), [`app/api/auth/logout/route.ts`](./app/api/auth/logout/route.ts) |
| รูปภาพใช้ namespace กลาง และ `/api/images` อ่าน blob ได้ทุก path | อัปโหลดเป็น `product-images/<shopCode>/...`; route รับเฉพาะ prefix `product-images/`, ปฏิเสธ `..`/absolute path, เพิ่ม `X-Content-Type-Options: nosniff` | [`app/api/upload/route.ts`](./app/api/upload/route.ts), [`app/api/images/[...pathname]/route.ts`](./app/api/images/[...pathname]/route.ts) |
| Role `pharmacist` ถูกเพิ่มครึ่งเดียว (nav/API/ฟอร์มไม่ครบ) | เพิ่ม pharmacist ใน sidebar, product form fields, และ API ที่เกี่ยวข้อง (products, categories, settings, tables, stock-batches, prescriptions, reports, orders) | [`components/staff/shell.tsx`](./components/staff/shell.tsx), [`app/staff/products/page.tsx`](./app/staff/products/page.tsx), `app/api/**` |
| ข้อความ UI ของ flow เดิมในหน้าทะเบียนยา | แก้แล้ว: เปลี่ยน "เมนู" → "รายการยา/สินค้า", ไอคอน 💊, แสดงหมวดยา/generic | [`app/staff/products/page.tsx`](./app/staff/products/page.tsx) |

### ยังเปิดอยู่ (อัปเดตสถานะให้ตรง code 2026-12-24)

| ระดับ | ประเด็น | หมายเหตุ |
|---|---|---|
| 🔴 | **Subscription/billing ยังไม่ implement** | มีแต่ scaffold ที่รันได้ (`examples/subscription/`, 6/6 PASS) — ยังไม่มี plan/trial enforcement ในแอป, payment gateway, webhook signature, operator console, ใบแจ้งหนี้/dunning — ดู README §3.8 |
| 🟠 | **ยังไม่เปิด Row Level Security** | มีตัวอย่าง policy + helper ที่พิสูจน์แล้ว (`examples/rls/`, ALL PASSED) แต่แอปยังพึ่ง `companyId` ในโค้ดอย่างเดียว; พลาดจุดเดียว = ข้อมูลผู้ป่วยข้ามร้าน. ต้อง adopt `withTenantTransaction()` + app role ที่ไม่ใช่ owner |
| 🟠 | **รูปสินค้าเป็น public by design** | จำเป็นสำหรับทะเบียน/ค้นหายา; namespace แยก tenant แล้ว แต่ใครมี path ก็เปิดได้ (ไม่ควรใช้เก็บเอกสารส่วนตัว) |
| ✅ | ~~Rate limit เป็น in-memory~~ | แก้ใน code แล้ว: shared Postgres `mbs_pharmacy_rate_limits` (fixed window) + in-memory fallback เมื่อ DB ล่ม (`d8bcaca`) |
| 🟠 | **ไม่มีอีเมลยืนยัน/CAPTCHA/รีเซ็ตรหัสผ่าน** | สมัครร้านได้ไม่จำกัด |
| 🟢 | **Migration `mbs_pharmacy_gpp_foundation` ยืนยันแล้ว** | `prisma migrate deploy` ผ่านครบ 7 migrations บน PostgreSQL 18.6 (disposable, ไม่มีตารางซ้ำ) และ `down.sql` rollback ผ่านบน DB แยก — 2026-12-03 |

### ผลตรวจรอบนี้ (2026-12-03)

- `pnpm typecheck`: ผ่าน
- `pnpm lint`: ผ่าน (0 errors, 3 warnings เดิมเรื่อง `<img>`)
- `pnpm build`: ผ่าน
- `prisma validate` / `prisma generate`: ผ่าน
- Migration กับ PostgreSQL 18.6 จริงในเครื่อง: ผ่านครบ 7 ไฟล์; rollback (`down.sql`) ผ่านบน DB แยก; ไม่มีตารางซ้ำ
- `pnpm test:tenant`: 7 passed / 0 failed (HTTP checks ข้ามเพราะไม่ได้ตั้ง `BASE_URL`)
- Seed ข้อมูลทดสอบ `RTEST23`: สำเร็จ, ตรวจ row counts + bcrypt ของแอปจริงผ่านทั้ง 3 users
- RLS example: ALL PASSED (tenant isolation + deny-by-default)
- Subscription example: 6/6 PASS
- หมายเหตุ: DB ที่ใช้เป็น disposable local (`.local-pg/`, gitignore) ไม่ใช่ production และไม่มีข้อมูลลูกค้า

## 8. Detailed Security Re-review (2026-12-03)

**ขอบเขต:** read-only security review ของ auth/session, tenant access, order/payment, uploads, sensitive data และ environment configuration; ตรวจ source พร้อมหลักฐานตามไฟล์/บรรทัด และตรวจ `.env` ด้วย local script ที่แสดงเฉพาะสถานะ/ผลตรวจ ไม่แสดงค่าจริง

**ข้อจำกัด:** ไม่ได้รัน test, lint, build, HTTP requests หรือทดสอบ production/live database ในรอบนี้ ผล `.env` ด้านล่างเป็นของไฟล์ local เท่านั้น ไม่ยืนยันค่าที่ deploy อยู่จริง

### ช่องโหว่/ข้อบกพร่องที่ยืนยันจาก source

| ระดับ | ไฟล์/บรรทัด | รายละเอียด | แนวทางแก้ |
|---|---|---|---|
| 🟠 สูง | [`app/api/orders/[id]/route.ts:29`](./app/api/orders/[id]/route.ts) | `GET` ตรวจสิทธิ์จาก role/company ใน JWT แต่ไม่ตรวจว่าผู้ใช้ยัง active หรือยังอยู่ tenant เดิมในฐานข้อมูล ผู้ใช้ที่ถูกปิดใช้งาน/เปลี่ยน role จึงอาจอ่าน order ได้ต่อจน session หมดอายุ (สูงสุด 7 วัน) | ใช้ `requireRole()` หรือ helper ที่ตรวจสถานะผู้ใช้และ tenant จาก DB แล้ว scope query ด้วย `companyId` ที่ผ่าน guard |
| 🟡 กลาง | [`app/api/orders/[id]/route.ts:99`](./app/api/orders/[id]/route.ts) และ [`app/api/orders/[id]/route.ts:145`](./app/api/orders/[id]/route.ts) | การยกเลิกผ่าน `PATCH` ตรวจสถานะก่อน แล้วจึงอัปเดตแยกโดยไม่มี conditional terminal-state update/transaction; การยกเลิกผ่าน `DELETE` ก็อัปเดตสถานะโดยไม่ปฏิเสธ order ที่ชำระแล้ว ทั้งสองทางอาจทำให้ order ที่มี payment/receipt ถูกเปลี่ยนจาก `paid` เป็น `cancelled` และข้อมูลการเงินไม่สอดคล้อง | ทำ cancellation เป็น transaction และ atomic conditional update เฉพาะสถานะที่ยังยกเลิกได้; ปฏิเสธ order ที่ `paid` เว้นแต่มี workflow คืนเงิน/ยกเลิกที่บันทึก audit แยกต่างหาก |

### ประเด็น Hardening / ต้องติดตาม (ยังไม่ยืนยันเป็นช่องโหว่ exploitable)

| ระดับ | ไฟล์/บรรทัด | ข้อสังเกต | แนวทาง |
|---|---|---|---|
| 🟡 กลาง | [`app/api/upload/route.ts:24`](./app/api/upload/route.ts) | ตรวจชนิดไฟล์จากนามสกุลเท่านั้น และไม่กำหนดขนาด upload สูงสุด; route ภาพเปิดอ่าน namespace สินค้าได้โดยไม่ต้อง login | ตรวจ signature/MIME ฝั่ง server, จำกัดจำนวน byte ก่อนส่ง blob และกำหนด content type ที่ยอมรับชัดเจน; คงข้อกำหนดว่ารูปสินค้าที่เผยแพร่ต้องไม่ใช่เอกสารส่วนตัว |
| 🟡 กลาง | [`lib/rate-limit.ts:7`](./lib/rate-limit.ts) | Rate limit เป็น process-local in-memory จึงไม่แชร์ข้าม instance และมีข้อจำกัดต่อการ deploy แบบหลาย instance; การได้ค่า IP ยังขึ้นกับ reverse-proxy/hosting configuration | ใช้ shared store สำหรับ production และรับ IP เฉพาะจาก header ที่ platform ยืนยัน/ตั้งค่า trusted proxy อย่างชัดเจน |
| 🟡 กลาง | [`examples/rls/README.md`](./examples/rls/README.md) | RLS ยังคงเป็นตัวอย่าง ไม่ได้เปิดใช้ในแอปจริง; tenant isolation จึงพึ่งพา query scoping ใน application code ตามที่บันทึกไว้ใน §7 | คงเป็นข้อกำหนดก่อนเปิดขายจริง: ประเมินการเปิด RLS ด้วย app role ที่ไม่ใช่ owner และทดสอบทุก route/transaction |

### ผลตรวจ `.env` (ไม่เปิดเผยค่า)

- `.env` มีอยู่, ไม่ถูก track โดย Git และถูก ignore ตาม `.gitignore`
- ตรวจได้ว่า `SESSION_SECRET` ถูกตั้งค่า มีความยาวอย่างน้อย 32 ตัวอักษร และไม่ตรงกับ placeholder ที่รู้จัก; **ไม่สามารถยืนยัน entropy/การสุ่มจริง หรือค่าที่อยู่บน production**
- `DATABASE_URL` และ `DISCORD_WEBHOOK_URL` ถูกตั้งค่า; `MBS_HUB_URL`, `MBS_BRIDGE_TOKEN` และ `BLOB_READ_WRITE_TOKEN` ว่าง/ไม่ถูกตั้งในไฟล์ local ที่ตรวจ
- ไม่มีการพิมพ์/บันทึกค่าของ secret, URL หรือ credential ลงรายงาน

### หมายเหตุเรื่องความสอดคล้องของ audit

บันทึกเดิมใน §3 เคยระบุว่า order PATCH ป้องกันการเปลี่ยนสถานะหลังชำระเงิน แต่ source ที่ตรวจในรอบนี้ยังมี read-then-write สำหรับ cancellation ตามตารางข้างต้น; รายละเอียดและผลตรวจที่อัปเดตแล้วอยู่ใน §9

**สถานะ ณ audit เดิม:** ระบุให้แก้สองประเด็นก่อน (session validation ใน order detail และ atomic cancellation/payment state) พร้อม regression tests; §9 ตรวจยืนยันว่าประเด็นเหล่านี้ยังปรากฏใน source ที่ตรวจวันที่ 2026-12-03.

## 9. Comprehensive Logic Re-review (2026-12-03)

**ขอบเขต:** ตรวจ source ของหน้า UI ทั้ง 9 route (`/`, `/login`, `/register`, `/receipt/[id]` และ 5 หน้า `/staff/*`), API routes ทั้ง 26 route และ helper ที่หน้า/API เหล่านั้นใช้ รวมถึง auth, tenant scoping, order/payment, stock และ Bridge sync; ตรวจการ normalize URL ของ logout redirect ใน local runtime เพิ่ม. รอบนี้ไม่ได้รัน build, lint, browser test หรือเชื่อมฐานข้อมูล. ผลทดสอบใน §4 และ §7 เป็นผลย้อนหลัง ไม่ใช่ผลทดสอบของรอบนี้.

### ข้อผิดพลาดที่ยืนยันจาก source

| ระดับ | ไฟล์/บรรทัด | รายละเอียด | แนวทางแก้ |
|---|---|---|---|
| 🔴 สูง | [`app/api/orders/[id]/route.ts:25`](./app/api/orders/[id]/route.ts) | `GET` รายละเอียด order ตรวจ role/company จาก JWT แต่ไม่ตรวจ active user หรือ role/company ปัจจุบันจาก DB; ผู้ใช้ที่ถูกปิดใช้งานหรือ demote ยังอ่าน order ใน tenant เดิมได้จน token หมดอายุ | ใช้ `requireRole()` และ query ด้วย `companyId` ที่ผ่าน guard; เพิ่ม regression test สำหรับ deactivation/demotion — **แก้แล้ว (2026-12-15): GET ใช้ `requireRole()` + tenant scope จาก guard** |
| 🔴 สูง | [`app/api/orders/[id]/route.ts:96`](./app/api/orders/[id]/route.ts) และ [`app/api/orders/[id]/route.ts:145`](./app/api/orders/[id]/route.ts) | PATCH ตรวจสถานะก่อนแล้ว update cancellation แยกโดยไม่มี conditional claim/transaction; DELETE ยกเลิก order ได้โดยไม่ตรวจว่า `paid` แล้วหรือไม่ จึงเปลี่ยน order ที่มี payment/receipt เป็น `cancelled` และมี race กับ payment ได้ | ทำ cancellation แบบ atomic เฉพาะสถานะที่ยกเลิกได้; ห้ามยกเลิก `paid` เว้นแต่มี workflow คืนเงินและ audit ที่ชัดเจน — **แก้แล้ว (2026-12-15): `cancelOrderSafely()` transaction + เงื่อนไข `status not in (paid, cancelled)` + ปฏิเสธถ้ามี payment (ใช้ทั้ง PATCH และ DELETE)** |
| 🔴 สูง | [`app/api/bridge-sync/route.ts:27`](./app/api/bridge-sync/route.ts) และ [`lib/bridge-sync.ts:221`](./lib/bridge-sync.ts) | Admin ส่ง `orderId` ใดก็ได้ของ tenant เพื่อ replay; helper ตรวจเพียงว่า order มีอยู่ ไม่ตรวจ `status === "paid"` หรือว่ามี event ที่รอ retry อยู่ จึงสร้างและส่ง `order.paid` ให้ order ที่ยังไม่ชำระได้ | Replay เฉพาะ outbox event ที่มีอยู่และสถานะ retry ได้; ตรวจสถานะ order/payment ก่อนสร้างหรือส่ง event — **แก้แล้ว (2026-12-15): replay เฉพาะ order สถานะ `paid` ที่มี event ค้าง (failed/dead/awaiting_link)** |
| 🟠 กลาง | [`app/api/auth/logout/route.ts:16`](./app/api/auth/logout/route.ts) | GET logout ตรวจ `next` ว่าขึ้นต้นด้วย `/` และไม่ขึ้นต้น `//` แต่ไม่ reject backslash; URL parser normalize path ลักษณะนี้เป็น external origin ได้ จึงมี open redirect | ปฏิเสธ backslash และตรวจ `new URL(next, request.url).origin` ต้องเท่ากับ origin ของ request; ใช้ validator เดียวกับ login |
| 🟠 กลาง | [`app/api/users/[id]/route.ts:61`](./app/api/users/[id]/route.ts) และ [`app/staff/users/page.tsx:67`](./app/staff/users/page.tsx) | หน้าใช้ PATCH เปลี่ยน `active` ได้ รวมถึงบัญชี admin ที่กำลังใช้งาน; self-disable guard อยู่เฉพาะ DELETE ซึ่งหน้าไม่ได้เรียก และไม่มี guard ป้องกันปิด admin คนสุดท้าย | แก้แล้ว (2026-12-04) — PATCH/DELETE กัน self-disable และ last-admin ภายใน serializable transaction (ดู §10) |
| 🟠 กลาง | [`app/receipt/[id]/page.tsx:19`](./app/receipt/[id]/page.tsx), [`app/receipt/[id]/page.tsx:24`](./app/receipt/[id]/page.tsx), [`app/receipt/[id]/page.tsx:90`](./app/receipt/[id]/page.tsx), [`app/api/orders/[id]/receipt/route.ts:25`](./app/api/orders/[id]/receipt/route.ts) | ไม่มี session แล้วส่ง company ID ว่างเข้า `getOrderWithItems()` ซึ่งเรียก `parseCompanyId()` และ throw ก่อนถึง redirect; ทั้งหน้าและ receipt API ไม่จำกัด order เป็น `paid`; หน้าแสดง `cash` เมื่อไม่พบ payment จึงอาจแสดงใบเสร็จเงินสดให้ order ที่ยังไม่ชำระ | ตรวจ session ก่อน query; แสดงใบเสร็จเฉพาะ paid order และห้าม default payment method เป็นเงินสดเมื่อไม่มี payment |
| 🟠 กลาง | [`app/api/reports/daily/route.ts:41`](./app/api/reports/daily/route.ts) และ [`app/api/orders/[id]/route.ts:96`](./app/api/orders/[id]/route.ts) | รายงานรวมยอดจาก payment แต่ `orderCount` เลือกเฉพาะ order สถานะ `paid`; เมื่อ API อนุญาตให้เปลี่ยน paid order เป็น cancelled ยอดเงินกับจำนวน order ในรายงานจะแยกกัน | แก้กติกายกเลิก paid order และกำหนดนิยามยอดขาย/คืนเงินให้รายงานสอดคล้องกัน |
| 🟠 กลาง | [`app/staff/reports/page.tsx:20`](./app/staff/reports/page.tsx) | ค่าเริ่มต้นของ date picker ใช้ `toISOString()` ซึ่งเป็น UTC แต่ API ใช้วัน Bangkok; เวลา 00:00–06:59 ICT หน้าอาจขอข้อมูลของวันก่อนหน้า | สร้างวันที่เริ่มต้นโดยใช้ `Asia/Bangkok` ให้ตรงกับ API |
| 🟠 กลาง | [`app/api/reports/daily/route.ts:32`](./app/api/reports/daily/route.ts) | ตรวจ max period จากผลต่างของวัน แต่ `days` นับรวมวันเริ่มและวันสิ้นสุด ทำให้รับได้ 32 วันทั้งที่แจ้งจำกัด 31 วัน | ตรวจจำนวนวันแบบ inclusive ด้วยนิยามเดียวกับค่าที่ส่งกลับ |
| 🟠 กลาง | [`app/staff/reports/page.tsx:56`](./app/staff/reports/page.tsx) และ [`app/api/reports/daily/route.ts:100`](./app/api/reports/daily/route.ts) | CSV ไม่ escape comma/quote/newline ในชื่อสินค้า และคอลัมน์ “เลขใบเสร็จ” ส่ง `order.id` ทั้งที่ API ไม่ส่ง `receiptNumber`; ข้อมูลที่ spreadsheet ตีความเป็นสูตรก็ไม่ได้ neutralize | สร้าง CSV ด้วย escaping ที่ถูกต้อง, neutralize formula-like cells และส่ง/ใช้ `receiptNumber` จริง |
| 🟠 กลาง | [`app/api/orders/route.ts:81`](./app/api/orders/route.ts) | รวมยอด order ด้วย IEEE-754 `number` แล้วค่อยปัดก่อนเขียนลง Decimal; ขัดกับ invariant การเงินที่กำหนดให้ใช้ Decimal/integer cents | ใช้ `Prisma.Decimal` ตั้งแต่คำนวณแต่ละ line จนถึง total; เพิ่มกรณีราคาหลายรายการ/จำนวนมากใน regression test |
| 🟠 กลาง | [`lib/bridge-sync.ts:145`](./lib/bridge-sync.ts) | เมื่อบันทึก outbox ล้มเหลว โค้ด log แล้วทำ HTTP sync ต่อได้ จึงมีกรณี Core รับ event แต่ Pharmacy ไม่มี outbox record สำหรับติดตาม/retry ซึ่งขัดกับกติกา persist-before-send | หยุดส่งและคืน failure เมื่อ persist ไม่สำเร็จ; ทดสอบ DB failure ก่อนส่ง |
| 🟠 กลาง | [`app/api/stock-batches/route.ts:53`](./app/api/stock-batches/route.ts) และ [`prisma/schema.prisma:261`](./prisma/schema.prisma) | ตรวจ batch ซ้ำด้วย `findFirst` ก่อน `create` แต่ไม่มี unique constraint บน tenant/product/batch; request พร้อมกันจึงสร้างล็อตซ้ำได้ | เพิ่ม unique constraint ที่ตรงกับกติกา batch แล้วจัดการ unique violation |
| 🟡 ต่ำ | [`app/staff/settings/page.tsx:49`](./app/staff/settings/page.tsx) | ตั้ง state `unconfigured` แล้วทำงานต่อไปตั้ง `linked`/`unlinked` ทับ จึงไม่แสดงสถานะ Hub ที่ไม่ได้ตั้งค่าตามที่ UI เตรียมไว้ | เก็บสถานะ configuration แยกจาก link state หรือ return หลังบันทึก state |
| 🟡 ต่ำ | [`app/staff/dashboard/page.tsx:42`](./app/staff/dashboard/page.tsx) | ปุ่ม “ดูข้อมูลใบสั่งยา” เปิด `/api/prescriptions` ซึ่งตอบ JSON ไม่ใช่หน้า UI; ใน route inventory ไม่มีหน้าจอจัดการ prescription | เปลี่ยนเป็นหน้าจอที่มีจริงหรือเอาปุ่ม/ข้อความออกจนกว่าจะมี UI |
| 🟡 ต่ำ | [`components/staff/shell.tsx:56`](./components/staff/shell.tsx) | เมนูสามรายการที่ชี้ `/staff/dashboard` ใช้ pathname เดียวกันและ `startsWith()` จึง active พร้อมกัน; ~~หน้า `/staff/reports` ไม่มีลิงก์ใน sidebar~~ **อัปเดต 2026-12-23: reports อยู่ใน NAV แล้ว; active state พร้อมกันยังไม่ยืนยันซ้ำ** | แยก active state สำหรับ hash/section |
| 🟡 ต่ำ | [`app/staff/products/page.tsx:162`](./app/staff/products/page.tsx) และ [`app/api/products/[id]/route.ts:66`](./app/api/products/[id]/route.ts) | หน้า products ให้เภสัชกรเห็นปุ่มลบ แต่ API อนุญาต DELETE เฉพาะ admin; อีกทั้งปุ่มเรียก “ลบ” แต่ API ทำ soft archive และรายการยังแสดงอยู่ | ซ่อน/disable ปุ่มตาม role และใช้คำว่า archive/ปิดใช้งานให้ตรงพฤติกรรม |
| 🟡 ต่ำ | [`app/api/categories/[id]/route.ts:51`](./app/api/categories/[id]/route.ts) และ [`prisma/schema.prisma:131`](./prisma/schema.prisma) | ลบ category หลังตรวจ count แบบแยก query; ถ้ามีการสร้าง product คั่นระหว่าง count/delete, FK `onDelete: Cascade` อาจลบ product ที่เพิ่งถูกเพิ่ม | ทำการตรวจและลบอย่าง atomic พร้อมป้องกัน cascade ที่ลบ product โดยไม่ตั้งใจ |
| 🟡 ต่ำ | [`app/receipt/[id]/page.tsx:46`](./app/receipt/[id]/page.tsx) และ [`app/api/settings/route.ts:5`](./app/api/settings/route.ts) | หน้าใบเสร็จใช้ชื่อร้าน hard-coded “ร้านยาของเรา” แม้มี storeName ที่ตั้งค่าได้ | โหลด storeName ของ tenant เดียวกันมาแสดง |

### ข้อจำกัด/ความเสี่ยงที่ยืนยันซ้ำ

- Password register จำกัด 72 **ตัวอักษร** แต่ bcrypt จำกัดข้อมูลที่ใช้ hash ที่ 72 **ไบต์**; Unicode อาจเกินขนาดไบต์ และ API จัดการผู้ใช้ยังกำหนดเพียงขั้นต่ำ 6 ตัวอักษรโดยไม่มี max — [`app/api/register/route.ts:25`](./app/api/register/route.ts), [`app/api/users/route.ts:48`](./app/api/users/route.ts), [`lib/auth/password.ts:5`](./lib/auth/password.ts)
- Rate limit เก็บใน process-local Map จึงไม่แชร์ข้าม instance — [`lib/rate-limit.ts:7`](./lib/rate-limit.ts)
- Upload ตรวจนามสกุล ไม่ตรวจ file signature และไม่จำกัดขนาด — [`app/api/upload/route.ts`](./app/api/upload/route.ts)
- RLS และ subscription/billing ยังเป็นตัวอย่าง/ยังไม่ wired เข้า app ตาม §7; **อัปเดต 2026-12-23: stock deduction + stock movement writer + หน้า stock/prescription มีแล้ว** (`lib/stock-fefo.ts`, หน้า `/staff/prescriptions`, `/staff/stock-batches`); **expiry/low-stock alert sender ยังไม่มี**
- Sidebar ซ่อนเมนูตาม role แต่ staff layout ไม่ enforce role รายหน้า; API ยังเป็นชั้นป้องกัน mutation หลัก ผู้ใช้ที่เปิด URL ตรงอาจเห็นหน้า/ปุ่มที่ API จะปฏิเสธ

### ความสอดคล้องของเอกสาร

- §3 เดิมระบุว่า order PATCH ใช้ conditional update ป้องกัน paid/cancelled; source ปัจจุบันทำเช่นนั้นกับ append-items แต่เส้นทาง cancellation ยังเป็น update แยก และ DELETE ยกเลิก paid order ได้ จึงแก้ข้อความใน §3 ให้ตรง source แล้ว
- ข้อความเดิมที่บอกว่า tenant ของใบเสร็จอ่านจาก public row ไม่ตรงกับ `app/receipt/[id]/page.tsx` ซึ่งใช้ active staff session; ปรับ §1 และ §3 แล้ว
- ผล lint/typecheck/build/test ใน §4/§7 เป็นประวัติการตรวจเดิม ไม่ได้รันซ้ำใน re-review นี้

**สถานะ:** พบข้อผิดพลาดที่ควรแก้ก่อนเปิดใช้งานจริง โดยให้เริ่มจาก authorization ของ order detail, การยกเลิก order/payment, การจำกัด Bridge replay ให้เป็น paid order ที่มี outbox และการป้องกัน admin ปิดบัญชีตัวเอง/คนสุดท้าย. เอกสารนี้เป็นผล review; ยังไม่มีการแก้ source code หรือรันทดสอบยืนยันการแก้ไข.

## 10. License (MBA) + Login Diagnosis (2026-12-04)

### 10.1 ข้อวินิจฉัย: "บัญชีนี้ถูกปิดใช้งาน" ไม่ใช่เรื่อง license

| ข้อเท็จจริง | หลักฐาน |
|---|---|
| ข้อความล็อกอินมาจาก `ACCOUNT_INACTIVE` (HTTP 403) ไม่ใช่การตรวจ license | [`app/api/auth/login/route.ts:70`](./app/api/auth/login/route.ts), [`lib/tenant-policy.ts:138`](./lib/tenant-policy.ts) |
| ร้าน `RARZPSC` มีผู้ใช้คนเดียว (admin) และ `active = false` | query `mbs_pharmacy_users` (2026-12-04) |
| MBA company 14 เป็น `Active` แต่ `license_key IS NULL` และ `expiry_date IS NULL` | query `companies` (2026-12-04) |
| ก่อนหน้านี้ Pharmacy ไม่มีระบบตรวจ license กับ MBA เลย | ไม่มี `lib/license.ts`, `/api/license/*`, ไม่มี env license; มีเฉพาะ Core bridge |
| ไม่มี audit log ของการเปลี่ยน `User.active` | ไม่มีตาราง/คอลัมน์ audit ใน schema; `PATCH/DELETE` เขียนทับค่าเดิม |

**สรุป:** MBA `Active` คือ `companies.subscription_status` ไม่ได้ยืนยันว่ามี license key; ส่วนการล็อกอินถูกปฏิเสธเพราะแถวผู้ใช้ในโมดูลถูกปิดใช้งาน — สองเรื่องแยกกัน

### 10.2 สิ่งที่แก้ไขในรอบนี้

- เพิ่มการตรวจ license กับ MBA ตามแบบ Retail: [`lib/license.ts`](./lib/license.ts), [`app/api/license/status/route.ts`](./app/api/license/status/route.ts), [`app/api/license/configure/route.ts`](./app/api/license/configure/route.ts)
- เก็บ key ใน `mbs_pharmacy_store_settings` (`licenseKey`) — ไม่เพิ่ม schema, ไม่เขียน Core DB, ไม่เซ็น/verify key เอง
- กันใช้งานที่ [`app/staff/(workspace)/layout.tsx`](./app/staff/(workspace)/layout.tsx), [`app/owner/dashboard/page.tsx`](./app/owner/dashboard/page.tsx) + [`components/license/LicenseGate.tsx`](./components/license/LicenseGate.tsx): ไม่มี key = standalone, key ผิด/ถูกระงับ = กัน, MBA ล่ม/timeout/401 = `unverified` เปิดร้านพร้อมคำเตือน
- เพิ่มแท็บ License + สถานะใน [`app/staff/(workspace)/settings/page.tsx`](./app/staff/(workspace)/settings/page.tsx) และ sidebar [`components/staff/shell.tsx`](./components/staff/shell.tsx)
- [`app/api/users/[id]/route.ts`](./app/api/users/[id]/route.ts): `PATCH` กัน self-deactivation/demotion และทั้ง `PATCH`/`DELETE` กันการปิด admin ที่ใช้งานได้คนสุดท้าย ภายใน serializable transaction (คืน 409)

### 10.3 ผลตรวจรอบนี้

- `pnpm typecheck` ผ่าน, `pnpm build` ผ่าน, `pnpm lint` 0 error (5 warning เดิม)
- ทดสอบเรียก MBA `POST /api/license/verify` จริง: key ของ company 3 → `valid:true` (`PROFESSIONAL`, หมดอายุ 2026-12-25); key ปลอม → `valid:false` "ลายเซ็น license ไม่ถูกต้อง"
- **แก้ข้อมูลแล้ว (ได้รับคำสั่งเจ้าของ 2026-12-04):** เปิด `mbs_pharmacy_users.active` ของ admin ร้าน `RARZPSC` จำนวน 1 แถว (`UPDATE 1`) และตรวจแล้วว่า `active = true`; ทดสอบ pure login selector ด้วยแถวจริงได้ `ok:true` (ก่อนแก้ได้ `INACTIVE`)
- **ยังไม่ได้:** คลิกทดสอบ UI แบบ end-to-end, ตั้ง env license บน production, deploy
