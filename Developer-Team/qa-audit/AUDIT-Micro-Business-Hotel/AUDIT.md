<!--
CHECKED BY SEAGLASS 2026-12-12 — DOCS DRIFT / INCORRECT CURRENT STATUS.
Confirmed stale references to removed FNB `app/menu/[tableId]`, `/api/orders`, `/api/payments`, `/api/tables`, `/menu`, `/receipt`, `/staff/tables`, `/staff/products`, `/staff/reports`, removed components.
Confirmed stale `read-only`, `no CRUD`, `GET/POST only`, `no housekeeping`, `no check-in/out` claims; I3/I4/I5 added code.
Current `pnpm typecheck` + `pnpm lint` + `pnpm build` pass (warnings listed); no new DB/E2E verification in this audit.
Required fix: separate historical audit findings vs current routes; update or mark historical; don't reuse old status as truth.
-->

> **HISTORICAL (2026-11-21) — ไม่ใช่สถานะปัจจุบัน.** เนื้อหาด้านล่างเป็น audit เก่า; ข้อความหลายจุดถูกแทนที่ด้วยโค้ด/เอกสารรุ่นหลังแล้ว (SEAGLASS เตือน 2026-12-12, ปรับปรุง 2026-12-23 ให้ตรงกับโค้ด):
> - มีหน้า `/staff/rooms`, `/staff/bookings`, `/staff/housekeeping` (ไม่ใช่ "ไม่มี UI CRUD / dashboard อ่านอย่างเดียว").
> - `/api/rooms`, `/api/bookings`, `/api/housekeeping` มี `PATCH`/`DELETE` บน `[id]` แล้ว (ไม่ใช่ GET/POST only).
> - FNB routes/pages (`/api/menu`, `/api/orders`, `/api/payments`, `/api/tables`, `/menu/[tableId]`, `/staff/tables`, `/staff/products`, `/staff/reports`) ถูกถอดออกแล้ว; ที่เหลือคือ legacy `/api/products`, `/api/categories`, `/api/settings`, `/api/reports/daily`.
> - `lib/bridge-sync.ts` ส่ง `order.paid` และ `hotel.booking.checked_out` แล้ว.
> - ใช้ [`AUDIT-CONTEXT.md`](./AUDIT-CONTEXT.md) และ [`Micro-Business-Hotel-SITEMAP.md`](./Micro-Business-Hotel-SITEMAP.md) §10 เป็นสถานะล่าสุด.

# Source Audit — Micro-Business-Hotel

**ตรวจล่าสุด:** 2026-11-21  
**ขอบเขต:** static review ของ auth, tenant scoping, API, schema, หน้า UI, env ที่โค้ดอ่านจริง, โครงสร้างไฟล์/ความซ้ำซ้อนพื้นฐาน, การตรวจ dependency/สแต็ก, และการรัน/ยืนยัน lint, typecheck, build, Prisma generate, tenant isolation (บันทึกจากชุดทดสอบ disposable) รวมถึงการทดสอบ flow สมัคร/ล็อกอิน/แดชบอร์ดบน production ผ่านเบราว์เซอร์จริง  
**ข้อจำกัด:** ไม่ได้รัน tenant isolation suite ใหม่ในรอบนี้ (อ้างอิงผลที่บันทึกไว้ 2026-11-10) และไม่ได้ทดสอบกับฐานข้อมูลลูกค้าจริง/ฐานข้อมูลถาวร

## 1. สรุป

- Authentication เป็น local ทั้งหมด: `/login` + `POST /api/auth/login` และ `/register` + `POST /api/register` ไม่มี SSO/Core
- Hotel เป็น multi-tenant: 1 deployment หลายโรงแรม; tenant มาจาก session (staff/API) หรือแถวข้อมูลสาธารณะ (โต๊ะ/ออเดอร์/ใบเสร็จ) ไม่ใช่ env
- โรงแรมสมัครเองได้ที่ `/register`; ระบบสร้างรหัสโรงแรม `R`+6 และสร้างโรงแรมใหม่เสมอ (ไม่เข้าร่วมโรงแรมเดิม)
- Hotel operations ที่มีจริง (สถานะโค้ด): หน้า dashboard สรุป, `/staff/rooms`, `/staff/bookings`, `/staff/housekeeping`, `/staff/users`, `/staff/settings`; API ห้อง/การจอง/แม่บ้าน มี GET/POST + PATCH/DELETE `[id]` (validation/ownership/overlap), Core-link UI/API, Bridge outbox
- ~~ยังไม่มี UI สำหรับเพิ่ม/แก้ไขห้อง, สร้าง/แก้ไข/ยกเลิกการจอง, เช็กอิน/เช็กเอาต์ หรืออัปเดตงานแม่บ้าน~~ → **มีแล้ว** (โค้ดปัจจุบัน; ข้อความนี้เป็นสถานะเก่า 2026-11-21)
- โค้ด POS/menu ส่วนใหญ่ถูกถอดออกแล้ว; ที่เหลือคือ legacy `/api/products`, `/api/categories`, `/api/settings`, `/api/reports/daily` ซึ่งไม่ใช่ขอบเขตผลิตภัณฑ์ Hotel

