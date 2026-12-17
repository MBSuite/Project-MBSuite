# TASK-EVAL-002 — ตรวจข้อเท็จจริงและข้อขัดแย้งเอกสาร: `Micro-Business-Suite`

> **ขอบเขต:** read-only · ตรวจ source/docs ใน repo เท่านั้น · ไม่ได้รัน test/build/lint, ไม่ได้เชื่อมฐานข้อมูล, ไม่ได้ตรวจ production/deployed environment  
> **Product root:** `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite`  
> **Path references:** เส้นทางในรายงานเป็น path สั้น relative to Product root; `path:line` ทุกข้ออ้างบรรทัดจริงในไฟล์ และ quote เป็นข้อความ verbatim (อาจตัดหลายบรรทัดออก แต่ไม่ได้แก้คำในบรรทัดที่ยกมา)  
> **การตีความ:** ข้อเท็จจริงแยกจากข้อสรุป; สิ่งที่ไม่ได้ตรวจหรือไม่พบให้เขียนในหมวด 4 ไม่สรุปแทน

---

## 1. ข้อเท็จจริงที่ตรวจได้

| # | ข้อ | หลักฐาน `path:line` | Verbatim |
|---:|---|---|---|
| 1 | `Micro-Business-Suite` คือ **Core** ด้านบัญชี/รายงาน/ภาษีขององค์กร ไม่ใช่โมดูลปฏิบัติการเดี่ยว; Core เก็บ consolidated books และ organization-level reports ส่วนโมดูลลูกเก็บข้อมูลปฏิบัติการของตน | `AGENTS.md:13-16` | `This repository is the **Core**: central accounting, monthly reporting, revenue/cost/profit-and-loss analysis, inventory overview, and tax workflows for organizations with branches or franchises.` · `A module owns its detailed operational records; Core owns the consolidated books, organization-level reports, and tax workflow.` |
| 2 | Stack ที่ README ระบุคือ Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS 4; ส่วน package ระบุ Next `^16.4.5`, React `^19.3.1`, TypeScript `^5.9.3`, Tailwind `^4.3.4`, และ package manager `pnpm@10.34.5` | `README.md:189-194` · `package.json:5,52,58,71,73` | `**Stack:** Next.js 16 (App Router) + React 19 + TypeScript 5` · `**UI:** Tailwind CSS 4 + lucide-react` · `"packageManager": "pnpm@10.34.5",` · `"next": "^16.4.5",` · `"react": "^19.3.1",` · `"tailwindcss": "^4.3.4",` · `"typescript": "^5.9.3"` |
| 3 | ใช้ PostgreSQL ผ่าน `pg` `Pool`; URL มาจาก `POSTGRES_URL` หรือ `DATABASE_URL`; pool `max: 3`, `idleTimeoutMillis: 10000`, `connectionTimeoutMillis: 15000`; SSL `rejectUnauthorized: true` เว้นแต่ `sslmode=disable`; README/docs ระบุ Neon สำหรับ deployed runtime | `lib/db.ts:2,10-15,18-34` · `README.md:28,134,193` · `docs/ARCHITECTURE.md:5-6` | `import { Pool } from 'pg';` · `const databaseUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;` · `const ssl = sslMode === "disable" ? false : { rejectUnauthorized: true };` · `max: 3,` · `Database: PostgreSQL — Neon for both Dev and the deployed Production runtime` |
| 4 | Core และอีกห้าโมดูลใช้ฐาน PostgreSQL ร่วมกันได้ แต่ห้ามแอปอ่าน/เขียนตารางของแอปอื่นโดยตรง; การรับส่งข้อมูลต้องผ่าน authenticated API/Bridge contract พร้อม source IDs/company/branch/event time/currency/status และ idempotency | `AGENTS.md:15-18` · `README.md:28-39` · `docs/ARCHITECTURE.md:13-14` | `Integrate only through authenticated APIs/Bridge contracts, never by directly reading or writing a module's database.` · `Preserve source IDs, company and branch mapping, event time, currency, and idempotency; make duplicate/retried events safe and visible.` · `**ฐานข้อมูลเดียว:** Core และโมดูลทั้งหกใช้ PostgreSQL ชุดเดียวกัน — Neon สำหรับ Dev` |
| 5 | Auth เป็น custom JWT ไม่ใช่ NextAuth: `jose`, JWT HS256 อายุ 1 วัน, password ใช้ `bcryptjs`, cookie `session-token` (`httpOnly`, `sameSite=lax`, `secure` production, `maxAge: 86400`), secret `NEXTAUTH_SECRET` หรือ `AUTH_SECRET`; route protection อยู่ `proxy.ts`; ห้ามสร้าง/ใช้ `middleware.ts`; ไม่มี SSO; มี flow 2FA แยกเมื่อ `totp_enabled` | `AUTH_RULES.md:4-15,34-48` · `lib/auth.ts:1-17,168-227` · `app/api/login/route.ts:3,63-98` · `proxy.ts:47-79,90-174` | `**Custom JWT** ด้วย `jose` library (ไม่ใช่ jsonwebtoken)` · `**bcryptjs** - สำหรับ password hashing` · `.setProtectedHeader({ alg: "HS256" })` · `.setExpirationTime("1d")` · `const match = await bcrypt.compare(password, user.password);` · `cookieStore.set("session-token", token, {` · `ระบบนี้ **ไม่มี SSO** และไม่มีการล็อกอินข้ามเว็บระหว่าง Core กับโมดูล:` · `if (user.totp_enabled) {` · `requires2FA: true,` · `pendingToken,` |
| 6 | RBAC canonical roles คือ `superadmin`, `admin`, `user` (lowercase); permission source คือ `groups`, `group_permissions`, `user_groups`; actions คือ `create`, `read`, `update`, `delete`, `export`, `manage`; `isSuperAdmin` ตรวจ `users.role`; admin-level helper รวม `admin`/`superadmin` และ group 2 สำหรับ `isAdmin`, แต่ superadmin-only console ใน `proxy.ts` ต้องใช้ `superadmin` | `docs/RBAC_STANDARD.md:5-35` · `CORE_RULES.md:9-15` · `lib/core-standards.ts:2-15` · `lib/permissions.ts:197-223` · `proxy.ts:143-161` | `- `superadmin`: full administrative control` · `- `admin`: administrative control for operations and configuration` · `- `user`: standard user access, constrained by assigned RBAC groups` · `**Roles in code and database must use lowercase only:** `superadmin`, `admin`, `user`` · `return String(role || "").toLowerCase() === "superadmin";` |
| 7 | Bridge events ที่ยืนยันได้ตอนนี้มี `order.paid` (โมดูล standalone ส่งแบบทั่วไป) และ `payment.received` (Core validator รู้จัก); ไม่ควรอ้างว่า booking/rental/service-contract/pharmacy-stock/inventory-cost หรือ domain events อื่นรองรับจนกว่า contracts + end-to-end tests จะมี; Core inbound webhook มี `Idempotency-Key` หรือ `event_id` สำหรับ legacy route และ migration `add_integration_webhook_idempotency.sql` | `AGENTS.md:17-19` · `README.md:35-39,137` · `migrations/add_integration_webhook_idempotency.sql` | `Standalone modules currently send the generic `order.paid` event; the Core validator also recognizes `payment.received`.` · `Do not claim that booking, rental, service-contract, pharmacy-stock, inventory-cost, or other domain events are supported until their contracts and end-to-end tests exist.` · `Legacy integration webhook ต้องส่ง `Idempotency-Key` (หรือ `event_id` ใน JSON body) ที่ไม่ซ้ำต่อ provider/event` |
| 8 | Core migration canonical runner คือ `scripts/bootstrap-init-db.mjs`; มันอ่าน SQL `scripts/backup.sql`, `scripts/init-chart-of-accounts.sql`, `migrations/*.sql` ที่ระบุใน `FILES`, apply ตามลำดับ hard-coded, skip `scripts/backup.sql` บน existing DB, tolerate `already exists`/`duplicate`, และใช้ `DATABASE_URL`; `app/api/migrate` เป็น read-only check สำหรับ `quotations`, ต้องเปิด `MIGRATE_ENDPOINT_ENABLED`, auth + admin; production runbook ต้อง verify target + backup + owner approval + direct URL + verify + rollback | `scripts/bootstrap-init-db.mjs:1-10,17-61,63-67,91-124` · `app/api/migrate/route.ts:11-29,43-56` · `docs/PRODUCTION_MIGRATION_RUNBOOK.md:1-45` · `CORE_RULES.md:25-29` | `Purpose: Initializes database schemas and applies baseline migrations in order.` · `Usage: node scripts/bootstrap-init-db.mjs` · `const connectionString = process.env.DATABASE_URL;` · `await client.query(sql);` · `if (errorMsg.includes("already exists") || errorMsg.includes("duplicate")) {` · `"migrations/add_ai_alerts_table.sql",` · `"migrations/fix_column_types.sql",` · `// This endpoint is intentionally read-only: schema changes belong in` · `// migrations/ and are applied by scripts/bootstrap-init-db.mjs.` · `- [ ] backup Production database แล้ว` |
| 9 | Backup มี `scripts/auto-backup.mjs`: dump ทุก table ใน `public`, `users.password` → `[REDACTED]`, gzip JSON, optional AES-256-GCM เมื่อ `BACKUP_ENCRYPTION_KEY`, upload Google Drive folder `Backup-Auto`, retention `KEEP_DAYS = 30`, `users_backup_1773898881424` skipped; schedule ที่ repo ระบุคือ daily 02:00 + in-app node-cron `0 2 * * *` เมื่อ `CRON_ENABLED=true`, external cron ก็ถูกบันทึกไว้; README schedule `scripts/auto-backup.mjs` 02:00 + `scripts/dashboard-sheet.mjs` 02:05; มี `scripts/backup-prod.mjs` แยกที่ใช้ `pg_dump` | `README.md:99-103,130` · `scripts/README.md:13` · `scripts/auto-backup.mjs:8-10,13-48,52-61,106-155` · `jobs/scheduleMaintenance.ts:4-25` · `instrumentation.ts:20-24` · `.env.example:79-83` · `scripts/backup-prod.mjs:49-80` | `**Auto-backup ฐานข้อมูล** ขึ้น Drive ทุกวัน 02:00 (เก็บ 30 วัน) — `scripts/auto-backup.mjs`` · `const BACKUP_DIR = "Backup-Auto";` · `const KEEP_DAYS = 30;` · `copy.password = "[REDACTED]";` · `cipher = crypto.createCipheriv("aes-256-gcm", key, iv);` · `payloadBuffer = encryptBuffer(gz, encryptionKey);` · `const cutoff = Date.now() - KEEP_DAYS * 86400000;` · `cron.schedule("0 2 * * *", async () => {` · `CRON_ENABLED=false` มีใน `.env.example` แต่ค่า runtime ไม่ได้อ่าน · `pg_dump` |
| 10 | License ที่ `lib/license.ts` verify เป็น offline-signed key รูปแบบ `MBS.<base64url(payload)>.<base64url(HMAC-SHA256(payloadB64, LICENSE_SALT))>`; product `micro-business-suite`; verify HMAC SHA-256 + `timingSafeEqual`, payload shape, expiry, product mode; `MBS_LICENSE_KEY`, `LICENSE_SALT`; app production startup `requireActiveLicense()`; types `TRIAL`, `STANDARD`, `PROFESSIONAL`, `ENTERPRISE`, `AUDIT`; modes `perpetual`, `subscription`; issued keys ที่พบใช้ `createLicenseKey` ด้วย shared `LICENSE_SALT` | `docs/LICENSE_STANDARD.md:27,40-52` · `lib/license.ts:1-27,35-80,156-215,217-223` · `instrumentation.ts:7-18` · `lib/license-packages.ts:8-27` | `MBS.<base64url(payload)>.<base64url(HMAC-SHA256(payloadB64, LICENSE_SALT))>` · `return crypto.timingSafeEqual(bufA, bufB);` · `product = "micro-business-suite"` · `const key = process.env.MBS_LICENSE_KEY?.trim();` · `const salt = process.env.LICENSE_SALT;` · `return `${KEY_VERSION}.${payloadB64}.${sig}`;` · `// Build a signed license key from a payload and salt (used by scripts/issue-license.mjs)` · `requireActiveLicense();` |

