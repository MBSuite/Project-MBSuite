# นโยบายการดำเนินงานและความปลอดภัย — ฝ่าย MBA (v1.0, 2026-12-25)

> ต้นฉบับจากพี่ฆัง 2026-12-25 · สถานะ: **ห้ามแก้ไขโค้ด/Migration/Production จนกว่าจะส่ง Gap Report และได้รับอนุมัติ**
> อัปเดตล่าสุด 2026-12-30: ชี้แจงข้อ 1 (MBA = license authority เดียว, Core endpoint เดิมตอบ 410 `LICENSE_AUTHORITY_MBA`) และยืนยันข้อ 2 (Franchise Push Sync); โฟลเดอร์นี้เชื่อมโยงโค้ด MBA `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`

## 1. บทบาทและขอบเขต (Roles & Responsibilities)
- **DBA:** ดูแลฐานข้อมูล Online (Neon) และ Offline (Docker) รวมถึงการซิงค์ให้ตรงกันเสมอ
- **Single Point of Contact:** ปัญหา DB ทุกโมดูลรายงานมาที่ MBA ที่เดียว (`REPORTS/`) และ MBA ตรวจ/แก้แต่เพียงผู้เดียว
- **Single License Authority:** **MBA เท่านั้นที่เป็นผู้จัดการและแจกจ่าย License** (ออก/ต่ออายุ/ระงับ/แจกจ่าย `license_key` ทั้ง Core, ลูกข่าย และ Standalone เพียงระบบเดียว · นโยบาย 2026-11-25, บังคับในโค้ดตาม `LICENSE_STANDARD.md` N1 อัปเดต 2026-12-10) · Core และทุกโมดูลห้ามออก/ต่ออายุ/ระงับ/แจกจ่าย license เอง ทำได้เฉพาะตรวจสอบ/consume key ที่ MBA ออกให้
  - **สถานะโค้ดจริง (อัปเดต 2026-12-30):** endpoint เดิมฝั่ง Core (`/api/admin/customers/[id]/license`, `/api/bridge/admin-license` ISSUE/RENEW/REVOKE) ตอบ **410 `LICENSE_AUTHORITY_MBA`** เหลือเฉพาะ VERIFY — ตรงตามนโยบายนี้และ Gap Report §1 Compliant (ไม่ใช่ 501 ตามร่างเดิม)
  - **หมายเหตุ Drift ฝั่งการปฏิบัติ (ตรวจซ้ำ 2026-12-30 รอบ 2 — ไม่เปลี่ยนกฎนโยบาย):**
    - **Verify online ผ่าน MBA บน deployed ยังใช้ไม่ได้:** `/api/health` ของ `https://micro-business-admin.vercel.app` รายงาน `verifyTokenConfigured:false` (Vercel ไม่ได้ตั้ง `MBS_LICENSE_VERIFY_TOKEN`) และ API probe (ไม่ใช่คลิก UI) `POST /api/license/verify` ได้ HTTP 401 `{"valid":false,"error":"Unauthorized"}` เสมอ → การ verify ฝั่งโมดูล/Core ต้อง fallback ตามโค้ดของแต่ละระบบจนกว่าเจ้าของจะตั้ง env นี้บน Vercel (ดู Gap Report §2 ข้อ 9)
    - **เส้นทาง Franchise ตาม root `AGENTS.md` ยังไม่มี automated call:** root `AGENTS.md` (ข้อ "นโยบายสมัครเปิดร้าน") ระบุให้ CORE ไปขอ `license_key` จาก MBA แต่ Core @ `55abc46` ตอบ 410 ที่ mutation endpoints และหน้า `app/admin/customers/page.tsx:55` ใช้ `NEXT_PUBLIC_MBA_ADMIN_URL` เป็นลิงก์พาไป MBA เท่านั้น (ไม่มี server-to-server call จาก Core ไปออก license ที่ MBA) — ตรงกับ "MBA ออกเองเท่านั้น" แต่ยังไม่ตรงขั้นตอน "CORE ไปขอรับจาก MBA" แบบอัตโนมัติในเอกสาร root (ดู `MBA-POLICY-CONTROL.md` หัวข้อ Drift Report รอบ 2)
