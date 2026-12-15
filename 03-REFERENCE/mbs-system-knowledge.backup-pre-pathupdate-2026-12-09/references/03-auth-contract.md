# 03 — Auth Contract (บังคับทุก repo)

## FORBIDDEN (ห้ามใช้เด็ดขาด — `AUTH_RULES.md:4-8`)

1. `next-auth` ทุก version (v4/v5/beta)
2. `./middleware.ts` — **ห้ามสร้าง/ใช้** (Next 16 ใช้ `proxy.ts`)
3. `next-auth/react` (`useSession`, `signIn`, `signOut`)
4. `useSession()` hook ใน component ใด ๆ

## MANDATORY (`AUTH_RULES.md:10-15`)

| รายการ | ค่าที่ต้องใช้ |
|---|---|
| Route guard | `proxy.ts` (export `proxy`, ไม่ใช่ `middleware`) |
| JWT | `jose` (`SignJWT`, `jwtVerify`) — **ไม่ใช่** `jsonwebtoken` |
| Password | `bcryptjs` (`hash`/`compare`) |
| Cookie | `session-token` — `httpOnly`, `sameSite: "lax"`, `secure` in prod, `path=/`, `maxAge: 86400` |
| Secret | `NEXTAUTH_SECRET \|\| AUTH_SECRET` — **fail-fast** ถ้าไม่มี, ห้าม hardcode fallback |
| Algorithm | HS256, payload `{ id, email, name, role }`, `setIssuedAt()`, `setExpirationTime("1d")` |
| Module cookie | 6 module ใช้ `session` + `SESSION_SECRET` (≥32, fail-fast in prod) — **ไม่ใช่** `session-token` |

## Protected files (ห้ามแก้โดยไม่ได้รับอนุมัติ — `AUTH_RULES.md:17-23`)

- `lib/auth.ts`
- `proxy.ts`
- `app/api/login/route.ts`
- `app/api/logout/route.ts`
- `components/Providers.tsx`

> micro-admin ต้อง **อ่านเพื่อเอา pattern** เท่านั้น ห้ามแก้ Core

## Public paths (`AUTH_RULES.md:25-32`)

- `/`, `/login`, `/register`, `/api/login`, `/api/logout`, `/api/auth/*`
- ⚠️ "public" = proxy ไม่บังคับ session ก่อนส่งต่อ **เท่านั้น** — route handler ที่ต้องใช้ตัวตนต้องตรวจ session/service credential เอง

## Auth flow (`AUTH_RULES.md:34-41`)

```
1. Login page → POST /api/login
2. bcrypt.compare(password, user.password)  + ตรวจ status !== "Inactive"
3. SignJWT (jose, HS256, 1 วัน)  ← NEXTAUTH_SECRET/AUTH_SECRET
4. Set-Cookie session-token
5. proxy.ts ตรวจ JWT ทุก route ที่ไม่ public
6. หน้า → redirect /login?callbackUrl=... ; API → 401 JSON
7. POST /api/logout → ลบ cookie
```

## Core proxy.ts pattern (reference จริง — อ่าน `proxy.ts:87-183`)

- **Rate limits** (in-memory, single-instance):
  - `/api/register` POST → 5 / 15 นาที
  - `/api/login` → 10 / 60 วินาที
  - `/api/*` ทั่วไป → 120 / 60 วินาที
  - TCP/IP: `x-forwarded-for` → `x-real-ip` → `"unknown"`
  - ตอบ 429 + `Retry-After`
- **Role guard**: `/admin` + `/api/admin` ต้อง `admin|superadmin`; `/admin/customers` + `/api/admin/customers` ต้อง `superadmin` เท่านั้น
- **API ไม่มี session** → `{ error: "Unauthorized" }` status 401 (ไม่ redirect)
- **Page ไม่มี session** → redirect `/login?callbackUrl=<pathname+search>`
- **Bridge pass-through**: `/api/bridge/sync`, `/api/bridge/link/claim|revoke|status` ให้ route handler ตรวจ service token เอง; `/api/support/line/webhook` ใช้ HMAC `x-line-signature`
- **matcher excludes**: `_next/static`, `_next/image`, `favicon.ico`, `sitemap.xml`, `robots.txt`, และ file รูป/ฟอนต์/เอกสาร

