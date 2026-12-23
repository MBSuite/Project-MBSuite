# MBSuite Security Review — Micro-Business-Admin (MBA)

> วันที่ตรวจ: 2026-12-21 ·ผู้ตรวจ: SubQ Savant (read-only review) ·อ้างอิงกฎ: `MBSuite/AGENTS.md`, `Micro-Business-Suite/SECURITY.md`, `AUTH_RULES.md`, `docs/RBAC_STANDARD.md`
>
> **สถานะ ณ 2026-12-23 (โค้ด HEAD `889cf08`, ปิด 2 ข้อใน `b0812b8`):** ✅ token compare (`sha256`+`timingSafeEqual`) · ✅ login rate limit เป็นตัวนับใน Postgres (ตาราง `login_rate_limits` apply บน production Neon `neondb` แล้ว 2026-12-23) · ✅ ชื่อบริษัทซ้ำ · ❌ ยังเปิด: JWT revoke · CSP `unsafe-inline` · rate limit ของ `proxy.ts` (in-memory) · slug `/api/admin/permissions/me` · audit event ของ revoke นอก transaction
>
> เอกสารนี้รวมผลตรวจจริง 2026-12-21 กับสถานะล่าสุดที่ยืนยันจากโค้ด 2026-12-23 — ข้อที่ปิดแล้วจะมีหัวข้อกำกับ "ปิดแล้ว" ไม่ลบหลักฐานเดิมทิ้ง

