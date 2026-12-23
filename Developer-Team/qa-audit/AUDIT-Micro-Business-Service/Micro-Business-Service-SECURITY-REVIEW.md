# Web Security Review — Micro-Business-Service

> ตรวจ 2026-12-21 · แบบ static source review + live header check · เป้าหมาย: `00-PRODUCTS/Micro-Business-Service` (deployed: https://micro-business-service.vercel.app)
> ไม่อ่านค่าความลับ, ไม่ทดสอบเจาะระบบบน production, ไม่แก้ไขข้อมูล

## Scope

- Target / code area: `app/api/**` (29 route handlers), `proxy.ts`, `lib/auth/*`, `lib/tenant-policy.ts`, `lib/rate-limit.ts`, `lib/login-rate-limit.ts`, `lib/bridge-*`, `lib/core-link.ts`, `next.config.ts`, `prisma/schema.prisma`
- Review type: source review + live check เฉพาะ HTTP response headers/health (ไม่มีการยิง payload)
- Exclusions: MBS Core / Admin / โมดูลอื่น, การทดสอบเจาะระบบ (pentest), ค่า secret ใน `.env*`, live authenticated exploitation, dependency license review
- ทดสอบระบบที่รันอยู่เฉพาะ header/health ที่ไม่ทำลายข้อมูล และเป็นระบบของผู้ใช้เอง

## Summary

ภาพรวมแข็งแรงกว่ามาตรฐาน module ทั่วไป: ทุก API ธุรกิจใช้ `requireRole()` และผูก tenant จาก session, query มี `companyId` ทุกจุด, มี parameterized SQL เท่านั้น, อัปโหลดไฟล์ตรวจ magic bytes + เก็บ private blob + เสิร์ฟเฉพาะรูปที่เป็นของร้าน, และ headers ด้านความปลอดภัยถูกส่งจริงบน deployed

ไม่พบช่องโหว่ระดับ Critical/High ที่ยืนยันได้ พบประเด็น Medium 3 ข้อและ Low/Informational หลายข้อที่ควรแก้ (ส่วนใหญ่เป็นเรื่อง defense-in-depth, rate limit และ session revocation)

## Findings

### [Medium] ไม่มี Content-Security-Policy — Confirmed
- Location: `next.config.ts` (headers)
- Evidence: ตั้ง `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS แต่ไม่มี `Content-Security-Policy` (ยืนยันจาก response จริง)
- Preconditions and impact: ต้องมีช่อง XSS ก่อนจึงมีผล; ตอนนี้ไม่พบ `dangerouslySetInnerHTML`/`eval` ในโค้ด จึงยังไม่มีทาง inject ที่รู้จัก แต่ถ้ามี XSS ในอนาคต CSP จะเป็นชั้นกันที่สำคัญ
- Recommended fix: เพิ่ม CSP แบบจำกัด (`default-src 'self'`; เปิด nonce สำหรับ Next.js inline script ตาม docs ของ Next.js 16) และ `frame-ancestors 'none'`
- Safe verification: ตรวจ header ด้วย `curl -I` และเปิดทุกหน้าใน browser ดู console ว่าไม่มี resource ถูกบล็อก

### [Medium] Rate limit ของ `/api/register` เป็น in-memory ต่อ instance — Confirmed
- Location: `app/api/register/route.ts` → `checkRateLimit()` ใน `lib/rate-limit.ts`
- Evidence: `checkRateLimit` เก็บ bucket ใน memory ของ process; บน serverless หลาย instance จะนับแยกกัน (ต่างจาก login ที่ใช้ Postgres shared counter)
- Preconditions and impact: ผู้ไม่ล็อกอินยิง POST จำนวนมากสลับ instance เพื่อสร้างร้านจำนวนมาก/ถม DB
- Recommended fix: ใช้ shared limiter แบบเดียวกับ `lib/login-rate-limit.ts` (Postgres/Upstash) และพิจารณา CAPTCHA หรือ email verification ก่อนสร้างร้าน
- Safe verification: ส่งคำขอทดสอบใน local/staging แล้วดูว่านับร่วมกันข้าม instance

### [Medium] Self-registration ไม่ยืนยันความเป็นเจ้าของอีเมล และไม่มี flow รีเซ็ตรหัสผ่าน — Confirmed
- Location: `app/api/register/route.ts`, `app/register/page.tsx`
- Evidence: สร้าง shop+user ทันทีหลัง POST สำเร็จ โดยไม่ส่งอีเมลยืนยัน; ไม่มี endpoint reset password ในขอบเขตที่ตรวจ
- Preconditions and impact: ใครก็สมัครด้วยอีเมลของคนอื่นได้ (ถ้ายังไม่มีในระบบ) หรือกรอกอีเมลผิดแล้วกู้บัญชีไม่ได้; เสี่ยงต่อการยึดชื่ออีเมลของลูกค้าจริง
- Recommended fix: ส่ง verification link ก่อน activate ร้าน (หรือเปิดใช้ได้แต่จำกัด) และทำ reset-password ที่ผูกกับอีเมลที่ยืนยันแล้ว
- Safe verification: ทดสอบสมัครใน local ด้วยอีเมลสมมติ แล้วดูว่าร้านยังไม่ active จนกว่าจะยืนยัน

### [Low] Session JWT อายุ 7 วัน ไม่ถูก revoke เมื่อเปลี่ยนรหัสผ่าน/ออกจากระบบแบบไม่ล้าง token ฝั่ง server — Confirmed
- Location: `lib/auth/session.ts`, `app/api/auth/logout/route.ts`
- Evidence: logout ล้างแค่ cookie; JWT ไม่มี token version/session id ใน DB และไม่ถูกเพิกถอนเมื่อ PATCH รหัสผ่าน (`app/api/users/[id]/route.ts`)
- Preconditions and impact: ถ้า token ถูกขโมย (XSS/อุปกรณ์ที่ถูกยึด) ใช้ได้จนหมดอายุ 7 วัน แม้เจ้าของเปลี่ยนรหัสผ่าน; `requireRole` ตรวจ `active` และ role จาก DB ทุกครั้งซึ่งช่วยจำกัดผลกระทบ
- Recommended fix: เพิ่ม `tokenVersion` ใน user (ฝังใน JWT, ตรวจทุก request) หรือ session table ที่ลบได้ตอน logout/reset
- Safe verification: เปลี่ยนรหัสผ่านแล้วยิง API ด้วย token เก่า ต้องได้ 401

### [Low] `getClientIp()` ใช้ค่าแรกของ `X-Forwarded-For` ที่ client ควบคุมได้ — Potential
- Location: `lib/rate-limit.ts`
- Evidence: `xf.split(",")[0].trim()`; ถ้าแพลตฟอร์มไม่ได้เขียนทับ header ที่ client ส่งมา ผู้โจมตีอาจสลับค่าเพื่อหลบ rate limit ของ login/register
- Preconditions and impact: ต้องยืนยันพฤติกรรมของ Vercel proxy ก่อน; ถ้าปลอมได้จะลดประสิทธิภาพ throttle (ไม่ใช่ bypass การยืนยันตัวตน)
- Recommended fix: ใช้ IP จาก header ที่ proxy เชื่อถือ (ค่าขวาสุดที่ proxy เติม) หรือ `request.ip` ของแพลตฟอร์ม
- Safe verification: ส่งคำขอด้วย XFF ปลอมใน staging แล้วดูว่า bucket เดียวกันหรือไม่

### [Low] State-changing API ไม่มี CSRF token (พึ่ง SameSite=Lax) — Informational
- Location: ทุก route ที่ POST/PATCH/DELETE
- Evidence: cookie `sameSite: "lax"`; ไม่มี Origin/Referer check หรือ token
- Preconditions and impact: cross-site form POST มักไม่แนบ cookie แบบ Lax จึงป้องกันได้ระดับหนึ่ง แต่ subdomain ที่ถูกยึดในโดเมนเดียวกันหรือ cookie injection ยังเสี่ยง
- Recommended fix: ตรวจ Origin header สำหรับ method ที่เปลี่ยน state (หรือใช้ double-submit token)
- Safe verification: ทดสอบ POST จาก origin อื่นใน local ต้องถูก reject

### [Low] API ที่ยืนยันตัวตนแล้วตอบ `Cache-Control: public, max-age=0, must-revalidate` — Confirmed
- Location: response ของ route handlers (ดูตัวอย่าง `/api/auth/me`, `/api/health`)
- Evidence: header จริงจาก deployed
- Preconditions and impact: `max-age=0` + must-revalidate ลดความเสี่ยงข้อมูลค้าง แต่ `public` ไม่เหมาะกับข้อมูลร้าน; shared cache อาจเก็บ response ได้
- Recommended fix: ตั้ง `Cache-Control: private, no-store` สำหรับ API ที่มีข้อมูลผู้ใช้/ร้าน
- Safe verification: ตรวจ header หลังแก้

### [Low] Bridge key เข้ารหัสด้วย `SESSION_SECRET` ร่วมกับ JWT signing — Confirmed
- Location: `lib/bridge-credential.mjs`, `lib/bridge-key.ts`
- Evidence: scrypt(SESSION_SECRET, salt) → AES-256-GCM (รูปแบบดี: salt/IV สุ่ม, มี auth tag) แต่ใช้ secret ชุดเดียวกับ session
- Preconditions and impact: ถ้า secret รั่ว จะกระทบทั้ง session และ bridge key; ไม่ใช่ข้อผิดพลาดรุนแรงเพราะการเข้ารหัสถูกต้อง
- Recommended fix: แยก `BRIDGE_KEY_SECRET` และรองรับการหมุน key (decrypt ด้วยเก่า, encrypt ด้วยใหม่)
- Safe verification: unit test เดิม `tests/bridge-credential.test.mjs` ต้องผ่านทั้งสอง secret

### [Low] ฟิลด์ข้อความอิสระบางจุดไม่จำกัดความยาว (bookings/contracts) — Confirmed
- Location: `app/api/bookings/route.ts` (`customerName`, `note`), `app/api/service-contracts/route.ts`
- Evidence: zod ใช้ `z.string().min(1)` โดยไม่มี `.max()`
- Preconditions and impact: ต้องล็อกอินเป็น admin ก่อน; ทำให้ DB บวม/หน้าจอพังได้
- Recommended fix: ใส่ `.max()` ให้ทุกฟิลด์ข้อความ
- Safe verification: ส่งค่าสั้น/ยาวสุดขอบใน local แล้วดูผล

### [Informational] จุดอื่นที่ควรทราบ
- ไม่ได้ใช้ cookie prefix `__Host-` และ `secure` เปิดเฉพาะ production (ปกติของ local) — พิจารณา `__Host-session`
- `/api/health` และ `/api/health/ready` เปิดสาธารณะ (คาดว่าโดยเจตนา) และ ready เผยแค่ DB reachable/ไม่
- ไม่มี email verification และไม่มี account lockout หลัง login ผิดซ้ำ (ใช้ rate limit 20 ครั้ง/10 นาที/IP+บัญชีแทน)
- Shared test emails (`admin@mbsuite.app`, `admin@demo.local`, `admin@menu.local`) ต้องใส่ shopCode เป็นดีไซน์ที่ตั้งใจ

## Checks performed

- Authentication/session: bcrypt 12 rounds (`lib/auth/password.ts`); generic auth error; login throttle shared DB + Retry-After; JWT HS256, ปฏิเสธ secret อ่อนใน production (`lib/auth/session.ts`, `proxy.ts`); cookie httpOnly/secure(prod)/Lax/7d
- Authorization: `requireRole()` ใช้ใน 24/29 route; route ที่เหลือ 5 ตัวเป็น public/health/auth ตามเจตนา (login, logout, health, health/ready, register); role อ่านจาก DB, ตรวจ active และ tenant ของ session ตรงกับ user row; object-level query มี `companyId` ทุกจุด; self-disable prevention; seat limit ใน Serializable transaction
- Tenant isolation: ไม่พบ query ที่ข้าม tenant ใน code path ที่ตรวจ; มี `scripts/tenant-isolation-check.mjs` ในโปรเจกต์
- Input/output: zod ทุก business route; ไม่มี `queryRawUnsafe`/`executeRawUnsafe`; raw SQL ใช้ tagged template พร้อม parameter; ไม่มี `dangerouslySetInnerHTML`/`eval`/`new Function`
- File handling: `/api/upload` ต้อง admin, จำกัด 5 MB, ตรวจ extension + magic bytes, ตั้งชื่อไฟล์สุ่ม, เก็บ private blob; `/api/images` ตรวจว่ารูปผูกกับ product ของร้านก่อนเสิร์ฟ พร้อม `Cache-Control: private, no-store`
- Outbound/integrations: hub URL มาจาก env ไม่ใช่ input ผู้ใช้ (ไม่มี SSRF จาก input), timeout 8s, sanitize error upstream, bridge key ไม่ส่งกลับ browser
- Secrets/config: `git ls-files` ไม่มี `.env`/key จริง; bridge key เข้ารหัส at-rest; ไม่เปิดเผย secret ใน log/response
- Headers (live): nosniff, X-Frame-Options DENY, HSTS 2 ปี preload, Referrer-Policy, Permissions-Policy; ไม่มี CSP
- Dependencies: `pnpm audit --prod` → **No known vulnerabilities found**
- Redirect safety: `safeNextPath()` ปฏิเสธ `//`, `/\`, control chars และ `%2f`/`%5c`

## Retest status 2026-12-23 (หลัง deploy `fa2ce0e`)

> ตรวจจาก deployed headers จริง + โค้ดที่ `fa2ce0e` · commit นี้เป็น UX/legal/manifest ไม่ได้แตะ logic ความปลอดภัยหลัก

| ประเด็น | สถานะ | หลักฐาน |
|---|---|---|
| CSP | ❌ ยังไม่แก้ | ไม่มี header CSP; dev ระบุว่า Next production build (Turbopack) ไม่ใส่ nonce ให้ inline script — เป็นข้อจำกัดของ framework ไม่ใช่ logic ของแอป |
| Register rate limit (in-memory) | ❌ ยังไม่แก้ (โค้ด) / ❓ ยืนยันสดไม่ได้ | `app/api/register/route.ts:53` ยังเรียก `checkRateLimit` (in-memory, `lib/rate-limit.ts`) · พิสูจน์ข้าม instance จากภายนอกไม่ได้ |
| Email verification / reset password | ❌ ยังไม่แก้ | ไม่พบ flow ใน `app/` หรือ schema · สมัคร API แล้วใช้งานได้ทันที ไม่มีขั้นยืนยันอีเมล |
| Session revocation | ❌ ยังไม่แก้ (ยืนยันสด) | เปลี่ยนรหัสผ่านตัวเองผ่าน PATCH `/api/users/<id>` (200) แล้ว cookie เดิมยังเรียก `/api/auth/me` ได้ user เดิม |
| XFF spoofing | ❓ ยังยืนยันไม่ได้ | ไม่ได้ทดสอบบน Vercel |
| CSRF token / Origin check | ❓ ยังไม่ได้ทดสอบสด | ไม่ได้ยิงทดสอบ cross-origin; cookie ที่ออกแบบเป็น SameSite=Lax |
| API Cache-Control | ⚠️ บางส่วน | HTML = `private, no-cache, no-store` · `/api/auth/me` = `public, max-age=0, must-revalidate` (วัดสด) |
| Bridge key secret แยกจาก SESSION_SECRET | ❓ ยืนยันสดไม่ได้ | ต้องเข้าถึง env/DB ภายใน |
| จำกัดความยาวฟิลด์ bookings/contracts | ❌ ยังไม่แก้ (ยืนยันสด) | POST booking `customerName` 10,000 ตัวอักษร → 201 และเก็บครบ 10,000 (`z.string().min(1)` ไม่มี `.max()`) |
| ข้อดีเดิม | ✅ ยังผ่าน | tenant scoping, upload validation, headers หลัก, auth/session design |

## Limitations

- เป็นการอ่านโค้ด + ตรวจ header จริงเท่านั้น ไม่ได้ยิง payload/ทดสอบช่องโหว่บน production
- ยังยืนยันไม่ได้: การปลอม `X-Forwarded-For` บน Vercel, พฤติกรรม shared cache จริง, และการทดสอบ cookie flags จาก Set-Cookie จริง (ยืนยันจากโค้ด)
- ไม่ได้ตรวจ MBS Core/Admin หรือบริการภายนอกที่เชื่อมต่อ
- ไม่ได้ทดสอบ CSRF, XSS, SSRF แบบ dynamic และไม่ได้ทำ dependency license/composition review
- "ไม่พบประเด็น Critical/High" หมายถึงภายในขอบเขตนี้เท่านั้น ไม่ได้หมายความว่าแอปปลอดภัยทั้งหมด
