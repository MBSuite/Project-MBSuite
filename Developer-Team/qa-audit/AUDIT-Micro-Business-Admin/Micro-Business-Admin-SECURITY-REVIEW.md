# MBSuite Security Review — Micro-Business-Admin (MBA)

> วันที่ตรวจ: 2026-12-21 ·ผู้ตรวจ: SubQ Savant (read-only review) ·อ้างอิงกฎ: `MBSuite/AGENTS.md`, `Micro-Business-Suite/SECURITY.md`, `AUTH_RULES.md`, `docs/RBAC_STANDARD.md`
> ขอบเขตโค้ดที่เชื่อมโยง: `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` (โฟลเดอร์ audit นี้อยู่ในขอบเขตงานเดียวกัน)
> **อัปเดตเอกสารล่าสุด 2026-12-30 (รอบ 2):** ตรวจซ้ำแบบอ่านโค้ด (`401b2e6`) + `/api/health` และ API probe แบบไม่มี credential บน deployed (ไม่ใช่รีวิว offensive ใหม่ ไม่ใช่ UAT) — ปรับข้อที่เปลี่ยนจาก `889cf08` ไว้ในแต่ละ finding/ตาราง route โดยคงผลรีวิวเดิม 2026-12-21 ไว้เป็นประวัติ
>
> **สถานะอัปเดตล่าสุด 2026-12-30 (โค้ด HEAD `401b2e6`, working tree สะอาด):**
> - ของเดิมที่ยังเป็นจริง: token compare (`sha256`+`timingSafeEqual`) ✅ · login rate limit ในตาราง `login_rate_limits` บน Postgres ✅ · CSP บน deployed ไม่มี `unsafe-eval` (ตรวจ header จริง + `next.config.ts`) แต่ยังมี `script-src 'unsafe-inline'` ❌ · `proxy.ts` rate limit ยังเป็น in-memory `Map` 120 req/นาที/IP ❌ · `/api/admin/permissions/me` ยังใช้ slug `licenses.read` ❌ · revoke license เขียน `subscription_events` นอก transaction แบบ best-effort ❌ · `users.totp_secret` เก็บผ่าน MBA enroll เป็น plaintext ❌
> - เปลี่ยนจากสถานะ 2026-12-23:
>   - **JWT revoke ทำบางส่วนแล้ว (commit `d1a879b`) ไม่ใช่ "ยังไม่ทำ" ล้วน ๆ:** logout bump `users.password_changed_at` และ `loadAuthUser` ปฏิเสธ token เก่ากว่าเวลานี้บน `/api/admin/*` + `/api/mcp` แต่ `proxy.ts` ยังไม่เช็ก และ `PUT /api/admin/users/[id]` เปลี่ยนรหัสผ่านโดยไม่ bump (รายละเอียดด้านล่าง)
>   - **มี API routes เพิ่ม 2 ไฟล์เป็น 20 `route.ts` ไฟล์:** `POST /api/admin/security/step-up` และ `POST /api/admin/security/enroll` (อยู่บน deployed — probe ไม่มี session ได้ 401) พร้อม step-up guard บน issue/renew/revoke เมื่อบัญชี `totp_enabled=true` (ปัจจุบันเปิด 0/60 บัญชี จึงยังไม่มีผลจริง)
>   - **🔴 Drift ใหม่บน deployed — `/api/license/verify` ใช้ไม่ได้ (HTTP 401 เสมอ):** `/api/health` รายงาน `verifyTokenConfigured:false` (ไม่ได้ตั้ง `MBS_LICENSE_VERIFY_TOKEN` บน Vercel) · probe `POST /api/license/verify` ได้ 401 `{"valid":false,"error":"Unauthorized"}` แม้แต่ก่อนอ่าน body · `shopRoDbConfigured:true` แต่ค่านี้เป็นแค่ presence/parse ของ `SHOP_RO_DATABASE_URL` (`lib/env.ts:214-228`) ไม่ได้ยืนยัน connectivity/สิทธิ์ read-only และ local `.env` ใช้ user `neondb_owner` (ดูรายละเอียดในแต่ละแถวของตาราง route)
> - **(ประวัติ ณ 2026-12-23 — snapshot เก่า อย่าอ่านเป็นสถานะปัจจุบัน)** โค้ด HEAD `889cf08` (ปิด 2 ข้อใน `b0812b8`): เคยสรุปว่า JWT revoke ยังไม่ทำ — สถานะนั้นถูกแทนที่บางส่วนด้วย `d1a879b` ตามข้างต้นแล้ว
>
> เอกสารนี้รวมผลตรวจจริง 2026-12-21 + อัปเดตโค้ด 2026-12-23 + ตรวจซ้ำโค้ด/env presence 2026-12-30 (รอบ 2) — ข้อที่ปิดแล้วจะมีหัวข้อกำกับชัดเจน ไม่ลบหลักฐานเดิมทิ้ง