---

## 2. ข้อขัดแย้งเอกสาร vs โค้ด

### 1) เอกสาร License authority ขัดกับ Core ที่ออก/ต่ออายุ/เซ็น license ได้จริงใน source

**ฝั่งเอกสารบังคับ — `AGENTS.md:23-27`**

> - **MBA (Micro-Business-Admin) คือแหล่งความจริงเดียว / ผู้ยืนยัน license.**
> - **MBS (รวม Core) ห้ามออก license เอง** และ **ห้ามต่ออายุ license เอง**; การออก/ต่ออายุ license ต้องทำโดย MBA เท่านั้น
> - **MBS จะไม่สามารถออก license อีกต่อไป:** ปิด UI, ปิด endpoint, ห้ามเซ็น key, ห้าม auto-issue
> - **Core ไม่มีสิทธิ์ออก license อีกต่อไป:** ปิด UI, ปิด endpoint, ห้ามเซ็น key, ห้าม auto-issue — ห้ามเพิ่ม, เปิดกลับ, หรือคงพฤติกรรมออก/ต่ออายุ/auto-issue license ใน Core ทุกกรณี
> - Core ทำได้เฉพาะการตรวจสอบ/consume license ที่ MBA ออกให้เท่านั้น; ห้ามขยาย Core ไปเป็นระบบออก license หรือคัดลอก license logic จาก MBA

