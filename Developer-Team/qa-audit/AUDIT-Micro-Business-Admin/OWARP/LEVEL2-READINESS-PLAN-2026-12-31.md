# แผนไปถึง Level 2 — MBA OWASP Hardening (2026-12-31)

> เป้าหมาย: ยกระดับจาก “Level 1 กลาง ๆ → Level 2 เต็ม” (มี controls สำคัญ + หลักฐานตรวจสอบซ้ำได้ ในหมวดเสี่ยงสูง)  
> ไม่ใช่การประกาศ “ผ่าน OWASP Top 10:2025 ครบ/Level 3”  
> ขอบเขต: MBA (`00-PRODUCTS/Micro-Business-Admin`) + เอกสารหลักฐานใน `OWARP/`

## นิยาม Level 2 (เกณฑ์จบ)
ถือว่า “ถึง Level 2” เมื่อครบทุกข้อด้านล่าง:
- [ ] A01/A07 มี access/auth matrix ที่ทดสอบจริงสำหรับ endpoint สำคัญ (unauth/admin/superadmin/step-up/CSRF/expired-invalidated session)
- [ ] มีหลักฐานว่า license actions ใช้ TOTP step-up และ console test alert ใช้ Google step-up จริง (ไม่ bypass)
- [ ] มีผลตรวจ page-vs-API เมื่อ session valid แต่ user invalidated/password_changed_at เปลี่ยน (พร้อม residual risk decision)
- [ ] มี dependency scan จริง (SCA) + สรุปผล/แผนจัดการ
- [ ] มีหลักฐานว่า audit log เขียนได้จริงใน env เป้าหมาย หรือมี gap ที่ระบุสาเหตุชัด (เพราะ fail-open)
- [ ] มี deployed config checklist (security headers/cookie/env presence/redirect URI/alert config) แบบไม่เปิดเผย secret
- [ ] มีเอกสาร residual risk ที่เจ้าของรับทราบ (password login ยังเปิด, ฯลฯ)

## งานที่ต้องทำ (เรียงลำดับ)

## Phase L2-1: Access/Auth Evidence (A01/A07) — ความสำคัญสูงสุด
**สถานะ:** 🔄 กำลังดำเนินการ (อัปเดต 2026-12-31: มี local negative matrix เพิ่ม)

### งาน
- [ ] L2-1.1 รัน matrix SAFE-PROD ที่เหลือ (unauth/public boundary เพิ่มเติมตามไฟล์ matrix)
- [ ] L2-1.2 รัน matrix role บน local/staging (admin vs superadmin) สำหรับ read endpoints
- [x] L2-1.3 รันทดสอบ CSRF origin ผิด/ไม่มี origin + valid-origin กับ session จริง (local) — **PASS**: wrong/missing origin = 403 `CSRF_ORIGIN_MISMATCH`; valid origin + step-up ผ่านไปถึง validation (400) และผ่าน successful mutation จริง (issue/revoke 200, redacted) — ดู `A01-A07-test-results-2026-12-31-local-negative.md`
- [x] L2-1.4 ทดสอบ invalidated session (LOCAL-ONLY) — **PASS (fixed + UAT local)**: เดิม API 401 แต่ `/admin/console` page 200 (proxy JWT-only). Fix: เพิ่ม server-side guard ใน `app/admin/layout.tsx` ให้ verify JWT + `loadAuthUser` แล้ว redirect `/` เมื่อ session/user invalid (commit `b7108e5`, local). UAT local 2026-12-31 (temp admin user, DB write อนุมัติ+TOTP): baseline API=200/page=200; หลัง Disabled => API=401, `/admin/console`=307 Location `/`; หลัง Revoked => API=401, `/admin/licenses`=307 Location `/`. Cleanup temp user แล้ว. หลักฐาน: `A01-A07-test-results-2026-12-31-local-negative.md`
- [x] L2-1.5 ทดสอบ step-up guard — **PASS**: ไม่มี TOTP step-up = 403 `STEPUP_REQUIRED`; TOTP step-up จริง = 200; license issue→readback→revoke สำเร็จจริงภายใต้ guard (redacted). Console alert test: ไม่มี Google step-up = 403 `GOOGLE_STEPUP_REQUIRED` (guard ถูกต้อง) และหลัง owner login Google + ยืนยันส่งจริงใน UI แล้วส่งสำเร็จ (“ส่งข้อความทดสอบไปยัง Telegram เรียบร้อยแล้ว”) + `mba_audit_log` มี `alert.test` status `done` (count 1, 2026-12-31 17:34:30+00 UTC, redacted).
- [~] L2-1.6 ตรวจ `/api/mcp` auth model และ `allowMissingOrigin` usage จริง (2026-12-31: code inspection + hardening content-type; tests PASS 29/0; ยังเหลือทดสอบ session จริง/negative cases — ดู `A01-A07-mcp-auth-model-2026-12-31.md`)

### DoD / หลักฐาน
- ไฟล์ผลรัน: `OWARP/A01-A07-test-results-YYYY-MM-DD-<env>.md`
- screenshot เฉพาะเคส UI ที่จำเป็น
- สรุป pass/fail/blocked-by-policy ต่อเคส

### ข้อจำกัดนโยบาย
- ห้ามรัน mutation บน production
- ห้ามใช้/บันทึก credential, TOTP, recovery code, license key

