# 07 — Micro-Admin: สถานะปัจจุบัน & แผนที่ล็อกแล้ว

> **📛 RENAME 2026-11-21 (อ่านก่อน):**  ชื่อเดิม `Micro-Admin-MBSuite` / `micro-admin` =
> **Micro-Business-Admin** (path ใหม่ `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Admin`,
> package `micro-business-admin`) — **ใช้เองภายใน ไม่ได้ขาย** ตัวนี้มีหน้าที่คุมโครงการที่เหลือ

> ## ✅ STATUS UPDATE 2026-11-21 (อ่านก่อน — แทนที่ข้อมูลด้านล่างที่ขัดกัน)
> **รอบ hardening เสร็จสมบูรณ์แล้ว (ยังไม่ commit / ไม่ push ตามคำสั่งพี่ฆัง)**
> ไฟล์ด้านล่างนี้เป็น **historical record ของก่อนแก้** (root cause R1–R12, baseline เดิม) — เก็บไว้เป็นหลักฐาน แต่ **อย่าเชื่อว่าเป็นสถานะโค้ดตอนนี้**
>
> **แหล่งความจริงล่าสุด:** `docs/SECURITY-HARDENING-2026-11-21.md` ใน repo micro-admin + โค้ดจริง
>
> | เรื่อง | ก่อน (ด้านล่าง) | หลัง hardening (จริงตอนนี้) |
> |---|---|---|
> | `jose` / test / `.env.example` | ขาด | **มีครบ** (`jose@6.2.15`, `tsx` + `pnpm test` 9/9, `.env.example`) |
> | Guard | `middleware.ts` (ผิด) | **`proxy.ts`** export `proxy` — `middleware.ts` ถูกลบ |
> | Login | base64 fake, `id:1` | bcrypt จริง + JWT HS256, rate limit 10/60s, 2FA→403 |
> | Authz | `userId=1`, `roles/permissions` | `requirePermission()` 13 route + `groups/group_permissions` ของ Core |
> | License write | เขียน `companies` + bridge | **ผ่าน Core bridge** `/api/bridge/admin-license` + `MBS_ADMIN_LICENSE_TOKEN` (N1/N7; micro-admin ไม่เขียน `companies`) |
> | DB | TLS ปิด + log params | TLS verify จริง, fail-fast, ไม่ log params |
> | Migration | DDL + seed `admin123` | read-only SELECT/เอกสาร ไม่มี DDL/DML |
>
> **Verify ผ่านแล้ว:** `pnpm run typecheck` ✅ · `pnpm run lint` ✅ (0 error) · `pnpm test` ✅ 13/13 · `pnpm run build` ✅ (เห็น `Proxy (Middleware)`)
> **หน้า Login ย้ายมาที่ `/` แล้ว (พี่ฆังสั่ง 2026-11-21):** `app/page.tsx` = ฟอร์ม, `app/login/page.tsx` = redirect stub ไป `/` (กันลิงก์เก่า), `proxy.ts` redirect คนไม่มี session ไป `/?callbackUrl=...`, `LogoutButton` กลับ `/`, metadata เปลี่ยนจาก "Create Next App" → "Admin Panel · MBSuite"
> **ทดสอบ browser จริง 2026-11-21:** เปิด `/` ✅ (ฟอร์มทำงาน), `/login?callbackUrl=%2Fadmin` → `/?callbackUrl=%2Fadmin` ✅, `/admin` → redirect `/?callbackUrl=%2Fadmin` ✅, `/login-bg.jpg` 200 `image/jpeg` ✅, console สะอาด ✅ (credential ผิด→`Invalid email or password` แบบ uniform กัน enumeration)
> **บั๊กที่เจอและแก้แล้วตอนเปิด browser:** CSP เดิมบล็อก `eval()` ที่ React ใช้ใน dev → แก้โดยใส่ `unsafe-eval` **เฉพาะ dev** (`isProd ? "" : " 'unsafe-eval'"`), production ยัง strict + มี regression test กันกลับมา
> **dev server (historical):** เคยมี process ที่ `http://localhost:3000` (PID 1108865) — หยุดไปแล้วตอนย้าย/เปลี่ยนชื่อ 2026-11-21; ตรวจ `ss -ltnp | grep 3000` ก่อน start ใหม่
> **Login BG:** `app/page.tsx` (หน้า `/`) ใช้ `public/login-bg.jpg` (ภาพที่พี่ฆังแนบ 2026-11-21) + overlay `bg-white/60`; ตรง CSP `img-src 'self'` แล้ว, HTTP 200 ✅
> **✅ Login จริงผ่านแล้ว (20:26):** credential อยู่ใน `.env` บรรทัด 202–203 (`USER_ADMIN`/`PASS_ADMIN` — พี่ฆังสร้างบัญชีเอง, ห้าม commit `.env`, ห้ามพิมพ์ค่ Confedential), login → `/admin` Dashboard/sidebar/Logout ✅, `GET /api/admin/users` คืนข้อมูล Neon จริง ✅, console สะอาด ✅ — **end-to-end ผ่านแล้ว ไม่ใช่แค่ unit test**
> **✅ License bridge ทำแล้ว (หลังอนุมัติ):** Core เพิ่ม `app/api/bridge/admin-license/route.ts` (ISSUE/RENEW/REVOKE/VERIFY + `dry_run`), `proxy.ts` whitelist path, token ใหม่ `MBS_ADMIN_LICENSE_TOKEN` (ห้ามใช้ `MBS_BRIDGE_TOKEN` ซ้ำ); micro-admin 4 route จาก 501 → เรียก bridge + ฟอร์มออก key/renew/revoke จริง + `permissions/me`
> **ทดสอบ dry-run กับ Neon สำเร็จ (ไม่มี DML):** ไม่มี/token ผิด → 401 ✅, ISSUE → key `MBS.*` ✅, VERIFY perpetual → valid ✅, REVOKE → 200 ✅, ตรวจซ้ำ key ยัง null + event 0 ✅
> **✅ E2E เขียนจริงผ่านแล้ว (พี่ฆังอนุมัติ "E2E เต็ม"):** micro-admin API + session จริง → bridge → Neon: ISSUE 200 `dry_run:false` (key 512, event `ISSUE`) → VERIFY `valid:true` → REVOKE 200 (key ถูกล้าง, status `Revoked`, event `REVOKE`) ; ตรวจ schema columns ครบ ; backup `/tmp/opencode/license-e2e-backup-company12.json` ; **company 12 ตอนนี้ `Revoked`/`PROFESSIONAL`** (เดิม `Active`/`TRIAL`) — restore ได้ถ้าอนุมัติ DML เพิ่ม
> **ยังห้าม:** push / deploy / login Vercel / DDL / แตะ 8 repo ธุรกิจ / commit (จนกว่าพี่ฆังสั่ง) — Core ถูกแตะเฉพาะ license bridge ตามที่พี่ฆังอนุมัติ; DML ที่เกิดคือ E2E license ที่อนุมัติแล้วเท่านั้น
> **Open ที่เหลือ:** 2FA ใน micro-admin, `PRODUCT_MODE` บน Vercel (พี่ฆังตรวจเอง), group/module ของ user ทั่วไปยังไม่มีใน Core → 403, ตั้ง `MBS_CORE_URL` + `MBS_ADMIN_LICENSE_TOKEN` ให้ตรงทั้ง 2 ฝั่งใน Dashboard
> **เอกสาร groom แล้ว:** micro-admin `docs/IMPACT-license-write-core-bridge.md` (implemented) + `docs/SECURITY-HARDENING-2026-11-21.md` §3, Core `docs/BRIDGE-ADMIN-LICENSE.md`

