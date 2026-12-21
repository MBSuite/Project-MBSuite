# Web Security Review — Micro-Business-Pharmacy

> ตรวจ 2026-12-21 · Source review (read-only) · ไม่มีการโจมตี/สแกน production
> Target: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Pharmacy` (Next.js 16, Prisma/PostgreSQL)
> เอกสารประกอบ: `Micro-Business-Pharmacy-SITEMAP.md` · `Micro-Business-Pharmacy-MOBILE-AUDIT.md` · `Micro-Business-Pharmacy-UX-ACCEPTANCE.md`

## Scope
- **Target / code area:** ทั้ง 30 API routes ใน `app/api/**/route.ts`, `proxy.ts`, `lib/auth/*`, `lib/tenant-policy.ts`, `lib/rate-limit.ts`, `lib/license.ts`, `lib/bridge-*`, `lib/core-link.ts`, `next.config.ts`, `prisma/schema.prisma`
- **Review type:** source review + unit tests ที่มีอยู่ (ไม่แตะ DB)
- **Exclusions:** live penetration test, production scanning, dependency audit (`pnpm audit` ไม่ได้รัน), native app, third-party Vercel/Neon infrastructure

## Summary

สถาปัตยกรรม auth/tenant ของแอปนี้แข็งแรงกว่าค่าเฉลี่ย: ทุก API ที่ตรวจเรียก `requireRole()` ฝั่ง server, ตรวจ role จาก DB ปัจจุบัน (ไม่เชื่อ JWT 7 วัน), บังคับให้ tenant ใน session ตรงกับแถว user และผูก query ทุกตัวกับ `companyId` ที่ได้จาก session. **ไม่พบช่องโหว่ระดับ Critical/High หรือ IDOR ที่ยืนยันได้ในขอบเขตที่ตรวจ.** พบ 2 Medium, 6 Low และข้อสังเกตเล็กน้อย (Informational) ตามรายการด้านล่าง.

## Findings

### [Medium] Auth rate limiting อยู่ในหน่วยความจำต่อ instance จึงกัน brute-force ได้ไม่จริงบน serverless — Confirmed
- **Location:** `lib/rate-limit.ts:7` (`const buckets = new Map()`), `app/api/auth/login/route.ts:30`, `app/api/register/route.ts:54`
- **Evidence:** bucket เป็น Map ใน process memory และ comment ในไฟล์ยอมรับว่าเหมาะกับ single-instance เท่านั้น; Vercel รันหลาย instance และ cold start รีเซ็ตค่า → เพดาน 10 ครั้ง/10 นาทีต่อ IP+อีเมล ถูกข้ามได้โดยยิงไปหลาย instance
- **Preconditions and impact:** ผู้โจมตีที่มี network access ต่อ `/api/auth/login`; ทำให้ credential stuffing/brute-force ช้ากว่าเดิมแต่ไม่ถูกตัดจริง, และ spam สร้างร้านผ่าน `/api/register` (30/10 นาที/IP)
- **Existing controls checked:** ข้อความ error เป็น generic, bcrypt cost 12, `getClientIp` ไม่เชื่อ XFF hop แรก (ใช้ `x-vercel-forwarded-for`), portal role check หลัง verify password
- **Recommended fix:** ใช้ shared store (Redis/Upstash/Postgres) หรือ rate limit ของ platform; เพิ่มตัวนับต่อบัญชีและ backoff
- **Safe verification:** unit test จำลอง 2 limiter instance แชร์ store เดียวกันใน local; ตรวจว่าเกิน limit แล้วได้ 429

### [Medium] Upload รับไฟล์ไม่จำกัดขนาดและตรวจเฉพาะนามสกุล ไม่ตรวจเนื้อหาไฟล์ — Fixed (รีเทสต์ 2026-12-21)
- **สถานะ:** ✅ แก้แล้วในโค้ดปัจจุบัน (`app/api/upload/route.ts:45-60`): จำกัด 4 MB, ตรวจ magic bytes ของ jpg/png/gif/webp/avif และอ่านเป็น bytes ก่อน `put`
- **หลักฐานรีเทสต์สดบน deployed (2026-12-21, ไม่มีการเขียนไฟล์ลง blob):** ไฟล์ปลอม `.png` → `400 ไฟล์ไม่ใช่รูปภาพจริง` · ไฟล์ >4MB → `413 ไฟล์ใหญ่เกิน 4MB` · นามสกุล `.html` → `400 ไฟล์ไม่ใช่รูปภาพที่รองรับ`
- **ยังเหลือ:** ไม่ได้ทดสอบอัปโหลดรูปจริง (positive path) และยังไม่มี rate limit เฉพาะ upload
- **Location:** `app/api/upload/route.ts:5` (`ALLOWED_EXT`), `:25`, `:32`, `:45` (`put(name, request.body)`)
- **Evidence:** stream body ลง Vercel Blob โดยไม่มีขนาดสูงสุด/Content-Length check และไม่ตรวจ magic bytes หรือ content-type; การตรวจสิทธิ์ (admin/pharmacist), private blob และ path แยก tenant (`product-images/<shopCode>/...`) ทำถูกแล้ว
- **Preconditions and impact:** ผู้ใช้ที่ล็อกอินเป็น admin/pharmacist; อัปโหลดไฟล์ใหญ่จนหมด quota/ค่าใช้จ่าย, หรือไฟล์ที่ไม่ใช่รูปจริงแต่นามสกุล .png แล้วถูกเสิร์ฟผ่าน `/api/images/*` ด้วย `contentType` ของ blob + `nosniff` (เสี่ยง stored content ต่ำแต่ควรปิด)
- **Existing controls checked:** private access, tenant namespace, path sanitize, `nosniff` ตอนเสิร์ฟ
- **Recommended fix:** จำกัดขนาด (เช่น 5 MB), sniff magic bytes (`file-type`/`sharp`), กำหนด `contentType` เป็น image ที่อนุญาตตอน `put`, เพิ่ม rate limit
- **Safe verification:** อัปโหลดไฟล์เกินขนาดและไฟล์ text ที่เปลี่ยนชื่อเป็น .png ใน local → ต้องได้ 400

### [Low] License key ถูกเก็บแบบ plaintext ในฐานข้อมูล — Confirmed
- **Location:** `lib/license.ts:34-53` (`saveLicenseKey` → `storeSetting.value = licenseKey`)
- **Evidence:** upsert ค่า key ตรง ๆ ลง `store_setting`; เป็น credential ที่ใช้ยืนยันสิทธิ์ร้าน
- **Preconditions and impact:** ผู้ที่อ่าน DB ได้ (backup/dump/สิทธิ์ DB) จะได้ license key ไปใช้ต่อ
- **Recommended fix:** เข้ารหัส at-rest ด้วยกุญแจเฉพาะ (แบบเดียวกับ bridge key) หรือเก็บเฉพาะข้อมูลที่จำเป็น
- **Safe verification:** ตรวจแถวใน DB ว่าเป็น ciphertext ไม่ใช่ key จริง

### [Low] SESSION_SECRET ถูกใช้ทั้งเซ็น JWT และเข้ารหัส bridge key; การ rotate ทำให้ key เดิมใช้ไม่ได้ — Confirmed
- **Location:** `lib/bridge-credential.mjs` (`scryptSync(secret, ...)`), `app/api/core-link/credential/route.ts:38`, `lib/auth/session-token.ts` (`SignJWT` secret เดียวกัน)
- **Evidence:** AES-256-GCM ดีและมี random salt/iv/tag แต่ key material มาจาก SESSION_SECRET ตัวเดียวกับ session signing
- **Preconditions and impact:** secret รั่วครั้งเดียวกระทบทั้ง session และ credential ที่เก็บ; เปลี่ยน secret ตามนโยบายจะทำให้ bridge key ที่เก็บไว้ถอดไม่ได้ (availability) จนร้านต้องกรอกใหม่
- **Recommended fix:** แยก `BRIDGE_KEY_ENCRYPTION_SECRET` พร้อม key id/version ในรูปแบบ ciphertext
- **Safe verification:** rotate ใน local/staging แล้วตรวจว่า blob เก่าแจ้ง "ต้องกรอก key ใหม่" ไม่ crash

### [Low] Session token เป็น stateless อายุ 7 วัน ไม่มี revocation ฝั่ง server — Confirmed
- **Location:** `lib/auth/session-token.ts:5` (`MAX_AGE = 7 days`, `exp` 7d), `lib/auth/session.ts` (`destroySession` ล้างแค่ cookie)
- **Evidence:** logout ล้าง cookie แต่ JWT ที่ถูกคัดลอกยัง valid จนหมดอายุ; `requireRole` re-check DB active/role ช่วยตัด user ที่ถูกปิด/ลดสิทธิ์ แต่ไม่ตัด token ที่ขโมยจาก user ที่ยัง active
- **Preconditions and impact:** attacker ขโมย cookie (XSS/อุปกรณ์) → ใช้ได้สูงสุด 7 วัน
- **Recommended fix:** session record ฝั่ง server (jti) + revoke ตอน logout/เปลี่ยนรหัสผ่าน, ลดอายุ token และ rotate
- **Safe verification:** revoke แล้วใช้ token เดิม → 401

### [Low] `/api/images/*` อ่าน blob namespace `product-images/` ได้แบบไม่ต้องล็อกอิน — Confirmed
- **Location:** `app/api/images/[...pathname]/route.ts:12-45`
- **Evidence:** ตรวจ traversal/absolute path ดี แต่ไม่ผูก tenant หรือ session; ใครมี pathname ก็อ่านภาพสินค้าของร้านใดก็ได้
- **Preconditions and impact:** ต้องรู้ path (มี shop code + timestamp + random suffix); ภาพสินค้าไม่ใช่ข้อมูลอ่อนไหว จึงกระทบจำกัด แต่เป็น cross-tenant read
- **Existing controls checked:** allowlist prefix, `..`/backslash/absolute path reject, `nosniff`
- **Recommended fix:** ถ้าต้องการ public ให้ใช้ URL ที่ตั้งใจ public; ถ้าไม่ ให้ตรวจ session + tenant ก่อนเสิร์ฟ หรือใช้ signed URL
- **Safe verification:** ขอ path ของร้านอื่นใน local test DB แล้วดูผลตามที่ออกแบบ

### [Low] ไม่มี Content-Security-Policy header — Confirmed
- **Location:** `next.config.ts:3-10`
- **Evidence:** มี HSTS, X-Frame-Options SAMEORIGIN, X-Content-Type-Options, Referrer-Policy, Permissions-Policy แต่ไม่มี CSP
- **Preconditions and impact:** ลด defense-in-depth หากมี XSS ในอนาคต (ปัจจุบันไม่พบ `dangerouslySetInnerHTML`)
- **Recommended fix:** เพิ่ม CSP ที่เข้ากับ Next.js (nonce หรืออย่างน้อย `default-src 'self'`) แล้วทดสอบทุกหน้า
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
- อ่านทุก route ใน `app/api/**/route.ts` (30 ไฟล์) และไล่ entry → `requireRole`/`getActiveSession` → query พร้อม tenant filter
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