## Core auth() เพิ่มเติม (สิ่งที่ micro-admin ต้องเลียนแบบ)

- `UserSession = { id, email, name?, role?, issuedAt? }`
- `getUserCompanyId(userId)` → ตรวจ `users.company_id` และว่ามี `companies.id` จริง (ไม่งั้น `CompanyMappingError`)
- **revocation**: เปรียบเทียบ JWT `iat` กับ `users.password_changed_at` (second granularity — กัน lockout กรณี login วินาทีเดียวกับ reset) → ถ้า token ออกก่อนเปลี่ยนรหัส → 401 (`DECISIONS.md` 2026-11-21)
- ตรวจ `users.status !== "Inactive"`; normalize email `LOWER(email) = LOWER($1)`

## 2FA (`DECISIONS.md` Gate 2 + 2026-11-21 migration)

- `users.totp_*` columns + `user_recovery_codes` (เพิ่มโดย migration `add_password_reset_single_use.sql` และGate 2)
- Login เมื่อเปิด 2FA → ตอบ `requires2FA: true` + `pendingToken` (**ยังไม่_set session cookie**)
- Verify-login ด้วย TOTP หรือ recovery code → ค่อยออก cookie
- `pendingToken` TTL 5 นาที (replay ได้ภายใน TTL แต่ต้องมี TOTP/code อยู่ดี — documented design note)
- rate limit 20/min/IP
- recovery code ถูก consume แบบ atomic `UPDATE ... RETURNING`

⚠️ **micro-admin OPEN_ITEM-1**: ห้าม silent bypass 2FA — ถ้า `totp_enabled` อยู่ให้ตอบข้อความให้ใช้ Core login (หรือ implement flow จริงเป็นงานต่อ)

## Password reset (`AUTH_RULES.md:72-79`)

1. `/api/auth/forgot-password` { email } → generic message เสมอ (ไม่บอกว่าอีเมลมีหรือไม่)
2. สร้าง signed JWT reset token หมดอายุ 1 ชม. → ส่งผ่าน Gmail SMTP (`GMAIL_FROM`/`GMAIL_APP_PASSWORD`)
3. ลิงก์ → `/login?reset=<token>` → POST `/api/auth/reset-password`
4. verify JWT + hash ใหม่ด้วย bcrypt + อัปเดต `password_changed_at`

## NO SSO (`AUTH_RULES.md:43-48`)

- Core และ 6 module + micro-admin ต่างมี login/register และ session ของตัวเอง
- ใช้ DB เดียวกัน แต่ **ไม่ส่ง token ข้ามโดเมน**
- `core_user_id` คolumn ที่เหลืออยู่เป็น historical — **ไม่มี flow ใช้งาน**
- ห้ามเพิ่ม SSO/token exchange/JWKS/cross-app callback โดยไม่มีคำสั่งพี่ฆัง

## Client component pattern

```tsx
// ✅ ถูกต้อง — รับ role จาก Server Component
export default function Page({ userRole }: { userRole?: string }) { ... }

// ❌ ห้าม
const { data: session } = useSession(); // BANNED
```

Logout:
```tsx
await fetch('/api/logout', { method: 'POST' });
window.location.href = '/login';
```

## บทเรียนสำหรับ micro-admin

| ถูก | ผิด (ของเดิม) |
|---|---|
| `proxy.ts` + `jose.verify` | `middleware.ts` เช็คแค่ "มี cookie" |
| `session-token` เซ็นด้วย secret | base64 payload ที่แก้ได้ |
| `requireUser(req)` จาก session จริง | `userId = 1` / `\|\| 1` / `isDev` bypass |
| `getJWTSecret()` fail-fast | hardcoded secret |
| ตรวจ 2FA / `password_changed_at` | login รับ credential ใดก็ได้ |
