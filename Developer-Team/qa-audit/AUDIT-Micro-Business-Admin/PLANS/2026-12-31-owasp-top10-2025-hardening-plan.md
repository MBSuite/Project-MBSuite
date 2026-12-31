# แผนยกระดับความปลอดภัย OWASP Top 10:2025 (MBA) — Checklist

> วันที่สร้าง: 2026-12-31  
> สถานะ: **PLAN ONLY / ยังไม่ลงมือแก้โค้ดในแผนนี้** (เอกสารเพื่อเพิ่มหลักฐานความสอดคล้อง/ลดความเสี่ยงที่เหลือ — ไม่ใช่คำกล่าวอ้าง “ผ่านครบ OWASP Top 10:2025”)  
> ขอบเขต: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin` + โค้ด MBA `00-PRODUCTS/Micro-Business-Admin` (อ้างอิงเท่านั้นในแผน)  
> นโยบายบังคับ: ห้าม push/deploy/แตะ Vercel secret โดย AI, ห้ามเขียน DB โดยไม่มีอนุมัติ+TOTP, ห้าม bypass step-up guard, ห้ามเก็บ secret/license key/recovery code/TOTP ในเอกสารหรือ log

## เป้าหมาย
- เพิ่ม **หลักฐานความสอดคล้อง** และลดความเสี่ยงที่เหลือของ MBA เทียบ OWASP Top 10:2025
- ทำทีละข้อ พร้อมเกณฑ์ปิดงาน (DoD) และหลักฐานตรวจสอบได้
- ทุกข้อที่แตะโค้ด: `MODE DEV CODE + LOGIC` → ตรวจ `typecheck/lint/test/build` → `MODE TEST UX/UI` (คลิกจริง/HAPPY+2 UNHAPPY+UX copy+ก่อน/หลัง) → อัปเดตเอกสารต้นทาง

## สถานะภาพรวม (อัปเดตเมื่อทำงาน)
| หมวด | สถานะ | หมายเหตุสั้น |
|---|---|---|
| A01 Broken Access Control | 🔄 กำลังตรวจ | เริ่ม code inspection + matrix เบื้องต้นแล้ว (`OWARP/A01-A07-access-control-auth-2026-12-31.md`) |
| A02 Security Misconfiguration | ⏳ ยังไม่ปิด | ต้องตรวจ config จริง + CSRF hardening decision |
| A03 Software Supply Chain Failures | ⏳ ยังไม่ปิด | ยังขาดผล scan จริง |
| A04 Cryptographic Failures | ⏳ ยังไม่ปิด | TOTP v1 AES-256-GCM มีแล้ว ต้องตรวจ format ผสม/จุดอื่น |
| A05 Injection | ⏳ ยังไม่ปิด | มี parameterized query/Zod บางส่วน ต้องทบทวนครบ |
| A06 Insecure Design | ⏳ ยังไม่ปิด | มี step-up/recovery codes แต่ยังมี residual risk |
| A07 Authentication Failures | 🔄 กำลังตรวจ | เริ่ม code inspection + สรุป UAT เดิมแล้ว (`OWARP/A01-A07-access-control-auth-2026-12-31.md`) |
| A08 Software/Data Integrity Failures | ⏳ ยังไม่ปิด | audit log partial |
| A09 Logging & Alerting Failures | ⏳ ยังไม่ปิด | alert/audit มีแต่ coverage/fail-open DB insert ยังต้องตรวจ |
| A10 Mishandling of Exceptional Conditions | ⏳ ยังไม่ปิด | มี friendly error บางจุด ต้องทดสอบ path ผิดปกติครบ |

## Checklist รายหมวด

### A01 — Broken Access Control (เริ่มก่อน)
- [ ] **A01-1 Access Control Matrix** (role × endpoint × action) สำหรับ `/api/admin/*`, licenses, console, security/TOTP, public/license verify
  - DoD: ตารางระบุ actor (`unauth`, `admin`, `superadmin`, session หมดอายุ, user ถูก invalidate) × endpoint × method × ผลคาดหวัง (401/403/200) + หลักฐานทดสอบ
- [ ] **A01-2 แยกผล “เข้าหน้าได้ / เรียก API ได้”** (ข้อปรับ)
  - ตรวจเคส proxy ผ่านเพราะ JWT ยังไม่หมดอายุ แต่ user ถูก invalidate / `password_changed_at` เปลี่ยน
  - โค้ดอ้างอิง: `proxy.ts` เช็ก JWT+role อย่างเดียว; `requirePermission()` เช็ก DB user/status/`password_changed_at` (API ปลอดกว่า page guard)
  - DoD: มีหลักฐานว่า page guard และ API guard พฤติกรรมชัดเจน (และบันทึก residual risk ถ้ายังต่างกัน)
- [ ] **A01-3 ทดสอบ IDOR/tenant/action boundary** (license id, user id, shop id, console actions)
  - DoD: ไม่มีการเข้าถึง/แก้ไขข้ามสิทธิ์ที่ไม่อนุญาตในเคสทดสอบ
- [ ] **A01-4 ห้าม bypass step-up**
  - ยืนยัน license issue/renew/revoke ใช้ `requireTotpStepUp` (`app/api/admin/licenses/*`)
  - ยืนยัน console test alert ใช้ `requireGoogleStepUp` (`/api/admin/console/alerts/test`)
  - DoD: มีผลทดสอบว่าเรียก action สำคัญโดยไม่มี step-up แล้วถูกปฏิเสธ

### A07 — Authentication Failures
- [ ] **A07-1 กำหนด step-up model ให้ชัดใน matrix** (ข้อปรับ)
  - TOTP สำหรับ license actions; Google สำหรับ console test alert; Google login สำหรับเข้าสู่ระบบ
  - DoD: matrix/เอกสารใช้คำเดียวกัน ไม่ขัดกับโค้ด
- [ ] **A07-2 ทดสอบ session lifecycle**
  - login, logout, session หมดอายุ, step-up หมดอายุ/replay/idempotent, TOTP ไม่เปิด/เปิดแล้ว/disable, recovery code ใช้ครั้งเดียว
  - DoD: Happy + 2 Unhappy path ต่อ flow สำคัญ พร้อม screenshot
- [ ] **A07-3 Hardening password login (ยังเปิดชั่วคราว)**
  - ตรวจ/กำหนด rate limit, lockout/alert, ข้อความ error ไม่บอกรายละเอียดเกินจำเป็น, timeline ปิด/เงื่อนไข
  - DoD: เจ้าของตัดสิน timeline หรือมาตรการชั่วคราวที่รับความเสี่ยงได้
- [ ] **A07-4 ทบทวน brute-force/recovery abuse**
  - step-up TOTP, recovery code, login, alert test
  - DoD: มี rate limit/audit/alert ที่เหมาะสม หรือบันทึก gap

### A02 — Security Misconfiguration
- [ ] **A02-1 Deployed config checklist** (เจ้าของตรวจค่า ไม่เปิดเผย secret)
  - HTTPS/HSTS, CSP, cookie flags, CORS/origin, env ครบ, debug ปิด
  - DoD: checklist มีสถานะ present/ถูกต้อง/ต้องแก้ (ไม่ใส่ค่า secret)
- [ ] **A02-2 ตรวจ CSRF comparison (hardening decision)** (ข้อปรับ)
  - โค้ดปัจจุบัน `lib/api-auth.ts` เทียบ `host` ไม่ใช่ full origin — ต้องตัดสินใจว่าจะคง/ทำให้เข้มขึ้น
  - DoD: มี ADR/บันทึกการตัดสินใจ + test case
- [ ] **A02-3 ตรวจ env/prod drift**
  - `MBA_ALERT_*`, Google OAuth redirect URI, DB role บน prod, Vercel env scope
  - DoD: สถานะยืนยันโดยเจ้าของ; ถ้าต้องแก้ต้องผ่าน owner+TOTP ตามประเภทงาน

### A04 — Cryptographic Failures
- [ ] **A04-1 ตรวจ TOTP secret format ผสม/legacy**
  - ยืนยัน encrypt `v1:` และ decrypt fallback plaintext เก่าใช้งานได้จริง; สำรวจว่ามี plaintext ค้างหรือไม่ (read-only check)
  - DoD: รายงานจำนวน/สถานะโดยไม่เปิดค่า secret
- [ ] **A04-2 ทบทวนจุด secret อื่น**
  - token/keys/JWT/session/Google/Telegram secrets: ไม่คืนใน API, ไม่ log, ไม่อยู่ใน client bundle
  - DoD: checklist จุด secret + ผลตรวจ
- [ ] **A04-3 Key rotation/runbook**
  - เอกสารขั้นตอน rotate (ไม่เก็บ secret จริง)
  - DoD: runbook ในเอกสารที่เหมาะสม

### A05 — Injection
- [ ] **A05-1 ทบทวน input validation ทุก endpoint ที่แตะ**
  - Zod/schema, type/length/range, enum allowlist, pagination bounds
  - DoD: ตาราง endpoint + validation status
- [ ] **A05-2 ตรวจ query safety**
  - ยืนยัน parameterized query; ห้าม string-concat SQL จาก input
  - DoD: code review note + จุดเสี่ยงที่ต้องแก้ (ถ้ามี)
- [ ] **A05-3 Negative tests**
  - malformed JSON, oversized payload, invalid enum/id, SQLi/XSS payload samples
  - DoD: ผลทดสอบและ response ที่ปลอดภัย

### A06 — Insecure Design
- [ ] **A06-1 Threat model สั้น (MBA)**
  - actors: admin/superadmin/attacker/stolen session/misconfigured env
  - abuse cases: bypass step-up, CSRF, session reuse, recovery abuse, log leak
  - DoD: เอกสาร threat model 1 หน้า
- [ ] **A06-2 Recovery policy TOTP**
  - recovery codes ใช้ครั้งเดียว (มีแล้ว), ขั้นตอนเมื่อ codes หมด/อุปกรณ์หาย, ใครช่วยได้
  - DoD: runbook + UX copy ชัด
- [ ] **A06-3 Dual control / approval (แผน 4.2 ค้าง)**
  - ตัดสินว่าต้องมีผู้อนุมัติคนที่ 2 ใน action ใด
  - DoD: คำตัดสินเจ้าของ (ถ้าไม่ทำ ให้บันทึก residual risk)

### A08 — Software or Data Integrity Failures
- [ ] **A08-1 ขยาย audit coverage (4ก) แบบปลอดภัย**
  - login success/fail (password), logout, permission/user/shop changes, license verify/reject สำคัญ, TOTP enroll/disable/step-up events
  - ห้าม log secret/license key เต็ม/ข้อมูลอ่อนไหว
  - DoD: ตาราง event -> logged? -> redacted? -> tested?
- [ ] **A08-2 ตรวจ integrity ของ action สำคัญ**
  - license mutation/audit relation, idempotency/replay behavior
  - DoD: หลักฐาน test

### A09 — Security Logging & Alerting Failures
- [ ] **A09-1 ตรวจ DB role insert `mba_audit_log` จริง** (ข้อปรับ)
  - เพราะ `lib/audit-log.ts` fail-open จะเงียบถ้า insert ไม่ได้
  - DoD: evidence จาก owner/DB read-only check หรือ test insert path ที่อนุมัติ
- [ ] **A09-2 Alert rules ขั้นต่ำ**
  - login fail ผิดปกติ, step-up fail ซ้ำ, license mutation สำคัญ, alert/test ส่งไม่สำเร็จ
  - DoD: mapping event -> alert? -> tested?
- [ ] **A09-3 ตรวจ log viewer/redaction**
  - Console audit viewer ไม่ leak secret; error messages ไม่ leak token
  - DoD: screenshot/ผลตรวจ

### A03 — Software Supply Chain Failures
- [ ] **A03-1 รัน dependency scan จริง + เก็บผล** (ข้อปรับ)
  - `npm audit`/SCA tool ที่ใช้ได้จริง และบันทึกผลสรุป
  - DoD: รายงานผล (จำนวน/ระดับ/แพ็กเกจ) + แผนจัดการ
- [ ] **A03-2 กระบวนการอัปเดต dependency**
  - lockfile, review ข้อเสี่ยง, ทดสอบหลังอัปเดต
  - DoD: เอกสารขั้นตอนสั้น

### A10 — Mishandling of Exceptional Conditions
- [ ] **A10-1 Error handling matrix**
  - DB down, env missing, external API fail, invalid state, expired session, step-up fail
  - DoD: ตาราง expected behavior (fail-safe, no leak)
- [ ] **A10-2 ทดสอบ fail-safe paths**
  - ยืนยัน fail-open เฉพาะจุดที่ตั้งใจ และมี log/alert ชดเชย
  - DoD: test evidence + residual risk list

## ลำดับแนะนำการลงมือ
1. A01-1..A01-4 + A07-1..A07-2 (access/auth matrix + tests)
2. A09-1 + A08-1 (audit DB insert จริง + coverage)
3. A02-1..A02-3 (config/CSRF decision)
4. A04-1..A04-3 (crypto secrets)
5. A05-1..A05-3 (validation/injection tests)
6. A03-1..A03-2 (SCA จริง)
7. A06 + A10 (design/exception hardening)

## รูปแบบหลักฐานที่ต้องเก็บทุกข้อ
- ไฟล์หลักฐาน/รูป: `screenshots/` หรือ `Developer-Team/dev-queue/qa-YYYY-MM-DD/evidence/`
- บันทึก: วันที่, environment, บัญชีทดสอบ, ขั้นตอน, ผล, ข้อจำกัด
- ถ้าแก้โค้ด: commit hash, ไฟล์ที่แก้, ผล typecheck/lint/test/build, ผล UAT browser จริง

## หมายเหตุความปลอดภัย
- ห้ามใส่ password, TOTP secret/code, recovery code, license key เต็ม, connection string, Telegram token ในไฟล์นี้หรือหลักฐาน
- งานที่ต้องแตะ Vercel/DB/Push/Deploy ต้องหยุดรออนุมัติ + TOTP ตามนโยบาย
