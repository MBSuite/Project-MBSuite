# DISCOVERY-MCP-P0-Admin (Step 0.1) — Micro-Business-Admin

- วันที่ตรวจ: 2026-12-14
- ผู้ตรวจ: ฌอน (Opencode, read-only discovery)
- ขอบเขต: **อ่านอย่างเดียว** ใน `00-PRODUCTS/Micro-Business-Admin` ตาม Step 0.1 ของ `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-14-แผน-MBS-MCP-Server-รวมฉบับ.md`
- ไม่ได้ทำ: ไม่แก้โค้ด, ไม่ติดตั้ง deps, ไม่รัน migration, ไม่แตะ DB/prod, ไม่ push/deploy, ไม่แตะ Pharmacy

## 1) ยืนยันแอปเป้าหมาย (D1)

- แอปเป้าหมาย: `Micro-Business-Admin` (`00-PRODUCTS/Micro-Business-Admin`)
- ตัวตนแอป (จาก `README.md`, `AGENTS.md`): ศูนย์ควบคุมภายใน MBSuite (shops/users/signin/license), ใช้เอง ไม่ได้ขาย; package name `micro-business-admin`
- Stack ตามโค้ดจริง: Next.js App Router + TypeScript + Tailwind 4 (`package.json`, `app/`, `proxy.ts`, `next.config.ts`)

## 2) หลักฐานไฟล์ที่อ่าน (Step 0.1)

อ่านจริง:
- `00-PRODUCTS/Micro-Business-Admin/package.json`
- `00-PRODUCTS/Micro-Business-Admin/proxy.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/api-auth.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/session.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/jwt.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/mbs-permissions.ts`
- `00-PRODUCTS/Micro-Business-Admin/app/api/auth/login/route.ts`
- `00-PRODUCTS/Micro-Business-Admin/app/api/auth/logout/route.ts`
- `00-PRODUCTS/Micro-Business-Admin/app/api/admin/shops/route.ts` (ตัวอย่าง route ที่ใช้ guard)
- `00-PRODUCTS/Micro-Business-Admin/README.md`
- `00-PRODUCTS/Micro-Business-Admin/AGENTS.md`
- สำรวจ route inventory: `find 00-PRODUCTS/Micro-Business-Admin/app/api -maxdepth 4 -type f -name route.ts`

## 3) package.json — สรุปข้อเท็จจริง

ไฟล์: `00-PRODUCTS/Micro-Business-Admin/package.json`

- name/version: `micro-business-admin@0.1.0` (private)
- scripts:
  - `dev`: `next dev`
  - `build`: `next build`
  - `start`: `next start`
  - `lint`: `eslint`
  - `typecheck`: `tsc --noEmit`
  - `check:env`: `tsx scripts/check-env.mts`
  - `test`: `tsx --test tests/*.test.mts`
- dependencies ที่เกี่ยวข้องกับแผน MCP/auth:
  - `next`: `16.4.6`
  - `react`/`react-dom`: `19.3.0`
  - `zod`: `^4.6.7` (**มีแล้ว**, ตรงข้อกำหนด Zod 4)
  - `jose`: `6.2.15` (JWT HS256)
  - `bcryptjs`: `^3.0.3`
  - `pg`: `^8.23.1`
- dependencies MCP ที่แผนระบุ:
  - `mcp-handler` = **ไม่พบ**
  - `@modelcontextprotocol/server` = **ไม่พบ**
- lockfiles ที่พบใน repo แอป: `pnpm-lock.yaml`, `package-lock.json`, `pnpm-workspace.yaml` (README แนะนำ `pnpm`; ต้องล็อก package manager ให้ชัดก่อน Step 0.2)

## 4) proxy.ts — สรุปพฤติกรรมจริง

ไฟล์: `00-PRODUCTS/Micro-Business-Admin/proxy.ts`

- ใช้ `proxy.ts` (Next 16) เป็น guard รอบนอก; คอมเมนต์ในไฟล์ระบุชัดว่า route handler ยังต้องเรียก `requirePermission()` อีกชั้นเสมอ
- ตรวจ JWT ด้วย `verifySessionToken()` จาก cookie `session-token`
- Public paths (`isPublicPath`):
  - `/`, `/login`
  - `/api/auth/*`, `/api/login`, `/api/logout`, `/api/health`
  - `/api/license/verify` (**ยกเว้นพิเศษ** เพราะ route นี้ใช้ token verify ของตัวเอง; ร้าน/โมดูลเรียกโดยไม่มี session MBA)
  - static assets (`/_next/*`, favicon/robots/sitemap, ไฟล์นามสกุล static)