## Path & stack (historical — ก่อน hardening)

```
/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Admin
```

| รายการ | ค่า |
|---|---|
| Next | `16.4.6` (stable) |
| Deps | `bcryptjs ^3.0.3`, `pg ^8.23.1`, `zod ^4.6.7`, React 19.3 |
| **ขาด** | `jose`, test framework/script (`test`), `.env.example` |
| Route guard | `middleware.ts` (ผิด — ต้อง `proxy.ts`) |
| Lockfiles | มีทั้ง `package-lock.json` + `pnpm-lock.yaml` |
| ไฟล์ migration | `001_create_admin_tables.sql`, `002_seed_admin_user.sql`, `003_add_license_management.sql`, **`003_add_license_permissions.sql`** (มี 003 สองตัว) |
| เอกสาร | PRD / DESIGN / DESIGN-REVIEW / PLAN / RISK (5 ไฟล์ใน `docs/`) |

## 🚨 Baseline git ที่ต้องรักษาไว้ (ตรวจ 2026-11-21 17:50)

micro-admin **ไม่ได้ clean** — มีงานแก้ค้าง (last commit `53f80f9` 15:58 น. แต่ไฟล์ถูกแก้ 17:33–17:45 น.)

**Tracked (modified):**
```
app/admin/users/page.tsx                  | 27 ++++++---
app/api/admin/shops/route.ts              | 38 +++++++++--
app/api/admin/users/route.ts              | 38 +++++++++--
migrations/001_create_admin_tables.sql    | 46 +++++++++++--
migrations/003_add_license_management.sql |  6 ++--
5 files changed, 129 insertions(+), 26 deletions(-)
```