## 2. ประเด็นที่พบและสถานะ

| ระดับ | ประเด็น | หลักฐานจาก source | สถานะ |
|---|---|---|---|
| กลาง | `POST /api/rooms` ไม่ validate schema | [`app/api/rooms/route.ts`](./app/api/rooms/route.ts) | **แก้แล้ว** — Zod schema (`roomNumber`, `roomType`, `price`, `status`); `status` เป็น enum canonical เดียวกับ PATCH `[id]` ตั้งแต่ F-04 (2026-12-12, เฉพาะในเครื่อง) |
| กลาง | `POST /api/bookings` ไม่ validate วันที่/ยอด/ห้อง และไม่ตรวจช่วงเวลาชนกัน | [`app/api/bookings/route.ts`](./app/api/bookings/route.ts) | **แก้แล้ว** — Zod (`status` เป็น enum canonical เดียวกับ PATCH `[id]` ตั้งแต่ F-04, 2026-12-12) + room ownership + overlap detection (409) |
| กลาง | Hotel operations ยังไม่ครบวงจร | ~~ไม่มี UI ห้อง/การจอง/เช็กอิน-เอาต์; `Housekeeping` อ่านอย่างเดียว~~ — โค้ดปัจจุบันมี UI ครบ; ยังไม่มี hotel revenue report | เปิด (เหลือ revenue report เท่านั้น) |
| กลาง | Housekeeping completed ไม่คืนห้องเป็น "available" | [`app/api/housekeeping/[id]/route.ts`](./app/api/housekeeping/[id]/route.ts) | **แก้แล้ว** — PATCH transitioning to `completed` คืน room จาก `cleaning` → `available` ใน transaction เดียว แบบ idempotent (F-06, 2026-12-12, เฉพาะในเครื่อง) |
| กลาง | `GET/POST /api/bookings` และ `/api/rooms` ตรวจ ownership ไม่ครบ | [`app/api/bookings/route.ts`](./app/api/bookings/route.ts) | **แก้แล้ว** — scope room ด้วย `companyId` ก่อนสร้าง booking |
| กลาง | Bridge sync | [`lib/bridge-sync.ts`](./lib/bridge-sync.ts) | บางส่วน — ส่ง `order.paid` และ `hotel.booking.checked_out`; deposit/refund/check-in event ยังไม่มี |
| กลาง | Seed ยังมีข้อมูล POS demo (categories/products/tables) | [`db/seed.ts`](./db/seed.ts) | **แก้แล้ว** — ลบ POS seed data ออก เหลือ rooms/users/shop/store settings |
| กลาง | `pnpm audit` พบ high vulnerabilities ใน transitive dependencies | `pnpm audit` (2026-11-21) | เปิด — ไม่มี critical ที่ยืนยันในรอบนี้ แต่มี high ผ่าน dependency chain บางเส้นทาง (เช่น prisma studio/lodash, `@vercel/blob`/undici, eslint chain/brace-expansion) ต้องติดตาม upstream fix ที่เข้ากันได้ |
| ต่ำ | หน้า "ตั้งค่าโรงแรม" ยังผสมตั้งค่าชุด POS | [`components/staff/shell.tsx`](./components/staff/shell.tsx), [`app/staff/settings/page.tsx`](./app/staff/settings/page.tsx) | เปิด — แยกหน้าตั้งค่า Hotel ให้ชัดเจน |
| ต่ำ | Legacy POS API routes ยังเข้าถึงได้ | [`app/api/`](./app/api/) (`products`, `categories`, `settings`, `reports/daily`) | เปิด — ต้องตัดสินใจเก็บ/ถอด (หน้า POS ถูกถอดหมดแล้ว) |
| ต่ำ | ไม่มี UI สำหรับดู/กด retry Bridge outbox (มีเฉพาะ API) | [`app/api/bridge-sync/route.ts`](./app/api/bridge-sync/route.ts) | เปิด — ต้องมีหน้าแอดมิน |
| ต่ำ | เอกสาร handoff เก่า (`AI-HANDOFF.md`, `AI-HANDOFF/`, `PROMPTS.md`) ไม่สะท้อนสถานะปัจจุบัน | repo root | **แก้แล้ว (2026-11-21)** — ลบไฟล์/โฟลเดอร์ที่ไม่ใช้งานและอัปเดตเอกสารที่เกี่ยวข้อง |
| ข้อมูล | คอลัมน์ `core_user_id` ยังอยู่แต่ไม่มี SSO flow ใช้งาน | [`prisma/schema.prisma`](./prisma/schema.prisma) | คงไว้เป็นประวัติ/ที่เชื่อม Core ในอนาคต |
| ข้อมูล | REQ-001 (Core-link settings UI) เคยค้างใน handoff เก่า แต่ UI มีอยู่แล้ว | [`app/staff/settings/page.tsx`](./app/staff/settings/page.tsx), `/api/core-link` | **สะท้อนแล้ว** — ลบ handoff เก่า; สถานะจากโค้ดคือมี UI/API แล้ว |

