# Web Security Review — Micro-Business-Pharmacy

> ตรวจ 2026-12-21 · Source review (read-only) · ไม่มีการโจมตี/สแกน production
> Target: `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Pharmacy` (Next.js 16, Prisma/PostgreSQL)
> เอกสารประกอบ: `Micro-Business-Pharmacy-SITEMAP.md` · `Micro-Business-Pharmacy-MOBILE-AUDIT.md` · `Micro-Business-Pharmacy-UX-ACCEPTANCE.md`
> อัปเดต 2026-12-24: ปรับให้ตรงกับ CODE ล่าสุด (source of truth = code). Findings ที่แก้ในโค้ดแล้วถูก mark ปิด/ปรับสถานะด้านล่าง.

## Scope
- **Target / code area:** API routes ใน `app/api/**/route.ts`, `proxy.ts`, `lib/auth/*`, `lib/tenant-policy.ts`, `lib/rate-limit.ts`, `lib/license.ts`, `lib/bridge-*`, `lib/core-link.ts`, `next.config.ts`, `prisma/schema.prisma`
- **Review type:** source review + unit tests ที่มีอยู่ (ไม่แตะ DB)
- **Exclusions:** live penetration test, production scanning, dependency audit (`pnpm audit` ไม่ได้รัน), native app, third-party Vercel/Neon infrastructure

## Summary

สถาปัตยกรรม auth/tenant แข็งแรง: ทุก API ที่ตรวจเรียก `requireRole()` ฝั่ง server, ตรวจ role จาก DB ปัจจุบัน, บังคับ tenant ใน session ตรงกับแถว user, และผูก query กับ `companyId` จาก guard. **ไม่พบ Critical/High/IDOR ที่ยืนยันได้ในขอบเขตที่ตรวจ.** เทียบกับรีวิว 2026-12-21: upload/CSP/JWT-revoke/license-key-at-rest/rate-limit-shared-store ถูกแก้ใน code แล้ว; เหลือความเสี่ยงเปิดคือ RLS ยังไม่เปิด, รูปสินค้าสาธารณะ by design, ไม่มี email verify/CAPTCHA/reset, และ rate limit มี in-memory fallback เมื่อ DB ล่ม.

## Findings

### [Low] Auth rate limiting — ✅ Fixed in code (shared Postgres) / residual fallback
- **Location:** `lib/rate-limit.ts`, `app/api/auth/login/route.ts`, `app/api/register/route.ts`
- **สถานะปัจจุบัน (code):** ใช้ Postgres table `mbs_pharmacy_rate_limits` แบบ fixed window (`d8bcaca`) แชร์ข้าม instance; มี in-memory fallback เฉพาะเมื่อ DB ใช้งานไม่ได้เพื่อไม่ให้ login ล่ม (comment ระบุชัดในโค้ด)
- **Residual risk:** ช่วง DB ล่มจะตกไป in-memory ต่อ instance; ยังไม่มีตัวนับต่อบัญชี/backoff/CAPTCHA
- **Recommended follow-up:** monitor table growth/cleanup, พิจารณา backoff/CAPTCHA ถ้าเปิด public registration จริง

### [Medium] Upload รับไฟล์ไม่จำกัดขนาดและตรวจเฉพาะนามสกุล ไม่ตรวจเนื้อหาไฟล์ — ✅ Fixed (รีเทสต์ 2026-12-21)
- **สถานะ:** ✅ แก้แล้วในโค้ดปัจจุบัน (`app/api/upload/route.ts`): จำกัด 4 MB, ตรวจ magic bytes ของ jpg/png/gif/webp/avif และอ่านเป็น bytes ก่อน `put`
- **หลักฐานรีเทสต์สดบน deployed (2026-12-21, ไม่มีการเขียนไฟล์ลง blob):** ไฟล์ปลอม `.png` → `400 ไฟล์ไม่ใช่รูปภาพจริง` · ไฟล์ >4MB → `413 ไฟล์ใหญ่เกิน 4MB` · นามสกุล `.html` → `400 ไฟล์ไม่ใช่รูปภาพที่รองรับ`
- **ยังเหลือ (ตาม code ปัจจุบัน):** ไม่มี rate limit เฉพาะ upload · ไม่ได้ทดสอบอัปโหลดรูปจริง (positive path)