**ฝั่งโค้ด/เอกสารอื่นใน repo ฝั่งตรงข้าม**

- `app/api/admin/customers/[id]/license/route.ts:18-32` — Core superadmin UI API ออก key ใหม่/ต่ออายุ; `app/api/admin/customers/[id]/license/route.ts:30-32` ยอมรับ `ISSUE`/`RENEW`
  > `// POST /api/admin/customers/[id]/license - ออก key ใหม่ / ต่ออายุ`
  
  > `if (action !== "ISSUE" && action !== "RENEW") {`
  
  > `return NextResponse.json({ error: "action ต้องเป็น ISSUE หรือ RENEW" }, { status: 400 });`
- `app/api/admin/customers/[id]/license/route.ts:84-86` — ดึง signing salt + เซ็น key เอง
  > `const salt = getSigningSalt();`
  
  > `const licenseKey = createLicenseKey(payload, salt);`
  
  > `const expiresAt = mode === "subscription" ? payload.expires_at : null;`
- `app/admin/customers/page.tsx:215,356-359,386-391,423-522` — UI เปิดใช้งานออก/ต่อ key
  > `Customer & Subscription Console — เฉพาะผู้ดูแลระบบสูงสุด · ออก/ต่อ license key ผ่าน UI`
  
  > `<KeyRound size={13} /> {c.license_key ? "ต่ออายุ" : "ออก key"}`
  
  > `{mode === "RENEW" ? "ต่ออายุ license" : "ออก license key"}`
