# AUDIT.md (HISTORICAL) — Micro-Business-Rental

> **สถานะเอกสารนี้: เก็บไว้เป็นประวัติการตรวจรอบเก่า (2026-12-21).**
> สถานะปัจจุบันที่ตรงกับโค้ด/หลักฐานล่าสุดให้ดู: `Micro-Business-Rental-SITEMAP.md` และ `AUDIT-CONTEXT.md` (อัปเดต 2026-12-25, ปิดประเด็นที่แก้แล้ว)

<!--
CHECKED BY SEAGLASS 2026-12-12 — DOCS DRIFT / INCORRECT CURRENT STATUS.
Confirmed stale `Legacy POS/menu` references to verified-removed FNB routes/pages after F2; separate historical vs current.
Confirmed stale references in `Legacy POS/menu present but out of scope` in AGENTS/README; don't claim removed `/staff/products`, `/staff/tables`, `/staff/reports`, `/menu`, `/receipt`, `/api/orders`, `/api/payments`, `/api/tables`, `/api/menu` remain.
F1 `paidAt` + paid-date display + F4 create-installment UI are added; F4 has confirmed empty/filtered-list bug; no new runtime DB/E2E verification in this audit.
Historical production checks are not evidence for current F1–F5; current `pnpm typecheck` + `pnpm lint` + `pnpm build` pass.
-->

# Source Audit — Micro-Business-Rental

> ⚠️ **HISTORICAL (สถานะ ณ 2026-11-12/2026-11-21, อัปเดตย่อ 2026-12-12 โดย Seaglass) — ไม่ใช่สถานะปัจจุบัน**
> สำหรับสถานะปัจจุบันที่ตรวจกับโค้ด HEAD `32a0075` (2026-12-23) ให้ดู `AUDIT-CONTEXT.md` และ `Micro-Business-Rental-SITEMAP.md` ในโฟลเดอร์เดียวกัน

**วันที่ตรวจ:** 2026-11-12 (อัปเดตล่าสุด 2026-11-21)  
**ขอบเขต:** static review ของ auth, tenant scoping, API, schema, หน้า UI และ env ที่โค้ดอ่านจริง รวมกับการรัน lint/typecheck/build และ tenant isolation suite กับ PostgreSQL แบบ disposable  
**ผลทดสอบ Production:** ผ่านการสมัครสมาชิก + ล็อกอินด้วยเบราว์เซอร์จริงบน `https://micro-business-rental.vercel.app/` เมื่อ 2026-11-21 (ดูข้อ 4.1)

## 1. สรุป

- Authentication เป็น local ทั้งหมด: `/login` + `POST /api/auth/login` และ `/register` + `POST /api/register` ไม่มี SSO/Core
- Rental เป็น multi-tenant: 1 deployment หลายร้าน; tenant มาจาก session (staff/API) หรือแถวข้อมูลสาธารณะ (โต๊ะ/ออเดอร์/ใบเสร็จ) ไม่ใช่ env
- ร้านสมัครเองได้ที่ `/register`; ระบบสร้างรหัสร้าน `R`+6 และสร้างร้านใหม่เสมอ (ไม่เข้าร่วมร้านเดิม)
- Rental ที่ใช้งานได้จริงมี dashboard แบบอ่านอย่างเดียว, หน้า/API CRUD สำหรับทรัพย์สิน/สัญญา/งวดค่าเช่า/งานบำรุงรักษา, หน้าจัดการพนักงาน, แท็บเชื่อม Core และ Bridge outbox
- การสร้างรอบค่าเช่าอัตโนมัติ, ยอดค้าง, แจ้งเตือน, และ rent-specific Bridge event ยังไม่ implement
- โค้ด POS/menu บางส่วนยังอยู่ใน repo (เช่น `/staff/settings`, API `products`, `categories`, `reports/daily`, `settings`, `upload`, `images`) แต่ไม่ถูก link จาก sidebar และไม่ใช่ขอบเขตผลิตภัณฑ์ Rental · หน้า `/staff/products`, `/staff/tables`, `/staff/reports`, `/menu/[tableId]`, `/receipt/[id]` และ API `/api/orders`, `/api/payments`, `/api/tables`, `/api/menu` ถูกลบแล้ว (F2) *(แก้ให้ตรงโค้ด HEAD 2026-12-23)*

## 2. ประเด็นที่พบและสถานะ