## Scope
- App/module: Micro-Business-Admin (`00-PRODUCTS/Micro-Business-Admin`)
- Review type: **source review (read-only) + static checks** — ไม่ได้ทดสอบ live/offensive (รอบ 2026-12-30 มี API probe แบบไม่มี session/token เพื่อยืนยันพฤติกรรม auth gate เท่านั้น)
- Branch/diff: `main` @ `889cf08` ณ snapshot รีวิวหลัก (วันตรวจเดิม `0c56fa2`) → ปัจจุบัน @ `401b2e6` (working tree สะอาด ณ 2026-12-30 — รอบ 2026-12-30 ไม่ได้แก้โค้ดแอปเลย)
- สิ่งที่ตรวจ: `proxy.ts`, `app/api/**` (**20** `route.ts` ไฟล์ ณ `401b2e6`; ตอนรีวิว 2026-12-21 เป็น 18 ไฟล์ ก่อนเพิ่ม `security/enroll` และ `security/step-up`), `lib/**` (auth/jwt/session/db/permissions/superadmin/license/totp/MCP), `next.config.ts`, `app/globals.css` (เฉพาะ security-relevant)
- Exclusions: Core และ 6 โมดูลร้าน, production configuration/secrets (อ่านเฉพาะชื่อ key), dev dependencies, live endpoint

## Summary
ไม่พบประเด็น **Critical/High** ในขอบเขตที่ตรวจ · พบ **Low 3 · Informational 4** (ณ วันตรวจ 2026-12-21) · **อัปเดต 2026-12-23:** ปิดแล้ว 2 ข้อ (rate limit ของ login → Postgres · token compare ของ `/api/license/verify` — *ระดับการเทียบ token ในโค้ด*) · **อัปเดต 2026-12-30 (รอบ 2, ตรวจจากโค้ด `401b2e6` + SELECT + probe ไม่ใช่ offensive review ใหม่):** นับ finding แบบรายข้อย่อยที่ยังมีส่วนเปิดได้ คือ JWT revoke ยังเปิดบางส่วน (เดิม Low), proxy in-memory rate limit ยังเปิด (ส่วน login ปิดแล้ว), CSP `unsafe-inline` ยังเปิด (Low) และ Informational ที่ยังเปิด 3 ข้อเดิม (CSRF เทียบ host, revoke event นอก transaction, `permissions/me` slug `licenses.read`) **บวกประเด็นปฏิบัติการที่พบในรอบนี้:** `MBS_LICENSE_VERIFY_TOKEN` ไม่ได้ตั้งบน Vercel ทำให้ `/api/license/verify` deployed ตอบ 401 เสมอ (แม้โค้ดเทียบ token จะแก้ถูกแล้ว), `totp_secret` ของ MBA เก็บ plaintext และ `verifyTotp` ไม่มี `decryptSecret` ขัดกับ Core (ข้อมูล cross-app ยังเป็น 0 แถว), step-up rate limit fail-open และไม่เขียน audit DB · มาตรการป้องกันหลักที่ยังคงอยู่: ทุก `/api/admin/*` ตรวจสิทธิ์สองชั้น (proxy + handler ผ่าน `requirePermission` — ยืนยัน `grep -rL requirePermission app/api/admin` ไม่พบไฟล์ขาด ณ `401b2e6`), MCP ใช้ `withMcpAuth` ซึ่งเรียก `requirePermission` ต่อ slug ทุกตัว, SQL parameterized, session cookie ปลอดภัย (`HttpOnly`, `SameSite=Lax`, `Secure` ใน prod) · *(ค่า `npm audit` และ `git ls-files` ในย่อหน้าเดิมเป็นผลของรอบ 2026-12-21 ไม่ได้รันซ้ำในรอบ 2026-12-30)*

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