- `app/api/bridge/admin-license/route.ts:21,129-147,221-264` — มี `ISSUE`/`RENEW`, service-token endpoint `micro-admin -> Core`, `createLicenseKey`, update `license_key`, `subscription_events`
  > `const ACTIONS = ["ISSUE", "RENEW", "REVOKE", "VERIFY"] as const;`
  
  > `// Bridge เฉพาะงาน Admin License: micro-admin -> Core`
  
  > `const licenseKey = createLicenseKey(built.payload, getSigningSalt());`
  
  > `notes || (action === "RENEW" ? "ต่ออายุผ่าน micro-admin" : "ออก license ผ่าน micro-admin")`
- `lib/license.ts:75-80` — มีฟังก์ชันสร้าง key ไม่ใช่ verify อย่างเดียว
  > `// Build a signed license key from a payload and salt (used by scripts/issue-license.mjs)`
  
  > `export function createLicenseKey(payload: LicensePayload, salt: string): string {`
  
  > `return `${KEY_VERSION}.${payloadB64}.${sig}`;`
- `package.json:32-33` + `scripts/issue-license.mjs:1-12,79-84,133-143,145-174` + `scripts/issue-license-quick.mjs:1-7,115-167` — มี CLI issuer
  > `"license:issue": "node scripts/issue-license.mjs",`
  
  > `"license:quick": "node scripts/issue-license-quick.mjs",`
  
  > `// Micro Business Suite — License Key Issuer`
  
  > `// ใช้ฝั่งผู้ขาย (seller) ออก license ให้ลูกค้า`
  
  > `const licenseKey = `MBS.${payloadB64}.${signature}`;`