## 3. สิ่งที่แก้ไข/ยืนยันแล้ว

- ลบ SSO (Core) ออกทั้งหมด: ไม่มี route, callback, verifier หรือปุ่มใน UI
- เพิ่ม self-registration ของโรงแรมใหม่: `/register` + `POST /api/register` (รหัสโรงแรม `R`+6, reserved emails, rate limit) และบันทึก `shopName`/`ownerName` ลง `mbs_hotel_shops`
- เพิ่มตาราง `mbs_hotel_shops` และผูก `core_company_id` แบบ optional
- Tenant scoping มาจาก session / แถวข้อมูลสาธารณะ ทั้ง API และหน้า staff (ไม่ใช้ env `MBS_COMPANY_ID` ใน request)
- `GET/POST /api/rooms` และ `GET/POST /api/bookings` ใช้ tenant จาก session พร้อม validation/ownership/overlap ตามที่ implement
- Email policy: อีเมลทั่วไป unique ทั้งโมดูล; อีเมลทดสอบ unique ต่อโรงแรม (partial unique indexes)
- `POST /api/payments` และ `POST /api/payments/batch` scope order/payment ด้วย `companyId` จาก session
- หน้าใบเสร็จอ่าน order/payment ตาม `companyId` ของ order และตรวจ token/สิทธิ์ก่อนแสดง
- `GET /api/products`, `/api/categories`, `/api/settings` ต้องมี staff session และ scope ตามโรงแรม
- Bridge outbox: เขียน event ก่อนส่ง, idempotency key unique, โรงแรมที่ยังไม่ผูก Core ได้สถานะ `awaiting_link`
- Seed: company-scoped, ลบ POS demo data, seed rooms/users/shop/store settings ตามโรงแรม
- Core-link UI: แท็บ "เชื่อมต่อ Core" ใน `/staff/settings` (GET/POST/DELETE `/api/core-link`, replay outbox)
- Rollback SQL ครบทั้ง 5 migration (`down.sql`) และทดสอบ roundtrip บน disposable DB (apply 5 → down 5)
- Session production บังคับ `SESSION_SECRET` ≥ 32 ตัวอักษร
- **2026-11-21 (upgrade/cleanup/docs):**
  - บังคับ Node `>=24` (`engines.node`, `.nvmrc`), อัปเกรด `packageManager` เป็น `pnpm@12.21.0`
  - อัปเกรด dependencies/devDependencies ให้ทันสมัยเท่าที่เข้ากันได้ (React 19.3.1, Prisma 7.10.1, dotenv 18, postgres 4, jose, pg, @vercel/blob, ESLint 10.15.0, Tailwind 4.3.5, tsx, `@types/node` 26, `@types/react` 19.3 ฯลฯ) และ regenerate Prisma client
  - คง TypeScript 5.9.x (latest 5.x) เพื่อความเข้ากันได้ของ `typescript-eslint`/lint stack ปัจจุบัน; อัปเดต `tsconfig` เป็น ES2022 target/lib
  - ลบไฟล์/โฟลเดอร์เก่าที่ไม่ใช้งาน: `AI-HANDOFF.md`, `AI-HANDOFF/`, `PROMPTS.md`
  - ตรวจซ้ำ: ไม่พบ duplicate content ใน `app/lib/components`, ไม่พบ `console.log`/`debugger` ใน `app/lib`, `.env` ถูก gitignore
  - เพิ่มตัวอย่างบัญชีทดสอบใน `.env` (local, gitignored) ตามคำสั่ง

## 4. ผลการตรวจและยืนยัน

### 4.1 ตรวจซ้ำล่าสุด (2026-11-21)
- `pnpm install`: ผ่าน (lockfile อัปเดต)
- `pnpm db:generate`: ผ่าน (Prisma Client 7.10.1)
- `pnpm typecheck`: ผ่าน
- `pnpm lint`: ผ่าน (0 errors, 7 warnings เดิม)
- `pnpm build`: ผ่าน
- `pnpm audit`: มี high findings ใน transitive dependencies บางเส้นทาง (ไม่พบ critical ที่ยืนยันในรอบนี้)
- Static checks: ไม่พบ duplicate content ใน `app/lib/components`, ไม่พบ `console.log`/`debugger` ใน `app/lib`, ไม่มี secret ที่ track ใน git