- **ไม่แยกกลุ่มธุรกิจ:** รหัสร้าน `mbs_*_shops.code` จากการสมัครทุกโมดูลเก็บใน DB ที่ MBA ดูแล · MBA รักษาความสมบูรณ์/ซิงค์ แต่ไม่ตัดสินว่าร้านอยู่ใต้ CORE หรือไม่ (หน้าที่ CORE)
- **ห้ามตีความ `company_id` เป็นรหัสร้าน** โดยเด็ดขาด

## 2. นโยบายความปลอดภัยภาคบังคับ
- **2FA & Dual Control (อัปเดตตามโค้ดจริง 2026-12-31):** งานสำคัญของ MBA (ออก/แก้/ระงับ License, แก้ข้อมูลสำคัญบน Neon/Docker) ต้องผ่านการยืนยันตัวตนที่เข้มกว่ารหัสผ่านเดี่ยว
  - **Login:** รองรับ Google login (OIDC `/api/auth/google*`) และ password login (ยังเปิดตามคำตัดสินเจ้าของ)
  - **Step-up รายการสำคัญ (license issue/renew/revoke): โค้ดปัจจุบัน (`d7b971f`) ใช้ TOTP step-up (`requireTotpStepUp`)** บน 3 endpoint นี้
  - **Console test alert:** ใช้ Google step-up (`requireGoogleStepUp`) + superadminOnly + rate limit + confirm (`/api/admin/console/alerts/test`)
  - **สถานะ:** พี่ฆังยืนยันปลด `PROCESS` และยืนยัน push+deploy ผ่าน (2026-12-31) — AI ไม่ได้ UAT prod รอบปิดงานเอง; รายละเอียดหลักฐานดู `PLANS/2026-12-30-google-console-handoff.md`
  - **ยังค้าง:** responsive/keyboard ครบทุก breakpoint ยังไม่ตรวจอัตโนมัติเต็มชุด, password login ยังเปิดตามคำตัดสิน, 4ก app-side `mba_audit_log` coverage ยัง partial, งาน DDL/DML บน DB โดยตรงยังคุมด้วยกระบวนการอนุมัติ+TOTP นอกแอปตามกฎเดิม
- **DB-Level Isolation ให้ CORE:** สิทธิ์ CORE แบบ Read-Only + Views/RLS กรองเฉพาะร้านที่ผูกคีย์ใต้ CORE — ห้ามแตะร้าน Standalone/DB ส่วนอื่น
  - **หมายเหตุสถานะจริง (SELECT Neon read-only 2026-12-30 — ยังไม่ compliant, เป็น partial):** มี role `mbs_core_app`, `mbs_core_ro` และ view `core_linked_shops` แล้ว แต่ `mbs_core_app` ยังไม่ read-only (มี DML 79 base tables รวม `companies`/`users`/`shops`) · RLS ปิด 175/175 base tables (`pg_policies` ใน `public` = 0) · role `authenticated` (NOLOGIN) ยังมี DML บน 83 base tables · Core `.env.local` ยังชี้ user `neondb_owner` (ค่า Vercel env จริงอ่านไม่ได้ — มีเพียง owner M-5 confirmation ในโน้ต 2026-12-29) · owner ของ 4 ตาราง FNB ยังเป็น `neondb_owner` (เจ้าของปิดเป็น Deferred ในโน้ต 2026-12-29) — รายละเอียดเต็มใน Gap Report §2 ข้อ 1