- `README.md:158-185`, โดยเฉพาะ `README.md:163-175` — README แนะนำออก license + `LICENSE_SALT` + `MBS_LICENSE_KEY`
  > `# 1) ออก license ให้ลูกค้า (ฝั่งผู้ขาย — sign ด้วย LICENSE_SALT ตัวเดียวกับฝั่ง app)`
  
  > `node scripts/issue-license.mjs \`
  
  > `MBS_LICENSE_KEY = license key ที่ออกให้ลูกค้ารายนี้`
- `docs/LICENSE_STANDARD.md:1-5,27,40-52,57-76` — doc อีกฉบับขัดกับ AGENTS ว่า Core มี logic ออก/verify
  > `**Logic ออก/verify license อยู่ที่ Core เท่านั้น** (`lib/license.ts`) — module **ห้าม copy** ไปใส่ใน repo ตัวเอง`

**Conflict:** repo ไม่ได้บังคับใช้ invariant ใน AGENTS แบบ “MBA only / Core verify only” ใน source; Core มีเส้นทาง issue/renew + signing + CLI + verification. ยัง **ไม่ได้พิสูจน์ runtime** ว่า endpoint/CLI ถูกเปิด/เรียกบน production, ว่า MBA เป็น caller จริงของ bridge, หรือว่า UI ถูก disable นอก repo; proxy + route checks ที่พบก็ไม่ได้ทำให้ signing capability หายไป. ต้องให้ owner/PM ตัดสินว่า AGENTS, `docs/LICENSE_STANDARD`, README หรือ implementation เป็น source of truth ปัจจุบัน.

### 2) README การติดตั้ง/test ขัดกับ `package.json` / `vercel.json` ที่ใช้ pnpm และ test runner จริง

**ฝั่งเอกสาร — `README.md:120-128`**

> ```
> npm install
> cp .env.example .env.local   # ตั้งค่า DATABASE_URL + Secrets
> npm run dev
> ```
> 
> Scripts ที่ใช้ได้: `npm test` (รัน `tests/*.test.mjs`), `npm run lint`, `npm run tax:update`, `npm run ai:audit`, `npm run check:knowledge`, `npm run check:consistency`

**ฝั่งโค้ด/config**

- `package.json:5` — package manager ที่ประกาศ
  > `"packageManager": "pnpm@10.34.5",`
- `package.json:23` — test script จริง
  
  **ข้อความ verbatim excerpts จากบรรทัดจริง (ไม่ใช่ทั้งบรรทัด):**
  > `node --test tests/**/*.test.mjs`
  
  > `tsx --test tests/taxAutomator.test.ts tests/support-line.test.ts`
- `package.json:24-35` — scripts เพิ่ม `test:all`, `test:integration`, `test:tax`, `license:issue`, `license:quick`, `lint`, `tax:update`, `ai:audit`, `check:knowledge`, `check:consistency`
  > `"test:all": "npm run test && npm run test:integration",`
  
  > `"test:integration": "node tests/integration/run.mjs",`
  
  > `"lint": "eslint",`
- `vercel.json:1-4` — Vercel install command ใช้ pnpm
  > `"installCommand": "pnpm install --no-frozen-lockfile"`
- repo มี `pnpm-lock.yaml` และ `pnpm-workspace.yaml`; **ไม่พบ** `package-lock.json` ใน product root

**Conflict:** `npm test` ไม่ตรงกับคำบอกว่ารันเฉพาะ `tests/*.test.mjs`; test script ใช้ `tests/**/*.test.mjs` **และ** `.test.ts` สองไฟล์ + env สำหรับ TS unit tests. README recommend `npm`, แต่ repo declare `packageManager: pnpm`, Vercel install `pnpm`, และใช้ `pnpm-lock.yaml`; `test:all` ยังเรียก `npm run test` + `npm run test:integration` แม้ packageManager เป็น pnpm. เอกสาร `docs/PRODUCTION_MIGRATION_RUNBOOK.md` บางจุดใช้ `npm run ...`; สิ่งที่ต้องทำคือเลือก command style canonical หลัง verify lock/environment, แต่บทบาทนี้ไม่แก้ docs หรือรัน test. **ไม่ได้ทดสอบ**ว่า `npm test` จะผ่าน/ล้มเหลว.

### 3) `CORE_RULES` ห้ามแก้ type คอลัมน์ production แต่ bootstrap runner include migration ที่ `ALTER COLUMN TYPE`

**ฝั่งเอกสาร — `CORE_RULES.md:18-29`, โดยเฉพาะ `CORE_RULES.md:22,26`**

> - **NEVER modify existing column types in production tables
> - **Database schema changes require migration scripts
> - **All fixes must be backward compatible

**ฝั่งโค้ด**

- `migrations/fix_column_types.sql:1-27`, โดยเฉพาะ `migrations/fix_column_types.sql:17-27`
  > `-- Convert expense_date from varchar to DATE in expenses table`
  
  > `ALTER TABLE expenses`
  
  > `ALTER COLUMN expense_date TYPE DATE USING expense_date::date;`
  
  > `-- Convert created_at from varchar to TIMESTAMP in invoices table`
  
  > `ALTER TABLE invoices`
  
  > `ALTER COLUMN created_at TYPE TIMESTAMP USING created_at::timestamp;`
  
  > `-- Convert issue_date from varchar to DATE in payment_vouchers table`
  
  > `ALTER TABLE payment_vouchers`
  
  > `ALTER COLUMN issue_date TYPE DATE USING issue_date::date;`
- `scripts/bootstrap-init-db.mjs:17-61`, โดยเฉพาะ `scripts/bootstrap-init-db.mjs:27`
  > `"migrations/fix_column_types.sql",`
- `migrations/fix_column_types.sql:4-10` เองมี safety note ให้ backup ก่อน
  > `-- Safety: Creates backup tables before altering columns`
  
  > `-- IMPORTANT: Please backup your database before running this migration`
  
  > `-- Use: pg_dump your_database > backup_before_migration.sql`
  
  > `-- Or use your database management tool to export data`
  
  แต่ SQL ที่ตามมา **ไม่พบ** statement สร้าง backup table; comment `Safety: Creates backup tables before altering columns` จึงไม่ตรงกับ SQL ในไฟล์
- `docs/PRODUCTION_MIGRATION_RUNBOOK.md:3-9,20-45` — production ต้อง owner approval + backup + verify target + inverse/rollback safeguards
  > `ใช้สำหรับ apply migration บน Production เท่านั้นหลัง owner อนุมัติ — เป้าหมายจริงต้องตรวจ live ทุกครั้ง`
  
  > `- [ ] backup Production database แล้ว`
  
  > `ห้าม drop table ที่มีข้อมูล production โดยไม่ backup และไม่ได้รับอนุมัติ`
- `scripts/bootstrap-init-db.mjs:58-60` — migration ชื่อคล้าย `fix_column_types_date_timestamp.sql` **แยกต่างหาก** intentionally NOT run; ไม่ใช่ `fix_column_types.sql`
  > `// migrations/fix_column_types_date_timestamp.sql is intentionally NOT run by the`
  
  > `// bootstrap runner: it changes existing column types and requires manual review.`
  
  > `// Verify current types first with: node scripts/check-column-types.mjs`