**Untracked:**
```
app/admin/page.tsx
app/api/auth/            (มี login/route.ts — base64 fake session)
app/login/
middleware.ts            (route guard ผิด — ต้องเปลี่ยนเป็น proxy.ts)
migrations/002_seed_admin_user.sql  (seed admin123)
```

⚠️ **นี่คือโค้ดที่ root cause R1–R10 อ้างถึง** — เป็นงานที่ยัง commit ไม่ได้ของพี่ฆัง/agent อื่น
→ ✅ **พี่ฆังอนุมัติ 2026-11-21: "ทับได้เลย"** — แก้ทับบน working tree นี้ได้เลย ไม่ต้อง commit แยกก่อน
→ แต่ยัง **ห้าม `git checkout`/`reset`/`stash` ทิ้งทั้งหมด** — ให้ targeted edit ทีละจุดตาม root cause (แก้ของเสีย ไม่ล้างของเดิมทั้งกอง)
→ ตาม global AGENTS.md: "Treat unfamiliar changes as potential user work"

## Root cause ที่ตรวจยืนยัน (12 ข้อ)

| # | ปัญหา | หลักฐาน | ระดับ |
|---|---|---|---|
| R1 | Login รับ credential ใดก็ได้ → `id:1`, `role:administrator`, base64 ใส่ cookie | `app/api/auth/login/route.ts:26-64` | วิกฤต |
| R2 | `middleware.ts` ปล่อย `/api/*` หมด + เช็คแค่มี cookie | `middleware.ts:7,15-21` | วิกฤต |
| R3 | handler ใช้ `userId=1`, `\|\| 1`, `isDev` bypass | `app/api/admin/users/route.ts:19-34`, `app/api/admin/licenses/route.ts:19-21` | วิกฤต |
| R4 | `verifyAuth()` รับ `userId` จาก caller ไม่ตรวจ session | `lib/auth.ts:102-115` | วิกฤต |
| R5 | Schema ไม่ตรง Core: query `password_hash/role_id/is_active` + `roles/role_permissions/permissions` | `001...sql:47-105` vs `backup.sql:431-451,220-229` | วิกฤต |
| R6 | `CREATE TABLE IF NOT EXISTS users/companies` silent skip → query column ที่ไม่มี | `001...sql:47,108` | วิกฤต |
| R7 | Bridge เรียก `/bridge/licenses/*` ที่ไม่มีใคร implement + อ่าน `BRIDGE_SERVICE_KEY` (ของจริง `MBS_BRIDGE_TOKEN`) + default `http://` | `lib/bridge-client.ts:8-9,61,93,105,119,131` | สูง |
| R8 | TLS ปิด (`rejectUnauthorized:false`) + log `{text, params}` | `lib/db.ts:6-8,37` | สูง |
| R9 | ละเมิด AUTH contract ทุกข้อ | `AUTH_RULES.md:4-15` | สูง |
| R10 | Seed admin `admin@example.com`/`admin123` ตายตัวใน migration | `002...sql:21-34` | สูง |
| R11 | ไม่มี `.env.example`, ไม่มี test framework/script | `package.json:5-10` | ปานกลาง |
| R12 | อาจ bypass 2FA (`totp_enabled`) | Core `app/api/login/route.ts:69-76`, `DECISIONS.md` | สูง |