| ระดับ | ประเด็น | หลักฐานจาก source | สถานะ |
|---|---|---|---|
| กลาง | Bridge sync ส่ง event `order.paid` ของ POS ไม่ใช่ rent receipt/lease-renewal | [`lib/bridge-sync.ts`](./lib/bridge-sync.ts) | เปิด — ต้องออกแบบ event เฉพาะค่าเช่า |
| สูง | `/api/rents` (POST) และ PATCH `[id]` รับสถานะเป็น string อิสระ และเปลี่ยนงวดที่ `paid` กลับเป็นสถานะอื่นได้ → จากนั้น admin ลบรายการนั้นได้ | [`app/api/rents/route.ts`](./app/api/rents/route.ts), [`app/api/rents/[id]/route.ts`](./app/api/rents/[id]/route.ts) | แก้แล้ว (2026-12-15) — enum `pending/paid/overdue`; `paid` เป็นสถานะสุดท้าย ห้ามย้อน/ล้าง paidAt (409) และตั้ง paidAt ใน update เดียว |
| กลาง | ต่อสัญญาซ้ำพร้อมกันสร้างงวดค่าเช่าซ้ำ (อ่าน `endDate` ก่อนเริ่ม transaction) | [`app/api/contracts/[id]/renew/route.ts`](./app/api/contracts/[id]/renew/route.ts) | แก้แล้ว (2026-12-15) — lock แถวสัญญา (`FOR UPDATE`) + optimistic check `endDate` + กันงวดซ้ำวันครบกำหนด (409) |
| กลาง | retry ของ renew ที่ส่งซ้ำ *หลัง* คำขอแรก commit แล้ว ยังแยกจาก "ต่อสัญญาครั้งที่สองโดยตั้งใจ" ไม่ได้ | [`app/api/contracts/[id]/renew/route.ts`](./app/api/contracts/[id]/renew/route.ts) | แก้แล้ว (2026-12-15) ตามแนวทาง A — ต่อสัญญาได้เฉพาะเมื่อ `endDate` เหลือ ≤ 30 วัน (หรือยังไม่มี `endDate`); หลังต่อแล้ว endDate อยู่ไกล → retry ได้ 409 |
| สูง | การแก้ไข/ลบงวดค่าเช่า (amount/dueDate/paid) ไม่มีหลักฐานว่าใครแก้อะไร — `paid` ยังถูกแก้ amount ได้ | [`app/api/rents/[id]/route.ts`](./app/api/rents/[id]/route.ts) | แก้โค้ดแล้ว (2026-12-15) — เพิ่มตาราง `mbs_rental_rent_audit_logs` + เขียน audit ใน transaction เดียวกับ update/delete; **migration ยังไม่ apply** |
| กลาง | ยังไม่มี UI สำหรับดู/กด retry Bridge outbox (มีเฉพาะ API) | [`app/api/bridge-sync/route.ts`](./app/api/bridge-sync/route.ts) | เปิด — ต้องมีหน้าแอดมิน |
| กลาง | ยังไม่มีการสร้างรอบค่าเช่าอัตโนมัติ, ยอดค้าง, และแจ้งเตือนค้างชำระ/ครบกำหนด/หมดสัญญา | Rental domain | เปิด — roadmap |
| ต่ำ | Legacy POS routes ยังเข้าถึงได้แม้ sidebar ไม่ลิงก์ — **เหลือเฉพาะ `/staff/settings`** (หน้า `/staff/products`, `/staff/tables`, `/staff/reports`, `/menu/[tableId]`, `/receipt/[id]` ถูกลบแล้ว) | `app/staff/settings/`, [`components/staff/shell.tsx`](./components/staff/shell.tsx) | เปิด — ต้องตัดสินใจเก็บ/ถอด |
| ต่ำ | `components/staff/kitchen-board.tsx`, `cashier-board.tsx`, `order-modal.tsx` ไม่ถูก import จากหน้าใด | grep ทั้ง `app/`, `components/`, `lib/` | ปิด — ลบออกแล้ว (2026-11-20) |
| ต่ำ | `/staff/settings` ใช้ label "ตั้งค่าธุรกิจ" แต่มีทั้งหมวดหมู่เมนู POS, ข้อมูลร้าน และเชื่อม Core | [`app/staff/settings/page.tsx`](./app/staff/settings/page.tsx), [`components/staff/shell.tsx`](./components/staff/shell.tsx) | เปิด — ชื่อเมนูไม่ตรงเนื้อหาทั้งหมด |

## 3. สิ่งที่แก้ไขแล้ว (ยืนยันจาก source)