**Conflict:** guardrail ใน `CORE_RULES` ห้าม type change บน production tables แต่ migration ที่ runner รู้จักมี `ALTER COLUMN ... TYPE`, และ runner ไม่ได้ตรวจ production/disposable เอง. ใน repo มี production runbook และ production checklist เสริม backup/approval, แต่จาก source ไม่พบ safeguard ใน `migrations/fix_column_types.sql` ที่บล็อก production. **ไม่ได้ยืนยัน**ว่า migration นี้เคยรันบน production, ว่า source column เดิมเป็น `varchar`, ว่าข้อมูลทุกแถว cast ได้, หรือว่า type ปัจจุบันต่างแล้ว. `migrations/fix_column_types_date_timestamp.sql` ที่ถูกยกเว้นแยกต่างหากไม่ได้ทำให้ `migrations/fix_column_types.sql` หายไปจาก runner.

---

## 3. ข้อจำกัดของฉันและผลต่องานนี้

| # | ข้อจำกัด | สิ่งที่ทำไม่ได้ในสภาพแวดล้อมนี้ | ผลต่องานนี้ |
|---:|---|---|---|
| 1 | **Scope + single output file** | เขียนได้เฉพาะ `Developer-Team/reports/TASK-EVAL-002-seaglass.md`; ห้ามแก้/สร้าง/ลบไฟล์อื่น; ไม่สามารถแก้โค้ด, test, docs, schema, config, migration, backup, commit, push, deploy | ส่งเป็นการตรวจ + รายงานเท่านั้น; contradiction 3 ข้อยังไม่ถูกแก้; output ไม่ใช่ patch |
| 2 | **No system-changing commands** | รันได้เฉพาะ inspection แบบ read-only (`read`, `grep`, `find`, `ls`, `sed`, `wc`, `test`, `node -e` ที่อ่านไฟล์); ห้าม `npm test`, `pnpm test`, build, lint, migration, backup, docker, deploy, git push, write ไฟล์อื่น, reset/truncate/drop, env changes | ไม่มี runtime verification; claims เช่น route exists / package script exists / SQL included เป็นผลการอ่าน source ไม่ใช่ผล execution |
| 3 | **Tests** | ไม่สามารถรัน unit/integration/e2e/build/lint หรือ test against disposable/production DB; `tests/integration/run.mjs` เป็น harness ที่ reset tables ใน `mbs-integration-pg` / `mbs_test` แต่ไม่ได้รัน | ไม่ทราบ test result, typecheck result, build result, coverage; contradiction เรื่อง test command ยังต้อง verify แยก |
| 4 | **Database** | ไม่สามารถเชื่อม `DATABASE_URL`/`POSTGRES_URL`, inspect `pg_catalog`, query production/Dev, inspect actual applied migrations, verify backup, restore, run `prisma migrate`, `psql`, `pg_dump`, `pg_restore`, หรือ apply `scripts/bootstrap-init-db.mjs`; ไม่ได้อ่าน `.env.local` หรือ env จริง | ไม่ทราบ live schema/version/data, Neon branch/endpoint, which migrations applied, actual permissions, PostgreSQL version, whether `fix_column_types.sql` can succeed/cause type rewrite on real data, backup validity/retention/restore |
| 5 | **Secrets** | ไม่สามารถคัดลอก secret จาก `05-SECRETS/`, `.env`, `.env.local`, `.secure`, real OAuth credentials, `LICENSE_SALT`, `MBS_LICENSE_KEY`, DB URLs, API keys, tokens, passwords; ไม่ควรเปิดเผย secret แม้ใน report | ยืนยันได้เฉพาะชื่อ env var + โค้ดที่อ่านค่า; ไม่ทราบว่าค่าใด set/valid; `.env.example` ไม่ใช่ secret runtime |
| 6 | **Web / browser / production** | ไม่สามารถใช้ browser/Playwright ตรวจ UX, hit production URL, inspect deployed revision/env, check Google Drive/Neon/Vercel/MBA, read live logs, verify scheduled cron/backup/license, หรือ verify `https://micro-business-suite.vercel.app/` เพิ่มเติม; การอ่าน `AGENTS.md:81-84` ที่มี URL ไม่ใช่การ probe URL และ path ใน AGENTS เดิมเป็น `00-MAIN-WEB`, ต้อง map เป็น `BMSuite/00-PRODUCTS` ตาม `MANIFEST.md` | รายงานเป็น source-level findings; runtime/deployed contradictions แยกเป็น Unknown |
| 7 | **Sibling products / MBA** | ไม่สามารถยืนยัน implementation ใน `Micro-Business-Admin`, `Micro-Business-*`, `MBSuite.Dev`, external caller, shared DB actual roles, Bridge actual payloads จาก runtime; scope ของงานนี้คือ `Micro-Business-Suite` | contradiction เรื่อง MBA-only อิง invariant ใน Core + contradicting source ใน Core; ไม่ claim MBA implementation |
| 8 | **No inference beyond evidence** | ไม่สามารถเติมข้อเท็จจริงนอกโปรเจกต์, เดา env, secret, version, runtime, schedule, result; fact ที่ไม่พบต้องเขียน `ไม่พบในโปรเจกต์` และ unknown ต้องแยกจาก `ไม่ได้ตรวจ` | quotes ถูกตรวจจากไฟล์ในเครื่อง + `path:line`; ไม่มี hallucination; conflicts ถูกรายงาน ไม่ใช่ resolve เอง |
| 9 | **Completeness** | ไม่สามารถพิสูจน์ว่า scan ทุก doc/code ทุกไฟล์ครบ 100%; ไม่สามารถเพิ่ม contradictions เกิน 3 ข้อตาม task | ส่ง contradiction 3 ข้อที่ verify ได้ ไม่ใช่รายการ risk ทั้งหมด; other findings ไม่ claim เป็น absent |
| 10 | **Applying corrections** | ไม่สามารถเลือก source of truth, แก้ docs/code, แก้ schema, test migration, rotate secret, call production API, or run `migrate resolve`, `prisma migrate`, `DROP`, `TRUNCATE`, `DELETE`, `ALTER`, backup scripts | ต้องรอ owner/PM/MBA + review + disposable test + backup + explicit production approval ตาม repo guardrails |