### [Low] Session JWT เพิกถอนไม่ได้ครบวงจร และ proxy เชื่อ role จาก token ในการเปิดหน้า — **ทำบางส่วนแล้ว (`d1a879b`) ยังเปิดส่วนที่เหลือ**
- Location: `lib/jwt.ts` (`SESSION_MAX_AGE` 1 วัน), `lib/session.ts`, `proxy.ts` (`isPrivileged(claims)`), `app/api/auth/logout/route.ts:11`, `lib/mbs-permissions.ts:95-100`, `app/api/admin/users/[id]/route.ts:88`
- Evidence (2026-12-30 รอบ 2 @ `401b2e6`): `POST /api/auth/logout` ไม่ได้แค่ล้าง cookie แล้ว — มัน `UPDATE users SET password_changed_at = NOW()` ก่อนล้าง cookie (ถ้า UPDATE ล้มเหลวคืน 500 `Logout failed` และไม่ล้าง cookie) · `loadAuthUser()` อ่าน `password_changed_at` จาก DB และปฏิเสธ JWT ที่ `iat` (วินาที) น้อยกว่า `floor(password_changed_at/1000)` → token เก่าถูกปฏิเสธบน API ที่เรียก `requirePermission` (`/api/admin/*` และ `/api/mcp`) แล้ว
- ส่วนที่ยังเปิด (ยังไม่ครอบคลุม): (1) `proxy.ts` เช็กแค่ JWT signature + `claims.role` → token เก่ายังเปิดหน้า `/admin` ได้จน `exp` (1 วัน) แต่ข้อมูล API จะไม่ขึ้น (2) `PUT /api/admin/users/[id]` (`:88`) เปลี่ยน `password` โดย `add('password', await hashPassword(...))` **ไม่ได้ bump `password_changed_at`** จึงไม่เพิกถอน session เดิมตอนแอดมินเปลี่ยนรหัสผ่านให้ (และไม่มี flow self-service change password ใน MBA) (3) ไม่มีคอลัมน์ `token_version` บน `users` ของ MBA (SELECT Neon ยืนยัน) — กลไกนี้ใช้ `password_changed_at` และ logout ของ user คนหนึ่งยกเลิก session บนทุกอุปกรณ์ของ user คนนั้นพร้อมกัน (4) การเปรียบเทียบระดับวินาทีทำให้ token ที่ออกใน **วินาทีเดียวกัน** ก่อน/หลัง logout ยังผ่าน guard ได้ (`iat === changedAtSec`)
- Evidence (เดิม 2026-12-21 — ล้าสมัยในส่วน logout): เคยระบุว่า "logout ล้างแค่ cookie · token เดิมใช้ได้จนหมดอายุ" — ตั้งแต่ `d1a879b` เป็นต้นมาไม่จริงสำหรับ API ที่เรียก `loadAuthUser` แล้ว แต่ยังจริงสำหรับ page guard ของ `proxy.ts` และการเปลี่ยนรหัสผ่านผ่าน `PUT users/[id]`
- Preconditions and impact: ต้องได้ token ไป → ใช้เรียก API ได้ไม่เกิน logout ล่าสุด (แต่เปิด HTML หน้า `/admin` ได้ถึง 1 วัน); กรณีเปลี่ยนรหัสผ่านผ่าน admin edit user ยังใช้ได้จนถึง 1 วันถ้าไม่มี logout คั่น
- Existing controls checked: HS256, secret บังคับ, ดึงผู้ใช้ล่าสุด + เช็ก `password_changed_at` ใน API, step-up guard บน license mutations
- Recommended remediation: ตัดสินใจ scope รายการนี้ (ดู `OWNER-QUEUE-PARKED.md` ข้อ 2 ซึ่งยัง PARKED) — ในโค้ดยังคงขาดการเช็ก `password_changed_at` ใน `proxy.ts` หรือใช้ shared session store / denylist, bump `password_changed_at` (หรือ token version) เมื่อเปลี่ยนรหัสผ่าน, ลดอายุ token
- Safe regression test: ออก token → logout → ยิง `/api/admin/users` ด้วย token เดิม → ต้องได้ 401 (ผ่านตามโค้ดปัจจุบัน) · เปลี่ยนรหัสผ่านผ่าน `PUT /api/admin/users/[id]` → ยิง API ด้วย token เดิม → **ปัจจุบันยังผ่าน (คาดหวัง 401)**