- ลบ SSO (Core) ออกทั้งหมด: ปุ่ม, callback, `POST /api/auth/sso`, `lib/auth/sso.ts`
- เพิ่ม self-registration ของร้านใหม่: `/register` + `POST /api/register` (รหัสร้าน `R`+6, reserved emails, rate limit)
- เพิ่มตาราง `mbs_rental_shops` และผูก `core_company_id` แบบ optional
- Tenant scoping ย้ายจาก env `MBS_COMPANY_ID` → session / แถวข้อมูลสาธารณะ ทั้ง API และหน้า staff
- Email policy: อีเมลทั่วไป unique ทั้งโมดูล; อีเมลทดสอบ unique ต่อร้าน (partial unique indexes)
- `POST /api/payments` และ `POST /api/payments/batch` scope order ด้วย `companyId` จาก session
- `POST /api/contracts` มี Zod validation, ตรวจ ownership ของ asset ตาม company และใช้ `prisma.$transaction`
- เพิ่มหน้า CRUD สำหรับทรัพย์สิน, สัญญา, งวดค่าเช่า, งานบำรุงรักษา และแท็บเชื่อม Core ใน settings
- เพิ่ม API update/delete/renew สำหรับ Rental domain และ priority ของ maintenance
- ปรับ lint ให้ไม่มี error (เหลือ warning จำนวนน้อย) ในหน้า staff ใหม่
- Bridge outbox: เขียน event ก่อนส่ง, idempotency key unique, ร้านที่ยังไม่ผูก Core ได้สถานะ `awaiting_link`
- Seed กำหนด `company_id` ให้ทุกแถวและ upsert ร้านตาม `MBS_COMPANY_ID`
- Session production บังคับ `SESSION_SECRET` เป็นสุ่มจริง ≥ 32 ตัวอักษร; placeholder/ค่าที่เดาได้ถูกปฏิเสธ (fail-fast)
- แก้ migration order: เปลี่ยน `mbs_rental_add_shops` → `mbs_rental_1_add_shops` (fresh `prisma migrate deploy` เคยล้มเหลวเพราะ `add_maintenance_priority` ALTER ตาราง shops ก่อนตารางถูกสร้าง)
- อัปเกรด dependencies เป็น latest stable (Next 16.4.6, React 19.3.1, Prisma 7.10.1, ESLint 10.15.0, pnpm 12.21.0), บังคับ Node ≥ 24 ใน `engines` และ CI; ตรวจ build/typecheck/lint/db:generate ผ่านบน Node 24 (ข้าม Prisma 8 RC และ TypeScript 7 ที่ typescript-eslint ยังไม่รองรับ)
- Daily report ใช้ขอบเขตวันตาม `Asia/Bangkok` (+07:00)
- `/staff/rents`: แก้ bug ที่ modal สร้างงวดค่าเช้า (create) ไม่แสดงผลตอน list ว่างหรือกรองเงาะ — block `{createOpen && (...)}` ย้ายออกจาก ternary เป็น sibling ใน root div; `openCreateModal()` เริ่ม `setCreateOpen(true)` ก่อน fetch และ `setContracts` เฉพาะตอน `/api/contracts` สำเร็จ; เมื่อ fetch fail modal ยังเปิดและแสดง error บน red banner ใน modal (role="alert") พร้อมปุ่ม "โหลดสัญญาอีกครั้ง"; error/success banner ระดับหน้าเป็น `relative z-[60]` เพื่อให้ชัดเหนือ overlay modal (z-50) จริง (F-01 review: `z-[60]` เดิมไม่มี position จึงไม่ทับ modal — แก้พร้อมเพิ่ม error ใน modal สำหรับ validation/submit)

## 4. ผลการตรวจ

- Login end-to-end บน disposable PostgreSQL (container `mbs-rental-login-test`, port 5437): **ผ่าน**
  - `POST /api/auth/login` (`admin@menu.local` / `<ADMIN_PASSWORD>` / `shopCode=1`) → **200** พร้อม session cookie
  - `GET /api/auth/me` → 200; `GET /staff/dashboard` → **200** (title `ศูนย์ควบคุมธุรกิจเช่า | Rental Suite`)
  - หน้า staff ทั้งหมด → 200; ไม่มี session → 307 redirect ไป `/login`
  - Rate limit login (โค้ด HEAD): shared DB-backed = **30 ครั้ง/5 นาที ต่อ IP + 10 ครั้ง/5 นาที ต่อ email** (`app/api/auth/login/route.ts:28-29`, `lib/shared-rate-limit.ts`) *(ค่าที่บันทึกเดิม "10/นาที/IP" เป็นของ in-memory รุ่นก่อน แก้ให้ตรงโค้ด 2026-12-23)*