## Decisions ที่ล็อกแล้ว (จากพี่ฆัง)

| # | เรื่อง | ค่าสุดท้าย |
|---|---|---|
| D1 | เป้าหมาย | เชื่อม Neon จริง ปลอดภัย ครบ auth+authz+hardening+docs+test |
| D2 | ตัวตน/สิทธิ์ | ใช้ `users`/`groups`/`user_groups`/`group_permissions` ของ Core (ห้ามสร้าง `roles`/`permissions` ซ้ำ) |
| D3 | License write | **revised ใหม่ (หลังอนุมัติ Core):** ผ่าน Core bridge + `MBS_ADMIN_LICENSE_TOKEN` — เดิมระงับ 501, ก่อนหน้านั้นจะเขียนตรง `companies` แต่ขัด N1/N7 |
| D4 | Session | `jose` + `NEXTAUTH_SECRET`/`AUTH_SECRET` + cookie `session-token` + `proxy.ts` |
| D5 | Seed | ยังไม่เคยรันกับ DB จริง → ไม่ rotate แต่ถอด admin ทดสอบออกจาก prod migration |
| D6 | ไฟล์แผน | `/home/neon13/.opencode/plan/micro-admin-security-hardening.md` |
| D7 | 8 repo | ห้ามแตะ; ถ้าจำเป็นแจ้ง + เอกสารผลกระทบ + อนุมัติ |
| D8 | เปลี่ยน `middleware.ts` → `proxy.ts` | **ยืนยันแน่นอน** (พี่ฆัง) |

## Permission mapping (slug → Core `group_permissions`)

| slug | module | action column | หมายเหตุ |
|---|---|---|---|
| `shops.read/create/update/delete` | `shops` | `can_read/create/update/delete` | ถ้า live ใช้ `branches` → map แทน (P0.2) |
| `users.*` | `users` | `can_*` | **ห้ามคืน `password`** |
| `permissions.manage` | `admin` | `can_manage` | หรือ superadmin-hardcode |
| `licenses.read`, `licenses.verify` | `licenses` | `can_read` | verify ส่ง key ไป Core ตรวจ (SELECT เท่านั้นใน micro-admin) |
| `licenses.issue` | `licenses` | `can_create` | → Core `ISSUE` |
| `licenses.renew` | `licenses` | `can_update` | → Core `RENEW` |
| `licenses.revoke` | `licenses` | `can_delete` | → Core `REVOKE` (ต้องระบุเหตุผล) |
| `licenses.issue_audit` | `licenses` | `can_manage` | + `role === 'superadmin'` เท่านั้น; บังคับก่อนส่ง bridge |

Role bypass: `admin`/`superadmin` ได้ทุก slug ตามความหมาย system groups

## 7 Phases ในแผน (รอบที่ 2)