### [Low] License key ถูกเก็บแบบ plaintext ในฐานข้อมูล — ✅ Fixed in code
- **Location:** `lib/license.ts`
- **สถานะปัจจุบัน (code):** เข้ารหัส at-rest ด้วย AES-256-GCM (`enc:v1:` prefix) ก่อนเก็บใน `store_setting`; อ่านค่า legacy plaintext เดิมได้ (backward-compatible)
- **Residual risk:** key material derive จาก `SESSION_SECRET` (shared secret concern เดียวกับข้อด้านล่าง)

### [Low] SESSION_SECRET ถูกใช้ทั้งเซ็น JWT และเข้ารหัส bridge key; การ rotate ทำให้ key เดิมใช้ไม่ได้ — Confirmed
- **Location:** `lib/bridge-credential.mjs` (`scryptSync(secret, ...)`), `app/api/core-link/credential/route.ts:38`, `lib/auth/session-token.ts` (`SignJWT` secret เดียวกัน)
- **Evidence:** AES-256-GCM ดีและมี random salt/iv/tag แต่ key material มาจาก SESSION_SECRET ตัวเดียวกับ session signing
- **Preconditions and impact:** secret รั่วครั้งเดียวกระทบทั้ง session และ credential ที่เก็บ; เปลี่ยน secret ตามนโยบายจะทำให้ bridge key ที่เก็บไว้ถอดไม่ได้ (availability) จนร้านต้องกรอกใหม่
- **Recommended fix:** แยก `BRIDGE_KEY_ENCRYPTION_SECRET` พร้อม key id/version ในรูปแบบ ciphertext
- **Safe verification:** rotate ใน local/staging แล้วตรวจว่า blob เก่าแจ้ง "ต้องกรอก key ใหม่" ไม่ crash

### [Low] Session token stateless อายุ 7 วัน ไม่มี revocation — ✅ Fixed in code (tokenVersion)
- **Location:** `lib/auth/session-token.ts`, `lib/auth/active-session.ts`, `lib/auth/rbac.ts`, `lib/auth/session.ts`, `app/api/auth/logout/route.ts`
- **สถานะปัจจุบัน (code):** JWT ใส่ `tokenVersion`; `requireRole()`/session check เทียบกับ `user.tokenVersion` ใน DB ทุก request; logout bump version ทำให้ token เก่าใช้ไม่ได้ทันที (revoke)
- **Residual risk:** อายุ token ยัง 7 วัน (ลดความเสี่ยงขโมย cookie ได้ด้วย revoke แต่ยังควรพิจารณาอายุสั้นลง/rotation)

### [Low] `/api/images/*` อ่าน blob namespace `product-images/` ได้แบบไม่ต้องล็อกอิน — Confirmed
- **Location:** `app/api/images/[...pathname]/route.ts:12-45`
- **Evidence:** ตรวจ traversal/absolute path ดี แต่ไม่ผูก tenant หรือ session; ใครมี pathname ก็อ่านภาพสินค้าของร้านใดก็ได้
- **Preconditions and impact:** ต้องรู้ path (มี shop code + timestamp + random suffix); ภาพสินค้าไม่ใช่ข้อมูลอ่อนไหว จึงกระทบจำกัด แต่เป็น cross-tenant read
- **Existing controls checked:** allowlist prefix, `..`/backslash/absolute path reject, `nosniff`
- **Recommended fix:** ถ้าต้องการ public ให้ใช้ URL ที่ตั้งใจ public; ถ้าไม่ ให้ตรวจ session + tenant ก่อนเสิร์ฟ หรือใช้ signed URL
- **Safe verification:** ขอ path ของร้านอื่นใน local test DB แล้วดูผลตามที่ออกแบบ

### [Low] ไม่มี Content-Security-Policy header — ✅ Fixed (2026-12-23, `213bd1f`)
- **Location:** `next.config.ts`
- **สถานะปัจจุบัน:** มี CSP แล้ว `frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'` และ `X-Frame-Options: DENY` (เดิม `SAMEORIGIN`) — ยืนยันทั้งใน `next.config.ts` และ header ที่ deployed จริง
- **ยังเหลือ:** CSP ยังเป็นชุดจำกัด ไม่มี `default-src`/`script-src` (จึงยังคุ้มครอง XSS ได้ไม่เต็มที่)
- **Recommended fix (ต่อ):** เพิ่ม `default-src 'self'` + `script-src` ที่เข้ากับ Next.js (nonce) แล้วทดสอบทุกหน้า
- **Safe verification:** header ปรากฏและทุกหน้าโหลดได้ไม่มี console CSP error