### [Low] CSP อนุญาต `script-src 'unsafe-inline'` (และ `'unsafe-eval'` เฉพาะ dev) — Confirmed (config)
- Location: `next.config.ts` (`securityHeaders` > Content-Security-Policy)
- Evidence: `script-src 'self' 'unsafe-inline'` ทุก environment
- Preconditions and impact: ลดการป้องกัน XSS ของ CSP (แม้ไม่มี `dangerouslySetInnerHTML` ในโค้ดและ React escape ให้)
- Existing controls checked: `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, X-Frame-Options DENY, nosniff
- Recommended remediation: nonce-based CSP กับ inline bootstrap ของ Next.js
- Safe regression test: เปิดหน้าแล้ว console ต้องไม่มี CSP violation

### [Informational] Token ของ `/api/license/verify` เทียบด้วย `!==` — **ปิดฝั่งโค้ดแล้ว 2026-12-23 (`b0812b8`) แต่ endpoint deployed ใช้ไม่ได้เพราะขาด env token (พบ 2026-12-30)**
- Location: `app/api/license/verify/route.ts` (token check ก่อนอ่าน body), `proxy.ts` (`isPublicPath` มี `pathname === '/api/license/verify'`)
- Evidence (เดิม 2026-12-21): `if (!expected || !token || token !== expected)`
- **สถานะโค้ด:** ใช้ `createHash('sha256')` ทั้งสองฝั่งแล้วเทียบด้วย `timingSafeEqual` (ยืนยันซ้ำในโค้ด `401b2e6`)
- **สถานะ runtime บน deployed (ตรวจซ้ำ 2026-12-30 — อัปเดต):** `GET /api/health` คืน 200 `status:"ok"` แต่มี **`verifyTokenConfigured:false`** (Vercel ไม่ได้ตั้ง `MBS_LICENSE_VERIFY_TOKEN`; ใน local `.env` ของ MBA มี key นี้) และ **API probe (ไม่ใช่คลิก UI)** `POST /api/license/verify` ด้วย body `{}` ไม่มี header ได้ **HTTP 401 `{"valid":false,"error":"Unauthorized"}`** — เป็น JSON ของ route เอง (ยืนยันว่าผ่าน `proxy.ts` มาถึง route แล้ว ไม่ใช่ proxy ดัก เพราะ `proxy.ts` คืนรูปแบบ `{status:'error',data:null,message}`) → ผลคือ endpoint verify ออนไลน์บน deployed **ตอบ 401 เสมอสำหรับทุก caller** จนกว่าเจ้าของจะตั้ง `MBS_LICENSE_VERIFY_TOKEN` บน Vercel (ดู Gap Report §2 ข้อ 9 / แผน 1.4)
- ยังคงเหลือ: ไม่มี rate limit เฉพาะใน route นี้ (นอกเหนือจาก proxy) — มีเฉพาะที่ proxy (120/นาที/IP) ซึ่งยัง in-memory (ดูข้อ rate limit ด้านบน)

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

> **อัปเดต 2026-12-30 (`401b2e6`):** ตารางนี้มี **20 `route.ts` ไฟล์** ครบทุกไฟล์ใน `app/api/**` (18 ไฟล์เดิมจากตารางเดิม + `security/step-up` และ `security/enroll` 2 แถวใหม่ด้านล่าง) · ลำดับภายใน `requirePermission` (`lib/api-auth.ts:65-90`) ที่แท้จริงคือ: `getSessionClaims` (JWT) → **CSRF Origin check** (เฉพาะ non-GET/HEAD/OPTIONS) → `loadAuthUser` (โหลด user + เช็ก `status='active'` + `password_changed_at`) → `superadminOnly` (ถ้าตั้ง) → `hasPermission(slug)` — **ไม่มีการตรวจ 2FA ใน `requirePermission` แล้ว** (แม้ comment บรรทัด 58 ในโค้ดจะยังเขียนว่ามีก็ตาม) · 2FA แยกอยู่ใน `requireStepUpIfEnrolled` (`lib/api-auth.ts:97-111`) ที่ถูกเรียกเฉพาะ 3 handler ด้าน license ด้านล่าง

| Route | Method | Authorization ที่ตรวจพบ (ตรวจซ้ำ `401b2e6` วัน 2026-12-30) |
|---|---|---|
| `/api/auth/login` | POST | public · rate limit `login_rate_limits` 10 ครั้ง/นาที/IP · generic 401 · bcrypt + DUMMY_HASH · `status='active'` · **อนุญาตบัญชี `totp_enabled=true` login ได้แล้ว** (ไม่มีขั้น TOTP ตอน login ของ MBA — ดู `login/route.ts:89` ซึ่งขัดข้อความ UI `app/page.tsx:116`) |
| `/api/auth/logout` | POST | ตรวจ session claims · **`UPDATE users SET password_changed_at = NOW()` ก่อนล้าง cookie** (`logout/route.ts:11`) · ถ้า UPDATE ล้มเหลวคืน 500 `Logout failed` ไม่ล้าง cookie · ไม่มี GET mutation |
| `/api/health` | GET | public (อยู่ใน `isPublicPath` ของ `proxy.ts`) · ตอบ 200 `status:"ok"` แม้ `verifyTokenConfigured:false` · `dbConfigured`/`shopRoDbConfigured` เป็นแค่ presence/parse env ไม่ได้ query DB (`lib/env.ts:214-228`) |
| `/api/license/verify` | POST | public ผ่าน proxy (`isPublicPath`) แล้วตรวจ shared token header `x-license-verify-token` เทียบ `MBS_LICENSE_VERIFY_TOKEN` ด้วย sha256+`timingSafeEqual` ก่อนอ่าน body · proxy rate limit in-memory · ไม่เขียน DB · **บน deployed ปัจจุบันตอบ 401 เสมอเพราะ `MBS_LICENSE_VERIFY_TOKEN` ไม่ได้ตั้ง (probe 2026-12-30)** |
| `/api/mcp` | POST | `withMcpAuth` เรียก `requirePermission(request, slug, { allowMissingOrigin: true })` ต่อ slug ของ tool (batch ต้องผ่านทุกตัว — ดังนั้นผ่าน `loadAuthUser`/`password_changed_at` และ CSRF check ด้วย) · `allowMissingOrigin:true` หมายถึงยอมรับ request ที่ไม่มี `Origin` header (สำหรับ MCP client) แต่ถ้าส่ง `Origin` มาไม่ตรง host ยังได้ 403 (`withMcpAuth.ts:45-52`, `api-auth.ts:70-74`) · comment ใน `withMcpAuth.ts:12-13` ที่กล่าวถึง `TOTP_REQUIRES_CORE_LOGIN` ล้าสมัย |
| `/api/admin/licenses` | GET/POST | `licenses.read` (GET, L62) / `licenses.issue` + **`requireStepUpIfEnrolled`** (POST, L127–129) |
| `/api/admin/licenses/[id]` | GET | `licenses.read` |
| `/api/admin/licenses/[id]/renew` | PUT | `licenses.renew` + **`requireStepUpIfEnrolled`** (L10–12) + `confirmed_by_human` + audit note (confirmed_by/at/via) · เขียน `subscription_events` ใน `withTransaction` |
| `/api/admin/licenses/[id]/revoke` | DELETE | `licenses.revoke` + **`requireStepUpIfEnrolled`** (L10–12) + `confirmed_by_human` + audit note · `UPDATE companies` ก่อนแล้วค่อย `insertEvent` นอก transaction แบบ best-effort |
| `/api/admin/licenses/[id]/verify` | GET | `licenses.verify` (เป็นการ verify ภายในแอดมิน — ไม่มี `requireStepUpIfEnrolled` ซึ่งอยู่ในขอบเขตอ่านอย่างเดียว) |
| `/api/admin/merchant-lines` | GET | `licenses.read` · อ่านข้อมูลผ่าน **`queryShopRo`** (`SHOP_RO_DATABASE_URL`) หลายจุดใน handler (`merchant-lines/route.ts:61,107,111,127,134`) |
| `/api/admin/permissions` | GET/POST | `permissions.read` (GET) / `permissions.manage` (POST) → **POST ตอบ 501 `RBAC_WRITE_PAUSED`** (`'Permission management is owned by Core and is disabled here'`, L37) |
| `/api/admin/permissions/[id]` | **GET/PUT/DELETE** (ไม่มี POST) | `permissions.read` (GET, L10) / `permissions.manage` สำหรับ PUT (L32) และ DELETE (L44) → **ทั้ง PUT และ DELETE ตอบ 501 `RBAC_WRITE_PAUSED`** (L35, L47) — แก้จากตารางเดิมที่เขียน `GET/POST/PUT` |
| `/api/admin/permissions/me` | GET | `licenses.read` (`route.ts:13` — ยังไม่เปลี่ยนเป็น `permissions.read`) |
| `/api/admin/shops` | GET/POST | `shops.read` / `shops.create` · GET อ่านด้วย **`queryShopRo`** (`SHOP_RO_DATABASE_URL`) ส่วน POST ใช้ pool หลัก `query` |
| `/api/admin/shops/[id]` | GET/PUT/DELETE | `shops.read` / `shops.update` / `shops.delete` · GET อ่านด้วย **`queryShopRo`** ส่วน PUT/DELETE ใช้ pool หลัก `query` |
| `/api/admin/users` | GET/POST | `users.read` / `users.create` (+ superadmin guard ตอนให้ role สูง) · response ใช้ `toUser` ไม่คืน password/`totp_secret` |
| `/api/admin/users/[id]` | GET/PUT/DELETE | `users.read` / `users.update` / `users.delete` (soft delete) + superadmin/last-superadmin guard · **PUT เปลี่ยน password hash (`:88`) โดยไม่อัปเดต `password_changed_at`** (session เดิมจึงยังใช้ API ได้ต่อ — ดู finding JWT ด้านบน) |
| `/api/admin/security/step-up` | **POST** (เพิ่มจากตารางเดิม) | `licenses.read` (`step-up/route.ts:37`) + CSRF Origin check ของ `requirePermission` · body `code` zod 6–10 ตัวอักษร (แต่ `verifyTotp` รับเฉพาะ 6 หลักตัวเลข) · rate limit ตาราง `login_rate_limits` key `stepup:<userId>` 5 ครั้ง/10 นาที (**fail-open** `catch{return false}`) → 429 · ยังไม่มี secret → 400 `TOTP_NOT_ENROLLED` · ผิด → 401 `STEPUP_INVALID` · replay เช็ก `stepup_step`/`stepup_exp` ใน JWT → 409/`STEPUP_REPLAY` (ตรวจโค้ดยืนยัน claim ชื่อนี้) · สำเร็จ mint JWT ใหม่ `stepupExp=now+300s` (`stepup_exp` ใน JWT) คืน cookie session อายุ 1 วัน · **ไม่เขียน audit ลง DB** · probe deployed ไม่มี session ได้ HTTP 401 (อยู่บน deployed) |
| `/api/admin/security/enroll` | **POST** (เพิ่มจากตารางเดิม) | `licenses.issue` (`enroll/route.ts:19`) + CSRF Origin check · `action:'begin'` → ถ้าเปิดอยู่แล้ว 409 `TOTP_ALREADY_ENABLED`, มิฉะนั้นเขียน `users.totp_secret` เป็น **base32 plaintext** (`totp_verified_at=NULL`) และ**คืน `{secret, otpauth_uri}` ใน response** ครั้งเดียว (ข้อยกเว้นการคืน secret โดยตั้งใจ — ดู Gap Report §1) · `action:'confirm'` → ตรวจ `verifyTotp` (401 `STEPUP_INVALID` ถ้าผิด) แล้วตั้ง `totp_enabled=TRUE, totp_verified_at=NOW()` · error payload ผิด → 400 `'Invalid enroll payload'`, exception → 500 `'Enroll failed'` · ไม่เขียน audit ลง DB และ **ไม่มี UI `.tsx` ใดใน MBA เรียก endpoint นี้** · probe deployed ไม่มี session ได้ HTTP 401 (อยู่บน deployed) |

## Checks performed
- **(รอบเดิม 2026-12-21/23)** ไล่ทุก route ใน `app/api/**` และยืนยัน `requirePermission()` ใน handler (ไม่มีไฟล์ที่ขาด auth) — **ตรวจซ้ำ 2026-12-30 ที่ `401b2e6`:** `grep -rL requirePermission app/api/admin --include='route.ts'` ไม่คืนไฟล์ใด (ครบทุกไฟล์ใน `/api/admin/*` รวม `security/enroll` และ `security/step-up` ใหม่) · route ที่ไม่ใช่ `/api/admin/*` มี guard ของตัวเองตามตาราง (`/api/auth/*`, `/api/health`, `/api/license/verify`, `/api/mcp` ผ่าน `withMcpAuth`→`requirePermission`)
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