0. **Preflight** — อ่าน Next 16 docs, ตรวจ schema จริง (SELECT เท่านั้น), เช็คชื่อ env, baseline 8 repo (P0.5)
1. **Auth foundation** — `jose`, `lib/session.ts`, login/logout ใหม่, ลบ `middleware.ts` → `proxy.ts`
2. **Permission adapter + 13 handler** — `lib/mbs-permissions.ts`, เขียน `lib/auth.ts` ใหม่, ลบ `userId=1` ทุกจุด
3. **License write ผ่าน Core bridge** (ทำแล้ว) — 4 route เรียก `/api/bridge/admin-license`, ฟอร์ม/renew/revoke ทำงาน, docs อธิบายตาม N1/N7
4. **Infra hardening** — `db.ts` TLS/fail-fast, security headers, CSRF/origin, `.env.example`
5. **เขียนทับ migration** (gated) — ถอด users/companies/roles/permissions, ลบ seed `admin123`, ไม่สร้าง `admin_license_events`
6. **Docs & DoD** — README/RISK/DESIGN/PLAN ตรงโค้ด, ตรวจ 8 repo ตรง baseline
7. **Verification** — tsc/lint/build, test เชิงลบ, curl matrix, `git diff`, report (ไม่ push)

## Gate & Open items

- **Gate G1**: ห้ามรัน DDL/DML กับ Neon จริง (SQL เตรียมให้พี่ฆังตรวจก่อน)
- **OPEN_ITEM-1**: 2FA — ห้าม silent bypass
- **OPEN_ITEM-2**: schema จริงของ `companies` อาจไม่ตรงโค้ด (`customer_name`, `trial_end`, `price_amount`)
- **OPEN_ITEM-3**: `shops` vs `branches`
- **OPEN_ITEM-4**: license key format — **ปิดแล้ว**: ใช้ `createLicenseKey()` ของ Core (ไม่ copy มาใน micro-admin)
- **OPEN_ITEM-5**: อ่าน Core `proxy.ts` เป็น pattern ได้ — แก้แล้วเฉพาะบรรทัด whitelist `/api/bridge/admin-license` ตามที่อนุมัติ
- **OPEN_ITEM-6**: `PRODUCT_MODE` — MISSING ต้องพี่ฆังตรวจ Vercel เอง
- **OPEN_ITEM-7**: Core docs อ้าง PRD 4 จุด — ห้ามเปลี่ยนความหมายโดยไม่ประสาน (แก้แค่ status note หัวกระดาษใน micro-admin)
- **OPEN_ITEM-8**: uncommitted work ใน Core — **ปิดแล้ว**: พี่ฆังอนุมัติให้แตะเพื่อ license bridge (targeted edit ไม่ reset); 8 repo ธุรกิจยังอ่านอย่างเดียว
- **OPEN_ITEM-9**: ตั้ง `MBS_CORE_URL` + `MBS_ADMIN_LICENSE_TOKEN` ให้ตรงกันใน Dashboard ทั้ง 2 ฝั่ง (พี่ฆังทำเอง — AI ห้าม login Vercel)

## env key names ที่พบใน micro-admin (ดูแค่ชื่อ — ห้ามเปิดค่า)

Critical: `NEXTAUTH_SECRET`, `AUTH_SECRET`? (ไม่มีในรายการ — ต้องใช้ `NEXTAUTH_SECRET`), `SESSION_SECRET`, `LICENSE_SALT`, `SESSION_MAX_AGE`, `DATABASE_URL`, `POSTGRES_URL`, `MBS_BRIDGE_TOKEN`, `MBS_LICENSE_KEY`, `PRODUCT_MODE`, `NEXTAUTH_URL`, `SEED_ADMIN_*`, `PG*`, `NEON_DATA_API`, `VERCEL_OIDC_TOKEN`

**เพิ่มสำหรับ license bridge (อ่านจริงโดย micro-admin):** `MBS_CORE_URL`, `MBS_ADMIN_LICENSE_TOKEN` (ต้องตรงกับ Core; ไม่มี default → fail closed)

⚠️ โค้ดเดิมอ่าน `BRIDGE_SERVICE_KEY` → **ถูกลบแล้ว**; **ห้ามใช้ `MBS_BRIDGE_TOKEN`** ใน micro-admin (เป็นของ Core ↔ 6 module) — ใช้ `MBS_ADMIN_LICENSE_TOKEN` แทนเท่านั้น