- `pnpm lint`: ผ่าน (0 errors, 3 warnings)
- `pnpm typecheck`: ผ่าน
- `pnpm build`: ผ่าน
- รัน `prisma migrate deploy` กับ PostgreSQL แบบ disposable: ผ่านทั้ง 6 migrations
- Seed ร้าน `1`: ผ่าน
- `pnpm test:tenant` (script `scripts/tenant-isolation-check.mjs`) กับ `mbs-rental-tenant-pg` (port 5437): **58 passed, 0 failed** (ผลเดิม ณ 2026-11-10)
  - DB constraints, self-registration, login/tenant selection, cross-tenant API, order/payment isolation, role guard, Bridge outbox (`success`, `awaiting_link`, retry after link)
- Production: ตรวจผ่านเบราว์เซอร์จริง (ดูข้อ 4.1); ไม่ได้เชื่อม Dev
- Hardening 2026-11-21 (แก้จาก review): ปฏิเสธ weak `SESSION_SECRET`, กัน open redirect (`?next=`), กัน JSON parse error, ตรวจ user `active`/tenant ในหน้า staff ด้วย `requireRole()`, prune rate-limit buckets + ให้ความสำคัญ `x-vercel-forwarded-for`, fail-fast เมื่อ `DATABASE_URL` หาย/ผิดรูป
- Housekeeping 2026-11-21: ลบ `AI-HANDOFF.md`, `AI-HANDOFF/requests/REQ-001-core-link-settings-ui.md` (status `ready-for-kiro` แต่ UI เสร็จและมีอยู่ใน `/staff/settings`) และ `PROMPTS.md` (ไม่มี references) — บทบาท Kiro/OpenCode ยังอยู่ใน `AGENTS.md`, สัญญา `/api/core-link` ย้ายไป [`README.md`](./README.md#34-bridge-outbox-ทางเลือกสำหรับเชื่อม-core-ภายหลัง), แนวทางดูแลระบบอยู่ใน [`MAINTENANCE.md`](./MAINTENANCE.md); grep แล้วไม่มีลิงก์/การใช้งานจริงที่ยังชี้ไปไฟล์ที่ถูกลบ (เหลือแต่บันทึกประวัติการลบในเอกสารข้างต้น)

### 4.1 Production verification — เบราว์เซอร์จริง (2026-11-21)

ไม่ใช้ dev server / ไม่ยิง API ตรง / ไม่ seed DB — กรอกฟอร์มผ่าน `https://micro-business-rental.vercel.app/`:

- `/` → `/login` → `/register` → กรอกสมัคร → "เปิดร้านสำเร็จ", รหัสร้าน `R6ALLW5`
- `/login` ด้วย `prod.verify@example.com` / รหัสผ่านจาก `VERIFY_PASSWORD` ใน `.env` เครื่อง / `R6ALLW5` → redirect ไป `/staff/dashboard` (title `ศูนย์ควบคุมธุรกิจเช่า | Rental Suite`)
- Sidebar: `Prod Verifier` / `ผู้ดูแล` / `prod.verify@example.com`; กด `ทรัพย์สิน` → `/staff/assets` ผ่าน
- Console: ไม่มี error

**ก่อน deploy:** หมุน `SESSION_SECRET` ใน Vercel Dashboard เป็นค่าสุ่มจริง ≥ 32 ตัวอักษร (guard ใหม่ปฏิเสธ placeholder) — AI ไม่ได้ login Vercel และไม่ได้ deploy

## 5. ข้อจำกัด

- Tenant suite ต้องมี app server รันอยู่ (`BASE_URL`) สำหรับ HTTP checks; ถ้าไม่ตั้งจะตรวจเฉพาะ DB constraints
- Bridge checks ต้องตั้ง `EXPECT_BRIDGE=1` และเริ่มแอปด้วย `MBS_HUB_URL`/`MBS_BRIDGE_TOKEN`
- ไม่ได้ตรวจ performance, accessibility หรือ browser compatibility เชิงลึก
- การตรวจครั้งนี้ปรับเอกสารให้ตรงกับ source; ไม่ได้เปลี่ยนพฤติกรรม product นอกเหนือจากที่ระบุในหัวข้อ 3