## Scope
- App/module: Micro-Business-Admin (`00-PRODUCTS/Micro-Business-Admin`)
- Review type: **source review (read-only) + static checks** — ไม่ได้ทดสอบ live/offensive
- Branch/diff: `main` @ `889cf08` (ณ วันตรวจเดิมคือ `0c56fa2`) · working tree มีการลบ `docs/AUDIT-CONTEXT.md` ค้างอยู่ (` D` — เอกสารย้ายมาอยู่ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/`, ไม่กระทบโค้ดแอป)
- สิ่งที่ตรวจ: `proxy.ts`, `app/api/**` (18 routes), `lib/**` (auth/jwt/session/db/permissions/superadmin/license/MCP), `next.config.ts`, `app/globals.css` (เฉพาะ security-relevant)
- Exclusions: Core และ 6 โมดูลร้าน, production configuration/secrets (อ่านเฉพาะชื่อ key), dev dependencies, live endpoint

## Summary
ไม่พบประเด็น **Critical/High** ในขอบเขตที่ตรวจ · พบ **Low 3 · Informational 4** (ณ วันตรวจ 2026-12-21) · **อัปเดต 2026-12-23: ปิดแล้ว 2 ข้อ** (rate limit ของ login → Postgres · token compare ของ `/api/license/verify`) **เหลือเปิด Low 2 · Informational 3** · มาตรการป้องกันหลักทำได้ครบ: ทุก `/api/admin/*` ตรวจสิทธิ์สองชั้น (proxy + handler), MCP ตรวจสิทธิ์ต่อ tool, SQL parameterized, session cookie ปลอดภัย, ไม่พบ secret ใน Git และ `npm audit --omit=dev` = 0

หมายเหตุ: MBA เป็น **global admin console** (ไม่ได้ขายให้ลูกค้า) การเข้าถึงข้อมูลข้ามบริษัทจึงเป็นเจตนาของแอป และถูกคุมด้วย RBAC slug ไม่ใช่ company scoping — ไม่ถือเป็น tenant-isolation finding แต่ควรยืนยันกับ `docs/RBAC_STANDARD.md` ทุกครั้งที่เปลี่ยนสิทธิ์

## Findings

### [Low] Rate limit อยู่ในหน่วยความจำของ process เดียว — login: **ปิดแล้ว** / proxy: ยังเปิด
- Location: `app/api/auth/login/route.ts`, `proxy.ts` (`hits` Map)
- **Status 2026-12-23: ส่วน login ปิดแล้ว (`b0812b8`)** — `rateLimited()` ใช้ `INSERT INTO login_rate_limits ... ON CONFLICT` บน Postgres (10 ครั้ง/นาที/IP) · ตาราง `login_rate_limits` apply บน production Neon `neondb` แล้ว (ยืนยันด้วย SELECT read-only 2026-12-23: ตารางมีและมีข้อมูล 1 แถว) · **`proxy.ts` ยังเป็น in-memory `Map`** (120 req/นาที/IP) จึงยังเปิดเฉพาะส่วนนี้
- Evidence (เดิม 2026-12-21): ตัวนับเก็บใน Map ต่อ process · login จำกัดตาม IP 10 ครั้ง/นาที · ไม่มีตัวนับต่อบัญชีหรือ lockout
- Preconditions and impact: ผู้โจมตีกระจาย IP หรือรันหลาย instance อาจหลบได้ → credential stuffing (ผ่อนด้วย bcrypt cost 10)
- Existing controls checked: bcrypt, generic error, dummy hash, proxy rate limit
- Recommended remediation (ที่เหลือ): counter ต่อบัญชี/IP, พิจารณา lockout ชั่วคราว, ย้าย proxy rate limit ไป shared store
- Safe regression test: local disposable instance ยิงเกิน limit จาก IP เดียว → 429

### [Low] Session JWT เพิกถอนไม่ได้ และ proxy เชื่อ role จาก token ในการเปิดหน้า — Potential
- Location: `lib/jwt.ts:9` (`SESSION_MAX_AGE` 1 วัน), `lib/session.ts`, `proxy.ts` (`isPrivileged(claims)`)
- Evidence: logout ล้างแค่ cookie · token เดิมใช้ได้จนหมดอายุ · หน้า `/admin` เปิดได้จาก role ใน token แต่ API ตรวจ `loadAuthUser()` จาก DB ทุกครั้ง
- Preconditions and impact: ต้องได้ token ไป (เครื่องที่ถูกยึด) → ใช้ได้สูงสุด 1 วัน; บัญชีที่ถูกลด role ยังเปิดหน้า admin ได้แต่ดึงข้อมูลไม่ได้
- Existing controls checked: HS256, secret บังคับ, ดึงผู้ใช้ล่าสุดใน API, 2FA guard
- Recommended remediation: token version/jti denylist, ลดอายุ, ตรวจ role จาก DB ใน proxy
- Safe regression test: ออก token → logout → ยิง request เดิม → ต้องได้ 401

### [Low] CSP อนุญาต `script-src 'unsafe-inline'` (และ `'unsafe-eval'` เฉพาะ dev) — Confirmed (config)
- Location: `next.config.ts` (`securityHeaders` > Content-Security-Policy)
- Evidence: `script-src 'self' 'unsafe-inline'` ทุก environment
- Preconditions and impact: ลดการป้องกัน XSS ของ CSP (แม้ไม่มี `dangerouslySetInnerHTML` ในโค้ดและ React escape ให้)
- Existing controls checked: `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, X-Frame-Options DENY, nosniff
- Recommended remediation: nonce-based CSP กับ inline bootstrap ของ Next.js
- Safe regression test: เปิดหน้าแล้ว console ต้องไม่มี CSP violation

### [Informational] Token ของ `/api/license/verify` เทียบด้วย `!==` — **ปิดแล้ว 2026-12-23 (`b0812b8`)**
- Location: `app/api/license/verify/route.ts:17-22`
- Evidence (เดิม 2026-12-21): `if (!expected || !token || token !== expected)`
- **สถานะล่าสุด:** ใช้ `createHash('sha256')` ทั้งสองฝั่งแล้วเทียบด้วย `timingSafeEqual` (อ่านโค้ด `889cf08` ยืนยัน)
- ยังคงเหลือ: ไม่มี rate limit ใน route เอง — มีเฉพาะที่ proxy (120/นาที/IP) ซึ่งยัง in-memory (ดูข้อ rate limit ด้านบน)

### [Informational] CSRF Origin check เทียบเฉพาะ host
- Location: `lib/api-auth.ts` (`originIsValid`)
- Evidence: `new URL(origin).host === request.nextUrl.host` (ไม่เทียบ scheme)
- Existing controls checked: SameSite=Lax, cookie Secure ใน production
- Recommended remediation: เทียบกับ `request.nextUrl.origin` เต็ม

### [Informational] Revoke license: UPDATE companies สำเร็จก่อน แล้วค่อย INSERT audit event นอก transaction
- Location: `lib/license-service.ts:272-295`
- Evidence: ถ้า INSERT event ล้มเหลวจะ `console.error` แล้วคืน `{ success: true }` → audit trail อาจไม่ครบ
- Recommended remediation: รวมไว้ใน transaction เดียว หรือตั้ง flag/retry สำหรับ audit ที่ขาด

### [Informational] `/api/admin/permissions/me` ใช้ permission slug `licenses.read`
- Location: `app/api/admin/permissions/me/route.ts:13`
- Evidence: endpoint สิทธิ์แต่ตรวจ `licenses.read` (admin/superadmin bypass อยู่แล้ว จึงไม่มีผลตอนนี้)
- Recommended remediation: ใช้ `permissions.read` ให้ตรงเจตนา

## Route-by-route authorization (API)

| Route | Method | Authorization ที่ตรวจพบ |
|---|---|---|
| `/api/auth/login` | POST | public · rate limit ต่อ IP · generic error · bcrypt |
| `/api/auth/logout` | POST | public · ล้าง cookie · ไม่มี GET mutation |
| `/api/health` | GET | public · เปิดเผยเฉพาะ boolean ของ config |
| `/api/license/verify` | POST | shared token header · proxy rate limit · ไม่เขียนข้อมูล |
| `/api/mcp` | POST | session + `withMcpAuth` ต่อ tool (batch ต้องผ่านทุกตัว) · `allowMissingOrigin` เฉพาะ non-browser |
| `/api/admin/licenses` | GET/POST | `licenses.read` / `licenses.issue` |
| `/api/admin/licenses/[id]` | GET | `licenses.read` |
| `/api/admin/licenses/[id]/renew` | PUT | `licenses.renew` + audit note (confirmed_by/at/via) |
| `/api/admin/licenses/[id]/revoke` | DELETE | `licenses.revoke` + audit note |
| `/api/admin/licenses/[id]/verify` | GET | `licenses.verify` |
| `/api/admin/merchant-lines` | GET | `licenses.read` |
| `/api/admin/permissions` | GET/POST | `permissions.read` / `permissions.manage` (POST ตอบ 501 โดยเจตนา) |
| `/api/admin/permissions/[id]` | GET/POST/PUT | `permissions.read` / `permissions.manage` |
| `/api/admin/permissions/me` | GET | `licenses.read` (ดู MBA-21-07) |
| `/api/admin/shops` | GET/POST | `shops.read` / `shops.create` |
| `/api/admin/shops/[id]` | GET/PUT/DELETE | `shops.read` / `shops.update` / `shops.delete` |
| `/api/admin/users` | GET/POST | `users.read` / `users.create` (+ superadmin guard ตอนให้ role สูง) |
| `/api/admin/users/[id]` | GET/PUT/DELETE | `users.read` / `users.update` / `users.delete` (soft delete) + superadmin/last-superadmin guard |

## Checks performed
- ไล่ทุก route ใน `app/api/**` และยืนยัน `requirePermission()` ใน handler (ไม่มีไฟล์ที่ขาด auth)
- ไล่ `[id]` routes: object access ถูกคุมด้วย RBAC slug + guard ของ superadmin/last-superadmin (ไม่มี IDOR ข้ามผู้ใช้ในความหมาย tenant เพราะเป็น global admin โดยเจตนา)
- เทียบ REST guard กับ MCP mutation tools: ใช้ helper เดียวกัน (`validateCreateUserRole`, `validateUpdateUserGuards`, `removesLastActiveSuperadmin`)
- ตรวจ SQL interpolation: placeholder `$n` · column whitelist · table allowlist (`MODULE_SHOP_TABLES`)
- ค้นหา `dangerouslySetInnerHTML` / `innerHTML` / `eval` / `new Function` / `child_process` → ไม่พบ
- `npm audit --omit=dev` → 0 vulnerabilities
- `git ls-files` ตรวจ secret → มีแค่ `.env.example`
- ตรวจ cookie attributes, JWT secret handling, CSRF Origin, 2FA guard, security headers, DB TLS
- `tsc --noEmit` และ `eslint` ผ่าน (จากรอบงานก่อนหน้า)

## Not verified / Limitations
- สถานะ deployed จริง (ไม่มี Vercel access) และ production configuration/secrets (ไม่ได้อ่านค่า)
- Live testing, fuzzing, brute force, cross-tenant tests — ไม่มี scope/อนุมัติ
- Mobile viewport, automated a11y scan, CWV
- Dev dependencies และ third-party advisories นอกเหนือจาก `npm audit` ปัจจุบัน
- ไม่ได้ตรวจ Core/6 โมดูล หรือบริการภายนอก