## Phase L2-2: Audit/Alert Reality Check (A08/A09)
**สถานะ:** 🔄 partial (read-only evidence)

### งาน
- [~] L2-2.1 ยืนยัน DB role ที่ runtime ใช้มีสิทธิ์ INSERT `mba_audit_log` จริง — **PASS (read-only check)**: role `neondb_owner` มี INSERT บน `mba_audit_log`; table มี 40 rows; recent actions รวม `google.login.success`, `totp.enroll.confirm` (count-only/no PII)
- [~] L2-2.2 ตรวจ event สำคัญที่ log ได้จริง vs fail-open เงียบ — partial: เห็น login/TOTP enroll จริงใน log; ยังไม่ครบ event matrix (license mutations/step-up fail/alert test)
- [ ] L2-2.3 ตรวจ Console audit viewer ไม่ leak secret/license key/PII เกินจำเป็น

### DoD / หลักฐาน
- ตาราง event → expected log → observed → status
- redacted sample/log evidence

## Phase L2-3: Config & Hardening Decisions (A02)
**สถานะ:** 🔄 partial (code evidence + checklist draft)

### งาน
- [~] L2-3.1 Deployed config checklist — draft จาก code evidence ใน `OWARP/A02-A08-A09-A10-evidence-2026-12-31.md`; ยังต้อง owner ยืนยันค่าบน Vercel/Console จริง
- [x] L2-3.2 ตัดสินใจ CSRF compare (`host` vs full origin) — **Decision (owner 2026-12-31, recommended/accepted):** คงเทียบ `origin.host === request.nextUrl.host` (single-origin, ผ่าน negative tests) บันทึกเหตุผล; hardening ภายหลังพิจารณาเทียบ full origin.
- [x] L2-3.3 บันทึก password-login transitional policy — **Decision (owner 2026-12-31, recommended/accepted):** คง password login เป็น fallback กู้คืนแอดมินชั่วคราว; บังคับ Google login + TOTP/step-up สำหรับ action สำคัญต่อไป; ปิดเมื่อ Google-only เสถียรและมี runbook กู้คืนที่ยืนยันแล้ว.

### DoD / หลักฐาน
- `OWARP/A02-config-checklist-YYYY-MM-DD.md` (ไม่ใส่ secret)
- decision note สำหรับ CSRF/password-login

## Phase L2-4: Supply Chain Scan จริง (A03)
**สถานะ:** ✅ scan ทำแล้ว (มี residual dev-chain vuln)

### งาน
- [x] L2-4.1 รัน dependency scan จริงใน MBA repo และเก็บผล (`npm audit --omit=dev`, `npm audit`)
- [x] L2-4.2 สรุป severity/count/package ที่ต้องแก้ — ดู `OWARP/A03-dependency-scan-2026-12-31.md` (prod 0 vuln; dev chain 1 critical `cross-spawn`). **Decision (owner 2026-12-31):** รับความเสี่ยงชั่วคราว (dev-only ไม่กระทบ prod runtime); ไม่รัน `npm audit fix --force` ตอนนี้; refresh/override ตอนรอบ toolchain ถัดไป.

### คำสั่งที่เสนอ (ขออนุมัติก่อนรัน)
```bash
cd /home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin
npm audit --json > /tmp/mba-npm-audit.json || true
npm audit || true
```

### DoD / หลักฐาน
- `OWARP/A03-dependency-scan-2026-12-31.md` (สรุปผล, ไม่ต้องแนบ secret)

## Phase L2-5: Crypto & Error Handling Spot Checks (A04/A10)
**สถานะ:** 🔄 partial

### งาน
- [x] L2-5.1 ตรวจ TOTP secret format ผสม (read-only, count-only) — พบ `v1:`=1, non-v1=0, enabled=1 (ไม่แสดงค่า)
- [~] L2-5.2 ตรวจว่า API responses ไม่ leak secret/stack/SQL ในเคส error ที่พบบ่อย — spot check ผ่านสำหรับ CSRF/step-up/unauth cases; ยังไม่ครบทุก error path
- [~] L2-5.3 ยืนยัน recovery code one-time/hash-only behavior — มี code/test evidence เดิมจาก T1; ยังไม่ได้ rerun end-to-end รอบนี้

### DoD / หลักฐาน
- ผลตรวจแบบ redacted/count-only
- test cases ที่ผ่าน/ไม่ผ่าน

## ลำดับลงมือที่แนะนำ (เริ่มทันที)
1. L2-1.1 (SAFE-PROD probes ที่เหลือ) — ทำได้ทันที
2. L2-1.2/1.3/1.4/1.5 (local/staging) — ต้องมี env local พร้อม
3. L2-4.1 (npm audit จริง) — ทำได้ทันทีหลังอนุมัติคำสั่ง
4. L2-2.1 (DB role insert audit log) — ต้อง owner+TOTP
5. L2-3.1 (config checklist) — ต้อง owner ยืนยัน

## คำสั่งรออนุมัติ (ถัดไป)
- L2-4.1: `npm audit --json > /tmp/mba-npm-audit.json || true` และ `npm audit || true` (ใน MBA repo)
- L2-1 local probes ผ่าน curl กับ `$BASE=http://localhost:3105` (เฉพาะ negative/read-only ตาม matrix)

ยังไม่รันคำสั่งใดในแผนนี้จนกว่าจะได้รับอนุมัติรอบถัดไป.