### 4.2 ผลบันทึกจากการตรวจก่อนหน้า (2026-11-10/11/12, disposable/local)
- `prisma migrate deploy` กับ PostgreSQL แบบ disposable: ผ่านทั้ง 5 migrations
- Seed โรงแรม `1`: ผ่าน
- `pnpm test:tenant` (`scripts/tenant-isolation-check.mjs`) กับ `mbs-hotel-tenant-pg` (port 5442): **58 passed, 0 failed** (ตามบันทึกชุดทดสอบเดิม)
  - DB constraints, self-registration, login/tenant selection, cross-tenant API, order/payment isolation, role guard, Bridge outbox (`success`, `awaiting_link`, retry after link)
- Rooms/Bookings validation/ownership/overlap: มีการยืนยันในชุดทดสอบและทบทวนซอร์สตามบันทึกก่อนหน้า

> หมายเหตุ: ชุด `test:tenant` ไม่ได้รันซ้ำในรอบ 2026-11-21 จึงรายงานผลจากบันทึกที่มีอยู่ ไม่ได้อ้างว่าเพิ่งรันใหม่

### 4.3 Production browser verification (2026-11-21)
- ทดสอบบน `https://micro-business-hotel.vercel.app` ผ่านเบราว์เซอร์จริง (กรอกฟอร์มเอง, ไม่ยิง API โดยตรง, ไม่ใช้ dev server, ไม่ seed DB)
- สมัครสมาชิก/เปิดโรงแรมใหม่ที่ `/register`: **สำเร็จ** (ระบบแสดงรหัสโรงแรม `R`+6)
- ล็อกอินที่ `/login` ด้วยบัญชีที่สมัคร: **สำเร็จ** → redirect เข้า `/staff/dashboard` และแสดงข้อมูลผู้ใช้/หน้า Front desk ปกติ
- บัญชีตัวอย่างที่ใช้ทดสอบถูกบันทึกใน `.env` (local, gitignored) เพื่อใช้อ้างอิงการทดสอบ

## 5. ข้อจำกัด

- Tenant suite ต้องมี app server รันอยู่ (`BASE_URL`) สำหรับ HTTP checks และต้องตั้งค่า env ที่เหมาะสม; รอบล่าสุดไม่ได้รันซ้ำ
- Bridge checks ต้องตั้ง `EXPECT_BRIDGE=1` และเริ่มแอปด้วย `MBS_HUB_URL`/`MBS_BRIDGE_TOKEN`
- Suite/การตรวจรอบนี้ไม่ครอบคลุม performance, accessibility, browser compatibility เชิงลึก หรือ load/security penetration test
- ผล production ที่ยืนยันเป็น flow สมัคร/ล็อกอิน/แดชบอร์ดของบัญชีทดสอบที่สร้างใหม่ ไม่ใช่การยืนยันข้อมูลลูกค้าจริงหรือทุก workflow ของโรงแรม
- การทดสอบ production ผ่านการสมัครเว็บจริงทำให้มีบัญชี/โรงแรมทดสอบเกิดขึ้นใน production DB ตามพฤติกรรมระบบปกติ

## 6. Validation & Ownership notes

**Rooms API (`POST /api/rooms`):**
- ✓ Zod schema validation (roomNumber, roomType, price, status)
- ✓ Tenant ownership/scoping ตาม session
- ✓ สถานะ: Validated, tenant-scoped (ตามซอร์ส/การตรวจที่บันทึก)

**Bookings API (`POST /api/bookings`):**
- ✓ Zod schema validation (roomId, guestName, checkIn, checkOut, status, total)
- ✓ Room ownership verification (404 เมื่อ room ไม่อยู่ใน tenant)
- ✓ Overlap detection (409 เมื่อช่วงเวลาชน)
- ✓ Tenant isolation: GET `/api/bookings` คืนเฉพาะข้อมูล tenant
- ✓ สถานะ: Validated, tenant-scoped, overlap-protected (ตามซอร์ส/การตรวจที่บันทึก)

**Last Verified:** 2026-11-21  
**Verification Method:** Local disposable PostgreSQL + tenant isolation suite (recorded 2026-11-10) + code audit + lint/typecheck/build/db:generate (2026-11-21) + production browser E2E register/login/dashboard (2026-11-21)  
**Build Status:** ✓ TypeScript pass, ✓ Lint pass (0 errors, 7 warnings), ✓ Build pass, ✓ Prisma client generated  
**Docs Sync Note:** เอกสารนี้เป็น audit เชิงประวัติศาสตร์ (2026-11-21) — ข้อความที่ขัดกับโค้ดถูกทำเครื่องหมาย/แก้ใน 2026-12-23; สถานะปัจจุบันดู `AUDIT-CONTEXT.md` และ Sitemap §10