- พฤติกรรมหน้า `/` เมื่อมี session admin/superadmin: redirect ไป `/admin`
- Non-public path:
  - มี in-memory rate limit 120 req/60s ต่อ IP (`x-forwarded-for`/`x-real-ip`/`unknown`) → เกินได้ 429
  - ไม่มี session: API ตอบ `401 Unauthorized`; หน้าเว็บ redirect ไป `/` พร้อม `callbackUrl`
  - มี session แต่เข้า admin path โดยไม่ใช่ `admin|superadmin`: ได้ `403 Forbidden`
- Admin path matcher (`isAdminPath`): เฉพาะ `/admin`, `/admin/*`, `/api/admin/*` (ไม่ได้รวม `/api/mcp/*`)
- matcher config: `/((?!_next/static|_next/image|favicon.ico).*)`
- ใส่ security headers ทุก response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store`)

**ข้อสังเกตสำคัญสำหรับ MCP (ข้อเท็จจริงจากโค้ด):**
- `/api/mcp/*` ยังไม่ถูก whitelist เป็น public path ใน `proxy.ts` ตอนนี้
- ถ้าเพิ่ม `/api/mcp/route.ts` โดยไม่ปรับ proxy: request ที่ไม่มี cookie session MBA จะถูก proxy ตัดที่ชั้นนอก (401) ก่อนถึง handler
- แม้ผ่าน proxy ด้วย session แล้ว `isAdminPath()` ไม่ครอบ `/api/mcp/*` ดังนั้น role guard ของ proxy จะไม่บังคับแบบเดียวกับ `/api/admin/*` (แต่ handler ยังต้องบังคับเองอยู่ดี)

## 5) Auth guard — สรุปพฤติกรรมจริง

### 5.1 JWT/session (`lib/jwt.ts`, `lib/session.ts`)

- Cookie ชื่อ `session-token` (`SESSION_COOKIE`)
- JWT algorithm: **HS256** (`jose`), issuer pattern ผ่าน `SignJWT`/`jwtVerify`
- Secret: ใช้ `NEXTAUTH_SECRET` หรือ `AUTH_SECRET` (ไม่มี fallback; ถ้าไม่มีจะ throw)
- Production guard: secret ต้องยาว >= 32 ตัวอักษร
- อายุ session: 1 วัน (`SESSION_MAX_AGE = 86400`, `setExpirationTime('1d')`)
- claims ที่ใช้: `sub(id)`, `email`, `name?`, `role`, `iat`, `exp`
- Session cookie flags: `httpOnly`, `secure` ใน production, `sameSite: 'lax'`, `path=/`
- `getSessionClaims()` อ่าน cookie แล้ว verify token; invalid/missing = `null`

### 5.2 Permission guard (`lib/api-auth.ts`)

`requirePermission(request, slug, options?)` เป็นทางเข้า guard หลักของ `/api/admin/*`:
1. อ่าน session claims จาก cookie JWT (`getSessionClaims`)
2. ไม่มี claims -> `401 Unauthorized`
3. สำหรับ method ที่ไม่ใช่ `GET/HEAD/OPTIONS` ตรวจ CSRF origin: `Origin` header ต้องมีและ host ตรงกับ `request.nextUrl.host` ไม่งั้น `403 Invalid origin (CSRF)`
4. โหลด user ล่าสุดจาก DB (`loadAuthUser`) ด้วย `id+email` จาก claims
5. ไม่พบ user / status ไม่ active -> `401`
6. ถ้า user เปิด `totp_enabled` -> `403` พร้อม code `TOTP_REQUIRES_CORE_LOGIN` (ห้าม bypass 2FA แบบเงียบ)
7. ถ้า `superadminOnly` และไม่ใช่ superadmin -> `403`
8. ตรวจสิทธิ์ด้วย `hasPermission(user, slug)` -> ไม่มีสิทธิ์ได้ `403` + `User lacks <slug> permission`
9. คืน `{ ok: true, user }`

### 5.3 Permission model (`lib/mbs-permissions.ts`)

- แหล่งสิทธิ์จริง: ตาราง Core `users/groups/user_groups/group_permissions` (ไม่สร้าง role/permission ซ้ำ)
- โหลด user สดทุก request (`loadAuthUser`) และ normalize role/status เป็น lowercase; user ต้อง `status=active`
- `superadmin/admin` bypass สิทธิ์ทั่วไป; แต่ `superadminOnly` ยังบังคับเฉพาะ superadmin
- user ทั่วไปต้องมี `can_<action>` ใน module ที่ map ของ slug นั้น (query DB ต่อ slug)
- Catalog สิทธิ์ที่มีในโค้ด: shops/users/permissions/licenses (รวม `licenses.issue_audit` แบบ superadminOnly)

### 5.4 Login/logout จริง (`app/api/auth/login/route.ts`, `logout/route.ts`)

- Login ใช้ Zod schema (`email`, `password`) + bcrypt compare กับ user ใน DB Core
- มี in-memory rate limit 10 attempts/60s ต่อ IP (route-level) + ข้อความ error เดียวกันเพื่อลด user enumeration
- บล็อกบัญชีที่ `totp_enabled` ให้ไป login ผ่าน Core (`TOTP_REQUIRES_CORE_LOGIN`)
- Login สำเร็จ: ออก JWT แล้ว set cookie `session-token`
- Logout: clear cookie `session-token`

## 6) Route inventory (ปัจจุบัน)

จาก `app/api` (ไม่พบ MCP route):
- `app/api/auth/login/route.ts`
- `app/api/auth/logout/route.ts`
- `app/api/health/route.ts`
- `app/api/license/verify/route.ts`
- `app/api/admin/shops/route.ts`
- `app/api/admin/shops/[id]/route.ts`
- `app/api/admin/users/route.ts`
- `app/api/admin/users/[id]/route.ts`
- `app/api/admin/permissions/route.ts`
- `app/api/admin/permissions/[id]/route.ts`
- `app/api/admin/permissions/me/route.ts`
- `app/api/admin/licenses/route.ts`
- `app/api/admin/licenses/[id]/route.ts`
- `app/api/admin/licenses/[id]/verify/route.ts`
- `app/api/admin/licenses/[id]/renew/route.ts`
- `app/api/admin/licenses/[id]/revoke/route.ts`
- `app/api/admin/merchant-lines/route.ts`

สังเกต: ยังไม่มี `app/api/mcp/*` และไม่มี `actions/mcp-actions.ts` / `lib/mcp-core/*`

## 7) MCP readiness / gaps (เฉพาะข้อเท็จจริง)

- มี `zod@^4.6.7` อยู่แล้ว (พร้อมสำหรับ schema MCP tools)
- ไม่มี `mcp-handler` และไม่มี `@modelcontextprotocol/server` ใน `package.json`
- ไม่มี MCP endpoint/handler/schema/util/action สำหรับ MCP ใน Admin
- Auth ปัจจุบันผูกกับ browser cookie session (`session-token`) + CSRF Origin check สำหรับ mutation
- Proxy ปัจจุบันไม่ whitelist `/api/mcp/*` และไม่ถือเป็น admin path
- License authority ฝั่ง Admin เป็นจุดยืนยันโดยมนุษย์/flow เดิม; destructive/license actions ต้องคุมสิทธิ์และ confirmation ตามแผน

## 8) Pharmacy worktree check (ขอบเขตปลอดภัย)

- คำสั่งตรวจ (read-only): `git -C 00-PRODUCTS/Micro-Business-Pharmacy status --short`
- ผลตอนตรวจ: **ไม่มี output** (ไม่พบไฟล์ dirty ในคำสั่งนี้ ณ เวลาตรวจ)
- การกระทำในรอบนี้: ไม่ได้แตะไฟล์ใดใน `00-PRODUCTS/Micro-Business-Pharmacy`

> หมายเหตุ: แผน Kiro ระบุว่า Pharmacy เคยมี uncommitted changes หลายไฟล์เป็นข้อจำกัดที่ต้องระวัง; รอบนี้ยึดผลตรวจจริง ณ เวลา discovery และยังคงไม่แตะ Pharmacy

## 9) สรุปสำหรับ Step 0.2+ (ไม่ใช่การลงมือโค้ด)

- ถ้าจะเริ่ม POC ใน Admin (ตาม D1 ในแผนรวม): ต้องออกแบบการเข้าถึง `/api/mcp` ให้ชัด (session เดิม/วิธี auth อื่น) เพราะ proxy+CSRF ปัจจุบันจะบล็อก MCP client ทั่วไป
- Step 0.2 ต้องตัดสิน package manager/lockfile ที่จะใช้ให้ชัดก่อนเพิ่ม deps (`mcp-handler`, `@modelcontextprotocol/server`)
- Step 0.3 ควรเริ่มจาก `roll_dice` (no side effects) และคง SSoT/Zod pattern ตามแผน
- ก่อนทำ mutation tools ใน Phase 1 ต้อง map guard ต่อ `requirePermission()`/role + confirmation สำหรับ destructive actions โดยเฉพาะ license

## 10) สถานะ Step 0.1

- Step 0.1 Discovery (read-only): **เสร็จ (ระดับเอกสาร/ข้อเท็จจริง)**
- Output นี้: `Developer-Team/reports/DISCOVERY-MCP-P0-Admin.md`