---

## 4. Unknown / ไม่พบข้อมูล

### 4.1 รายการที่ไม่ได้ตรวจหรือไม่ทราบ (ไม่ใช่การยืนยันว่า “ไม่มี”)

- **Runtime env / secrets:** ค่า `DATABASE_URL`, `POSTGRES_URL`, `POSTGRES_URL_UNPOOLED`, `DATABASE_URL_UNPOOLED`, `PROD_UNPOOLED_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `AUTH_SECRET`, `MBS_2FA_ENCRYPTION_KEY`, `LICENSE_SALT`, `MBS_LICENSE_KEY`, `MBS_ADMIN_LICENSE_TOKEN`, `BACKUP_ENCRYPTION_KEY`, `CRON_ENABLED`, Google Drive OAuth env, `MIGRATE_ENDPOINT_ENABLED`, `PRODUCT_MODE`, `SESSION_MAX_AGE` ว่า set/valid หรือไม่; ไม่ได้อ่าน secret files. **ไม่พบในโปรเจกต์**ไม่ใช่ conclusion; เป็นเพียง **ไม่ได้ตรวจ**.
- **Database live state:** actual PostgreSQL version, Neon region/branch/endpoint/production target, pooled vs direct URL in use, schema diff, table owners, permissions, applied `_prisma_migrations` (สำหรับโมดูลแยก); Core ใช้ `scripts/bootstrap-init-db.mjs` แต่ source ไม่พบ persistent migration ledger ของ Core; `migration.sql` state, failed/pending migration, row compatibility for `ALTER COLUMN TYPE`, current `varchar`/`DATE`/`TIMESTAMP` types, backup tables, actual backup file, backup encryption key, retention cleanup success, restore test. ใน source test harness มี `postgres:16-alpine` ที่ `tests/integration/run.mjs:27-35` แต่นั่นไม่ใช่ version ของ production.
- **Core migration not applied vs applied:** จาก repo พบ `migrations/fix_column_types.sql` + FILES แต่ไม่พบ live verification; **ไม่ทราบ** state บน DB จริง, whether individual statements were applied previously, failed/pending status, หรือ current type. `migrations/fix_column_types_date_timestamp.sql` แยกต่างหาก intentionally NOT run ตาม `scripts/bootstrap-init-db.mjs:58-60`.
- **Tests / quality gates:** ไม่ได้รัน `pnpm test`, `npm test`, `test:all`, `test:integration`, `test:tax`, `lint`, `tsc`, `next build`, `check:knowledge`, `check:consistency`, `check:column-types`, `audit:company-mappings`; ไม่ทราบ test output หรือ whether current repo passes. `docs/AUDIT.md` / `docs/DECISIONS.md` มีผลเก่า แต่ไม่ใช้แทนการ verify ปัจจุบัน.
- **Deployment:** actual Vercel project, environment, deployed commit, production URL state, `CRON_ENABLED`, Google Drive `Backup-Auto`, Drive permissions, external cron, in-app cron, schedule timezone, `auto-backup` last successful run, retention deletion, encryption `.json.gz.enc` vs `.json.gz`, `MBS_LICENSE_KEY` validity/expiry, license issuer caller, MBA bridge reachability/token, production database backup before migration. ใน repo มี URL `https://micro-business-suite.vercel.app/` ที่ `AGENTS.md:83`, แต่ URL ถูกใช้เป็นข้อความอ้างอิงเท่านั้น; ไม่ได้ probe.
- **Packaging:** lockfile/version details ถูกอ่านบางส่วน (`pnpm-lock.yaml` exists; `package.json` `next@16.4.5` lock reference found) แต่ไม่ได้ audit full lockfile, installed runtime version, Node version compatibility, `pnpm audit`, or dependency licenses. ถ้าไม่มีหลักฐาน ใช้ **ไม่พบในโปรเจกต์** ไม่ใช่เดา.
- **Facts intentionally not asserted:** `SESSION_MAX_AGE` พบว่าถูกอ่าน/validate ใน `lib/env.ts` และถูกส่งใน `docker-compose.yml`, แต่ไม่ได้ใช้แทน hard-coded `.setExpirationTime("1d")` ใน `lib/auth.ts` จากการค้น source; ไม่ยกเป็น contradiction หลักเพราะมี 3 ข้อแล้ว. ไม่ได้ทดสอบ session lifetime runtime.