### [Low] Login อาจบอกได้ว่าอีเมลมีอยู่จริงจากเวลาตอบสนอง (timing) — Confirmed (mechanism), ความเสี่ยงจริงต่ำ
- **Location:** `app/api/auth/login/route.ts:47-100`
- **Evidence:** `verifyPassword` (bcrypt) รันเฉพาะเมื่อพบ candidate; อีเมลที่ไม่มีจะตอบเร็วกว่า
- **Preconditions and impact:** ผู้โจมตีวัดเวลา; ข้อความตอบกลับเป็น generic อยู่แล้ว
- **Recommended fix:** เทียบกับ dummy bcrypt hash เมื่อไม่พบ user
- **Safe verification:** วัดเวลาเฉลี่ยของอีเมลมี/ไม่มีใน local ให้ใกล้กัน

### [Informational] ข้อสังเกตเล็ก ๆ
- `/api/auth/me` (`app/api/auth/me/route.ts`) คืนค่า role/companyId จาก JWT โดยไม่ re-check DB (ข้อมูลอ่านอย่างเดียว, ผลกระทบต่ำ)
- `GET /api/auth/logout` เปลี่ยนสถานะผ่าน GET (CSRF logout ได้ แต่ผลกระทบต่ำ); มี open-redirect guard ที่ดี
- ชื่อ cookie `session` ไม่ได้ใช้ prefix `__Host-`
- `/api/health/ready` เปิดเผยว่า DB เข้าถึงได้/ไม่ได้ โดยไม่ต้องล็อกอิน (ข้อมูลจำกัด)
- ใช้ `SameSite=Lax` เป็น CSRF control หลัก; ไม่มี Origin check ใน API ที่เขียนข้อมูล
- ยังไม่มีฟอร์ม "ลืมรหัสผ่าน" (ไม่ใช่ช่องโหว่ แต่กระทบ recovery)

## Checks performed
- อ่านทุก route ใน `app/api/**/route.ts` (30 ไฟล์ ณ วันตรวจ) และไล่ entry → `requireRole`/`getActiveSession` → query พร้อม tenant filter
- ตรวจ cookie: `httpOnly`, `secure` ตาม request, `sameSite: "lax"`, `path: "/"`, 7 วัน
- grep: `$queryRawUnsafe`/`$executeRawUnsafe` (ไม่พบ; มีแต่ template `$queryRaw` แบบ parameterized), `dangerouslySetInnerHTML`/`innerHTML` (ไม่พบ), `console.*` ที่พิมพ์ key/secret/token/password (ไม่พบ)
- ตรวจ env ที่ฝั่ง client: พบเฉพาะ `SUPPORT_*` ใน server component (ไม่มี `NEXT_PUBLIC_*` ที่เป็นความลับ)
- ตรวจ `next.config.ts` security headers และ `proxy.ts` (ติดธง write เอง, ลบ header ที่ client ส่งมา)
- รัน unit tests เดิม: `node --test tests/bridge-credential.test.mjs tests/license-key.test.mjs` → **14/14 ผ่าน** (เข้ารหัส/ถอด bridge key, ตรวจลายเซ็น license, กัน key ปลอม)

## Positive controls verified
- ✅ Tenant isolation สม่ำเสมอ: ทุก query ที่ตรวจผูก `companyId` จาก `requireRole()`; route ที่ lookup ด้วย id ก่อนจะเทียบ `companyId` และตอบ 404 (ไม่พบ IDOR)
- ✅ Role ถูกอ่านจาก DB ปัจจุบันทุก request; deactivated/demoted user ถูกตัดทันที
- ✅ bcrypt cost 12, generic auth error, shared-test-email ต้องมี shop code
- ✅ JWT HS256 ปฏิเสธ placeholder secret ใน production
- ✅ Bridge key เข้ารหัส AES-256-GCM (random salt/iv/tag) และไม่คืนค่ากลับให้ browser
- ✅ Upload: private blob, tenant namespace, path sanitize; image route กัน path traversal และ `nosniff`
- ✅ License offline verify ตรวจลายเซ็นจริง (test ครอบคลุม tamper/bad signature)

## Limitations
- ไม่ได้ทดสอบแบบ dynamic/pentest, ไม่ได้ยิง payload จริงกับ production หรือข้าม tenant จริง
- ไม่ได้รัน dependency audit (`pnpm audit`) หรือ SCA; ไม่ได้ตรวจ Vercel/Neon configuration, TLS จริง, หรือ Blob bucket policy
- Contrast/UX เป็นเรื่องของรายงาน UX แยก ไม่ใช่ security
- ผลนี้ไม่ใช่การรับรองความปลอดภัยของ MBSuite ทั้งหมด; ครอบเฉพาะโมดูล Pharmacy ในขอบเขตข้างต้น