- **ความลับ:** ห้ามคืน password/totp_secret/secret ใน API Response · Backup ต้อง redact ความลับก่อนเก็บ · TLS `sslmode=require` ทุกการต่อ DB · เข้ารหัส token/ข้อมูลอ่อนไหว AES-256-GCM
  - **หมายเหตุข้อยกเว้น/Drift (ตรวจโค้ด 2026-12-30 รอบ 2 — ไม่เปลี่ยนกฎข้างต้น):** (1) users routes ใช้ `toUser` (`lib/user-view.ts:16-32`) คืนแค่ `totp_enabled` boolean ไม่คืน `password`/`totp_secret` แต่ **`POST /api/admin/security/enroll` action `begin` คืน `data.secret` และ `otpauth_uri` ครั้งเดียวโดยตั้งใจ** (`enroll/route.ts:36-42`) เพื่อให้ผู้ใช้นำไปใส่ authenticator (ยังไม่มี UI เรียก) (2) `totp_secret` ที่เก็บผ่าน MBA enroll เป็น **base32 plaintext ไม่ได้เข้ารหัส AES-256-GCM** ขณะที่ Core ใช้ `encryptSecret` AES-256-GCM (`v1:...`) ลงคอลัมน์เดียวกัน และ MBA `verifyTotp` (`lib/totp.ts:50-58`) ไม่มี `decryptSecret` → รหัส TOTP จากบัญชีที่ enroll ผ่าน Core จะใช้ใน MBA step-up ไม่ได้ (ทิศกลับกัน MBA → Core อ่านได้เพราะ Core `decryptSecret` มี plaintext fallback) · (3) TLS: `lib/db.ts` บังคับ `ssl:{rejectUnauthorized:true}` และ `lib/env.ts` ห้าม `sslmode=disable` ใน production, local `.env` มี `sslmode=require` และ `/api/health` ของ deployed ผ่าน `issues:[]` แต่ค่า user/sslmode จริงใน Vercel env อ่านตรวจเองไม่ได้ (ดู Gap Report §2 ข้อ 2/5/7)
- **เว็บ/Session:** ใช้ `proxy.ts` แทน `middleware.ts` · No SSO by Design · CSP ห้าม `unsafe-eval` บน Production
- **ซิงค์ Online↔Offline: Franchise Push Sync** (แก้ไข 2026-12-25 แทน Server Pull Sync เดิม)
  - ฝั่งแฟรนไชส์/สาขา (Docker Offline) เป็นผู้**ส่งข้อมูลขึ้น** (Push) มายังฐานข้อมูลกลางอัตโนมัติตามรอบเวลาหรือเมื่อต่ออินเทอร์เน็ตได้เท่านั้น
  - ฝั่ง MBA **ไม่ดึงข้อมูลเองรายวัน (No Manual Pull)** — หน้าที่ MBA คือจัดเตรียม Endpoint/ช่องทางรับข้อมูล, มอนิเตอร์สถานะการซิงค์, ตรวจ Audit Log และแก้เฉพาะเคสส่งล้มเหลว (Error/Alert) เท่านั้น
  - หมายเหตุ: สคริปต์ dev `sync-docker-from-neon.sh` (Neon→Docker) เป็นเครื่องมือทดสอบ mirror ในเครื่อง dev เท่านั้น **ไม่ใช่กลไกซิงค์ production**
  - Audit Log ทุกการแก้ไขสำคัญ/ซิงค์ล้มเหลวยังคงบังคับตามเดิม
  - **หมายเหตุสถานะ Audit Log/Push (ตรวจ 2026-12-30 รอบ 2 — partial ไม่ใช่ compliant):** ตาราง `mba_audit_log` มีอยู่จริงแต่มี 6 แถว (ล่าสุด 2026-12-24, actor `mba-agent` 4 / `sync-docker-from-neon` 2) · โค้ดแอป MBA **ไม่มีจุดเขียน `mba_audit_log` เลย** (issue/renew ลง `subscription_events` ใน transaction, revoke ลง `subscription_events` นอก transaction แบบ best-effort; `subscription_events` 54 แถวล่าสุด 2026-12-23; step-up สำเร็จก็ไม่เขียน audit ลง DB) · `scripts/sync-docker-from-neon.sh` ฟังก์ชัน `log_audit()` เขียน `mba_audit_log` ผ่าน `psql "$DATABASE_URL"` (ปลายทางเชื่อมต่อคือ Neon ไม่ใช่ Docker local) แบบ best-effort · ยังไม่พบ production Push endpoint/monitor/alert ฝั่งรับ Push ในโค้ด MBA และยังยืนยัน runtime Push ของ production ไม่ได้ (ดู Gap Report §2 ข้อ 6)

## 3. สิ่งที่ต้องรายงานก่อนแก้ (Gap Report 4 หัวข้อ)
1. จุดที่ตรงตามนโยบายแล้ว (Compliant)
2. จุดที่ไม่ตรง/ขัดแย้ง (Gaps & Conflicts)
3. ปัญหาทางเทคนิค/ข้อจำกัด (Technical Blockers)
4. ข้อเสนอแนวทางแก้ไข (Proposed Fix)