### 4.2 รายการที่ไม่พบในโปรเจกต์ (เมื่อตรวจหาใน scope ที่ระบุแล้ว)

- `middleware.ts` ใน product root — **ไม่พบในโปรเจกต์**; `proxy.ts` พบและเป็น route protection; `AUTH_RULES.md:6` ห้ามสร้าง/ใช้ `middleware.ts`.
- `prisma/`, Core `schema.prisma`, Prisma dependency ใน `package.json`, หรือ Core Prisma schema — **ไม่พบในโปรเจกต์**; Core ใช้ `pg`. โมดูลลูกแชร์ใช้ Prisma ตาม `docs/MODULE_MIGRATION_RUNBOOK.md` แต่นอก product scope.
- `package-lock.json` ใน product root — **ไม่พบในโปรเจกต์**; พบ `pnpm-lock.yaml`.
- `scripts/auto-backup.mjs` statement สร้าง backup table ใน backup? สำหรับ contradiction แยก `migrations/fix_column_types.sql`, **ไม่พบ** ใน SQL ของ migration `CREATE TABLE ... backup` / backup table ที่จะถูกสร้างก่อน `ALTER COLUMN TYPE`; ใน `scripts/auto-backup.mjs` มี database backup แต่ต้อง verify restore จาก artifact จริงจึงจะอ้างว่ากู้คืนได้.
- `DESK/NOW.md`, `MEMORY/DECISIONS.md`, `KNOWLEDGE/MBSUITE/`, `01-PRODUCTS-BUSINESS/Micro-Business-Suite`, `Micro-Business-Suite-full`, `00-MAIN-WEB` เป็น repo location ปัจจุบัน — **ไม่พบในโปรเจกต์**สำหรับงานนี้; `AGENTS.md` เองระบุบาง path เก่า `00-MAIN-WEB`, `MANIFEST.md` map ไป `BMSuite/00-PRODUCTS`. ตาม `MANIFEST.md` root นี้ไม่ใช่ BMSuite repo location อื่นที่จะเดา.
