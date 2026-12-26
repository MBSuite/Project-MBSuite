# Web Security Review — Micro-Business-Service

> อัปเดตเอกสาร 2026-12-26 (เช็กโค้ดจริง + git log service repo; ไม่ได้ทำ pentest/ยิงทดสอบใหม่) · ตรวจเดิม 2026-12-21 แบบ static source review + live header check บางส่วน
> เป้าหมาย: `00-PRODUCTS/Micro-Business-Service` (deployed: https://micro-business-service.vercel.app)
> ไม่อ่านค่าความลับ, ไม่ทดสอบเจาะระบบบน production, ไม่แก้ไขข้อมูล

## Scope

- Target / code area: `app/api/**` (29 route handlers), `proxy.ts`, `lib/auth/*`, `lib/tenant-policy.ts`, `lib/rate-limit.ts`, `lib/login-rate-limit.ts`, `lib/bridge-*`, `lib/core-link.ts`, `next.config.ts`, `prisma/schema.prisma`
- Review type: source review + live check เฉพาะ HTTP response headers/health (ไม่มีการยิง payload)
- Exclusions: MBS Core / Admin / โมดูลอื่น, การทดสอบเจาะระบบ (pentest), ค่า secret ใน `.env*`, live authenticated exploitation, dependency license review
- ทดสอบระบบที่รันอยู่เฉพาะ header/health ที่ไม่ทำลายข้อมูล และเป็นระบบของผู้ใช้เอง

## Summary (อัปเดต 2026-12-26)

ภาพรวมแข็งแรงกว่ามาตรฐาน module ทั่วไป: ทุก API ธุรกิจใช้ `requireRole()` และผูก tenant จาก session, query มี `companyId` ทุกจุด, มี parameterized SQL เท่านั้น, อัปโหลดไฟล์ตรวจ magic bytes + เก็บ private blob + เสิร์ฟเฉพาะรูปที่เป็นของร้าน, และมี security headers ในโค้ด.

**ยืนยันจากโค้ด service HEAD `ea93d42` (2026-12-26):**
- CSP baseline มีใน `next.config.ts` (`17ea5a9`)
- `/api/auth/me` ตอบ `Cache-Control: no-store, max-age=0` (`a122895`)
- register/login rate limit เป็น DB-backed ในโค้ด (`mbs_service_rate_limits`, `mbs_service_login_rate_limits`) + fallback in-memory เมื่อ DB ล่ม (`00a7081`)
- login ต้องใส่ `shopCode` ได้/ถูกบังคับตาม flow ปัจจุบัน (`7709197`, `LoginForm.tsx` มีฟิลด์รหัสร้าน required)
- booking/contracts/products/users/login มี max length บางส่วนใน schema (`a122895`, `085c762`)

**ยังต้องรีเทสบน deployed หลัง deploy:** CSP header จริง, `/api/auth/me` no-store จริง, พฤติกรรม rate-limit บน instance จริง, และผล UX/a11y ที่พึ่ง deploy

ไม่พบช่องโหว่ระดับ Critical/High ที่ยืนยันได้ในขอบเขต static review นี้. ประเด็นที่ยังค้างจริงตามนโยบาย/ข้อเท็จจริง: email verification/reset password (พี่ฆังสั่งยังไม่ทำจนกว่าจะผ่านเทสทั้งหมด), session revoke หลังเปลี่ยนรหัส (รอเทสผ่านหมด).

## Findings

### [Medium] Content-Security-Policy — แก้ในโค้ด (local, รอ deploy/retest)
- Location: `next.config.ts` (headers)
- สถานะเดิม: ไม่มี CSP header
- การแก้: เพิ่ม CSP baseline (`default-src 'self'`, script/style `unsafe-inline` สำหรับ Next, `img-src self data blob https`, `connect-src self https`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `upgrade-insecure-requests`) — commit `17ea5a9` (local)
- ตรวจ local: เปิดหน้า `/login` จริง ไม่พบ CSP violation ใน console
- คงเหลือ: deploy + ตรวจ header/console บน deployed ทุกหน้าหลัก

### [Medium] Rate limit ของ `/api/register` — แก้ในโค้ดเป็น DB-backed (รอ deploy/retest)
- Location: `app/api/register/route.ts`, `lib/rate-limit.ts`, `lib/login-rate-limit.ts`
- สถานะเดิม: in-memory ต่อ instance
- สถานะปัจจุบัน: โค้ดใช้ Postgres shared store (`mbs_service_rate_limits`) แบบ atomic upsert + fallback in-memory เฉพาะเมื่อ DB ใช้งานไม่ได้; login ใช้ `mbs_service_login_rate_limits` (commit `00a7081` / โค้ดปัจจุบัน). มีบันทึก MBA ว่าสร้างตารางบน Neon แล้ว
- คงเหลือ: deploy โค้ดและยืนยันพฤติกรรมบน deployed (นโยบาย: ไม่ใช้ in-memory เป็นปลายทาง, ไม่ใช้ Upstash)

### [Medium] ไม่มี email verification / reset password — ยังไม่ทำ (พี่ฆังสั่งรอ)
- Location: `app/api/register/route.ts`, `app/register/page.tsx`
- Evidence: สร้าง shop+user ทันทีหลัง POST สำเร็จ โดยไม่ส่งอีเมลยืนยัน; ไม่มี endpoint reset password
- นโยบายพี่ฆัง (บันทึก 2026-12-25): **ยังไม่ทำจนกว่าจะผ่านเทสทั้งหมด ห้ามถามซ้ำ**
- หมายเหตุ: หน้า `/register` ต้องเปิดไว้ให้เจ้าของร้าน/ลูกค้าสมัครเปิดร้านเองได้ (คนละเรื่องกับ flow แฟรนไชส์/Core)

### [Low] Session revoke หลังเปลี่ยนรหัสผ่าน — ยังไม่ทำ (พี่ฆังสั่งรอ)
- Location: `lib/auth/session.ts`, `app/api/auth/logout/route.ts`
- Evidence: logout ล้าง cookie; JWT อายุ 7 วัน ไม่มี token version/session id ใน DB; `requireRole` ตรวจ `active` และ role จาก DB ทุกครั้ง (ลดผลกระทบบางส่วน)
- นโยบายพี่ฆัง (บันทึก 2026-12-25): **ยังไม่ทำตอนนี้ รอเทสผ่านหมดถึงทำ**

### [Low] `getClientIp()` / XFF trust — ปรับในโค้ดแล้ว (รอยืนยันบน deployed)
- Location: `lib/rate-limit.ts`
- สถานะปัจจุบัน: โค้ด prefer `x-vercel-forwarded-for` / `x-real-ip` ก่อน แล้วค่อยใช้ hop สุดท้ายของ `x-forwarded-for` (ไม่ใช้ hop แรกที่ client ควบคุมได้)
- คงเหลือ: ยืนยันพฤติกรรมจริงบน Vercel/production proxy

### [Low] State-changing API ไม่มี CSRF token (พึ่ง SameSite=Lax) — Informational
- Location: ทุก route ที่ POST/PATCH/DELETE
- Evidence: cookie `sameSite: "lax"`; ไม่มี Origin/Referer check หรือ token
- Preconditions and impact: cross-site form POST มักไม่แนบ cookie แบบ Lax จึงป้องกันได้ระดับหนึ่ง แต่ subdomain ที่ถูกยึดในโดเมนเดียวกันหรือ cookie injection ยังเสี่ยง
- Recommended fix: ตรวจ Origin header สำหรับ method ที่เปลี่ยน state (หรือใช้ double-submit token)
- Safe verification: ทดสอบ POST จาก origin อื่นใน local ต้องถูก reject

### [Low] `/api/auth/me` Cache-Control — แก้ในโค้ด (local, รอ deploy/retest)
- Location: `app/api/auth/me/route.ts`
- สถานะเดิม: ตอบ `public, max-age=0, must-revalidate`
- การแก้: ตั้ง `Cache-Control: no-store, max-age=0` ทั้งกรณีมี/ไม่มี session (commit `a122895`, local)
- คงเหลือ: ตรวจ header บน deployed หลัง deploy

### [Low] Bridge key เข้ารหัสด้วย `SESSION_SECRET` ร่วมกับ JWT signing — Confirmed
- Location: `lib/bridge-credential.mjs`, `lib/bridge-key.ts`
- Evidence: scrypt(SESSION_SECRET, salt) → AES-256-GCM (รูปแบบดี: salt/IV สุ่ม, มี auth tag) แต่ใช้ secret ชุดเดียวกับ session
- Preconditions and impact: ถ้า secret รั่ว จะกระทบทั้ง session และ bridge key; ไม่ใช่ข้อผิดพลาดรุนแรงเพราะการเข้ารหัสถูกต้อง
- Recommended fix: แยก `BRIDGE_KEY_SECRET` และรองรับการหมุน key (decrypt ด้วยเก่า, encrypt ด้วยใหม่)
- Safe verification: unit test เดิม `tests/bridge-credential.test.mjs` ต้องผ่านทั้งสอง secret

### [Low] ฟิลด์ข้อความไม่จำกัดความยาว — แก้แล้วบางส่วน (local, รอ deploy/retest)
- Location: bookings, bookings/[id], service-contracts, service-contracts/[id], products, users, auth/login ฯลฯ
- การแก้: เพิ่ม `.max()`/`.trim()` ใน schema หลัก (booking/service-contract/user/product/login) — commits `a122895`, `085c762` (local)
- คงเหลือ: ตรวจ route อื่นที่ยังไม่มี max (ถ้ามี) และรีเทสบน deployed หลัง deploy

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

## Retest status (อ้างอิงรอบก่อน + ยืนยันโค้ด 2026-12-26)

> อัปเดต 2026-12-26: ยืนยันจากโค้ด service HEAD `ea93d42` เท่านั้นในรอบนี้ (ไม่ได้ยิงทดสอบ deployed ใหม่). สถานะ "ยืนยัน deployed" ด้านล่างคือหลักฐานจากรอบก่อน 2026-12-25 ที่บันทึกไว้.

| ประเด็น | สถานะ | หลักฐาน |
|---|---|---|
| CSP | ✅ โค้ดมี + เคยยืนยัน deployed (2026-12-25) | `next.config.ts` มี CSP baseline (`17ea5a9`) · รอบก่อนยืนยัน header บน deployed แล้ว (ไม่ได้รีเทสรอบนี้) |
| Register/login rate limit | ⚠️ โค้ดเป็น DB-backed แล้ว (รอ deploy/retest พฤติกรรมจริง) | `lib/rate-limit.ts` ใช้ Postgres shared store `mbs_service_rate_limits` + fallback in-memory เมื่อ DB ล่ม; login ใช้ `mbs_service_login_rate_limits` (`00a7081`) |
| Email verification / reset password | ❌ ยังไม่ทำ (พี่ฆังสั่งรอ) | ยังไม่ทำจนกว่าจะผ่านเทสทั้งหมด ห้ามถามซ้ำ |
| Session revocation | ❌ ยังไม่ทำ (พี่ฆังสั่งรอ) | รอเทสผ่านหมดถึงทำ |
| XFF spoofing | ⚠️ ปรับโค้ดแล้ว (รอยืนยันบน deployed) | `getClientIp()` prefer platform headers / ไม่ใช้ hop แรก |
| CSRF token / Origin check | ❓ ยังไม่ได้ทดสอบสด | ไม่ได้ยิงทดสอบ cross-origin; cookie ที่ออกแบบเป็น SameSite=Lax |
| API Cache-Control (`/api/auth/me`) | ✅ โค้ด no-store + เคยยืนยัน deployed (2026-12-25) | `app/api/auth/me/route.ts` ส่ง `no-store` (`a122895`) · รอบก่อนยืนยัน header deployed แล้ว |
| Bridge key secret แยกจาก SESSION_SECRET | ❓ ยืนยันสดไม่ได้ | ต้องเข้าถึง env/DB ภายใน |
| จำกัดความยาวฟิลด์ | ⚠️ แก้แล้วบางส่วนในโค้ด (รอ deploy/retest) | มี max length ใน booking/contracts/products/users/login schemas (`a122895`, `085c762`) |
| ข้อดีเดิม | ✅ ยังผ่าน (static review) | tenant scoping, upload validation, headers หลัก, auth/session design |

## Drift Report (Code vs Doc) — 2026-12-26

- เอกสาร security เดิมบางส่วนสื่อว่า "แก้ local รอ deploy" แต่ไม่แยกชัดว่าโค้ดปัจจุบันยืนยันแล้วหรือไม่ → รอบนี้ปรับให้แยก "โค้ดยืนยัน" vs "deployed ยืนยันรอบก่อน" ชัดขึ้น.
- ไม่มี drift ฝั่งความปลอดภัยที่พบจากการเทียบโค้ดจริงในรอบนี้ นอกจากการสื่อสถานะคลุมเครือ.

## Limitations

- เป็นการอ่านโค้ด + ตรวจ header จริงเท่านั้น ไม่ได้ยิง payload/ทดสอบช่องโหว่บน production
- ยังยืนยันไม่ได้: การปลอม `X-Forwarded-For` บน Vercel, พฤติกรรม shared cache จริง, และการทดสอบ cookie flags จาก Set-Cookie จริง (ยืนยันจากโค้ด)
- ไม่ได้ตรวจ MBS Core/Admin หรือบริการภายนอกที่เชื่อมต่อ
- ไม่ได้ทดสอบ CSRF, XSS, SSRF แบบ dynamic และไม่ได้ทำ dependency license/composition review
- "ไม่พบประเด็น Critical/High" หมายถึงภายในขอบเขตนี้เท่านั้น ไม่ได้หมายความว่าแอปปลอดภัยทั้งหมด
