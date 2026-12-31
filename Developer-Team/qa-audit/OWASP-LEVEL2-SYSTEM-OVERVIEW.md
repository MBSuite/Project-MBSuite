# OWASP Level 2 — System Overview (MBSuite ทั้งระบบ)

> วันที่สร้าง: 2026-12-31  
> สถานะ: **เป้าหมายระบบ / ยังไม่ประกาศผ่านทั้งระบบ**  
> วัตถุประสงค์: กำหนดมาตรฐานและแผนหลักฐานขั้นต่ำให้ทุกโมดูลใน MBSuite เข้าเงื่อนไข **OWASP Level 2 (controls สำคัญ + หลักฐานตรวจสอบซ้ำได้ ในหมวดเสี่ยงสูง)**  
> อ้างอิง: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/2026-12-31-owasp-top10-2025-hardening-plan.md`, `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/OWARP/LEVEL2-READINESS-PLAN-2026-12-31.md`, `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/OWARP/HANDOFF-2026-12-31-OWASP-L2.md`

## 1) นิยาม Level 2 (ทั้งระบบ)

ถือว่า “ถึง Level 2” ได้เมื่อผ่านเกณฑ์ขั้นต่ำต่อไปนี้ (ต้องมีหลักฐาน ไม่ใช่คำกล่าวอ้าง):

- [ ] **A01/A07 Access Control + Auth:** มี access/auth matrix ที่ทดสอบจริงสำหรับ endpoint/หน้า สำคัญ (unauth / user / admin / superadmin / expired-invalidated session / CSRF / step-up) และไม่มี bypass ที่ critical
- [ ] **Tenant isolation:** ข้ามบริษัท/ข้ามร้านไม่ได้ทั้ง API, page, export, webhook, bridge/outbox, idempotency key
- [ ] **Session/Auth safety:** login/logout/session expiry/replay behavior ถูกต้อง; sensitive action มี step-up ตาม policy; ไม่มี session reuse หลังเปลี่ยนรหัส/ปิดใช้งาน (ตามที่โมดูลรองรับ)
- [ ] **A02 Config hardening:** มี deployed config checklist (HTTPS/HSTS/cookies/CSP/origin/env presence/debug off) โดยไม่เปิดเผย secret
- [ ] **A03 Supply chain:** มี dependency scan จริง + สรุป severity/package/แผนจัดการ
- [ ] **A04 Crypto/secrets:** secret ไม่ leak ใน API/log/client; token/password/hash/encryption ใช้ตามมาตรฐาน; sensitive data at-rest/in-transit มีการป้องกันตามบริบท
- [ ] **A05 Injection/validation:** input validation + parameterized query/ORM safe usage + negative tests (malformed/oversized/invalid enum/SQLi/XSS payload samples)
- [ ] **A08/A09 Logging & alerting:** audit log สำหรับ action สำคัญ เขียนได้จริง/ตรวจสอบได้; alert สำหรับเหตุผิดปกติ; ไม่ log secret/PII เกินจำเป็น
- [ ] **A10 Exceptional conditions:** fail-safe, error ไม่ leak stack/SQL/secret, timeout/retry/idempotency มีขอบเขต
- [ ] **Evidence pack:** ทุกโมดูลมีผลทดสอบ/หลักฐานที่ trace กลับไป commit/env/date ได้

## 2) โมดูลในขอบเขต

| โมดูล | Repo/App | บทบาท | สถานะ OWASP L2 (2026-12-31) | Owner/Hand-off |
|---|---|---|---|---|
| Micro-Business-Suite (Core) | `00-PRODUCTS/Micro-Business-Suite` | บัญชีกลาง/SME, auth/2FA, invoice, webhooks, bridge | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/` |
| Micro-Business-Admin (MBA) | `00-PRODUCTS/Micro-Business-Admin` | ศูนย์คุม/License authority/MCP/admin | 🔄 In progress (L2 evidence ส่วนใหญ่ที่ OWARP) | `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/` |
| Micro-Business-FNB | `00-PRODUCTS/Micro-Business-FNB` | ร้านอาหาร/POS/bridge outbox | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-FNB/` |
| Micro-Business-Hotel | `00-PRODUCTS/Micro-Business-Hotel` | โรงแรม/bridge outbox | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel/` |
| Micro-Business-Pharmacy | `00-PRODUCTS/Micro-Business-Pharmacy` | ร้านขายยา/bridge outbox | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-Pharmacy/` |
| Micro-Business-Rental | `00-PRODUCTS/Micro-Business-Rental` | เช่า/bridge outbox | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/` |
| Micro-Business-Retail | `00-PRODUCTS/Micro-Business-Retail` | POS/bridge outbox | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-Retail/` |
| Micro-Business-Service | `00-PRODUCTS/Micro-Business-Service` | บริการ/bridge outbox | 🔄 In progress | `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/` |
| MBSuite.Dev | `00-PRODUCTS/MBSuite.Dev` | เว็บเอกสาร/public docs | ⏳ ยังไม่ประเมิน L2 เต็ม | `Developer-Team/qa-audit/` (devsite) |
| Micro-Business-Contracts | `00-PRODUCTS/Micro-Business-Contracts` | สัญญา/เอกสารกลาง | ⏳ เอกสาร/สัญญา (ไม่ใช่ runtime app หลัก) | `Developer-Team/` |

## 3) สถานะหลักฐานที่ทราบแล้ว (2026-12-31)

### ผ่าน/มีหลักฐานแล้ว (local/harness/code evidence)
- Suite: TOTP replay/race fix + harness retest PASS (`200:1/401:14`, replay 401) — local disposable DB
- Suite: cross-company invoice edit 404 fix + harness PASS — local disposable DB
- Suite: bridge metadata allowed_events drift แก้แล้ว (test sync กับ contract) + harness รวม **20/20 PASS** (local disposable DB, 2026-12-31)
- 6 โมดูล outbox (FNB/Retail/Service/Rental/Hotel/Pharmacy): idempotency key namespace + company-mismatch reject แก้ในโค้ด + typecheck PASS + **E2E runtime PASS** (local Docker, real code path, dummy hub; หลักฐานในโฟลเดอร์ audit แต่ละโมดูล) — ยังไม่ใช่ HTTP endpoint เต็ม/production flow
- MBA: OWARP evidence L2 บางส่วน (A01/A07 matrix/results, A03 scan, A02/A08/A09/A10 partial, MCP content-type hardening, audit log evidence) ตาม `OWARP/HANDOFF-2026-12-31-OWASP-L2.md`

### ยังไม่ผ่าน/ยังค้าง (ห้าม claim L2)
- Idempotency cross-company 6 โมดูล: E2E runtime function-level PASS แล้ว แต่ยังขาด **HTTP endpoint เต็ม/production flow** ต่อโมดูล
- Suite migration `user_totp_used_steps` ยังไม่ apply ใน env เป้าหมาย (ต้องรายงาน/อนุมัติ+TOTP) — REPORT อยู่ที่ `AUDIT-Micro-Business-Admin/REPORTS/REPORT-2026-12-31-suite-totp-used-steps-migration-request.md`
- MBA L2 ค้าง: L2-3.1 deployed config checklist (มีหลักฐานเบื้องต้น 2026-12-31, ยังไม่ full sign-off), L2-1.1 SAFE-PROD probes, L2-1.2 role matrix, L2-2.3 audit viewer leak review, fail-open audit log decision, production verification หลัง deploy
- Production/Neon verification ส่วนใหญ่ยังไม่ทำ
- ทุกโมดูลยังไม่มี evidence pack ครบทุกหมวด A01-A10
- MBSuite.Dev / Contracts ยังไม่ประเมิน L2 เต็ม

## 4) Checklist มาตรฐานต่อโมดูล (ต้องทำแยกโมดูล)

ทุกโมดูลต้องมีไฟล์หลักฐานในโฟลเดอร์ audit ของโมดูลเอง:

- [ ] **A01 Access control matrix** (role × endpoint/page × action × expected status)
- [ ] **A07 Auth/session tests** (login fail/success, logout, expired/invalidated session, step-up ถ้ามี)
- [ ] **Tenant isolation tests** (ข้ามบริษัท/ร้าน/สาขา ไม่ได้)
- [ ] **A05 Input validation/negative tests** (malformed/oversized/invalid enum/ID)
- [ ] **A03 Dependency scan** (ผลจริง + plan)
- [ ] **A02 Config checklist** (env presence, secure cookies, CORS/origin, headers) — ไม่ใส่ secret
- [ ] **A08/A09 Audit/log/alert** (action สำคัญ log ได้จริง, ไม่ leak secret)
- [ ] **A10 Error handling** (fail-safe, no stack/SQL/secret leak)
- [ ] **Evidence**: วันที่, env, commit hash, ขั้นตอน, ผล, screenshot/log ที่จำเป็น
- [ ] **DoD**: typecheck/lint/test/build ที่เกี่ยวข้อง + UAT browser จริงสำหรับ flow ที่แตะ + อัปเดตเอกสาร

## 5) กฎการทำงาน (บังคับ)

- แยกงานรายโมดูล ทำและเก็บหลักฐานแยกกัน
- ถ้าต้องปรับปรุง/แก้ไข DB (schema/index/constraint/migration/data fix): **ส่ง REPORT มาที่ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS` เท่านั้น**
- ห้าม push/deploy/แตะ Neon/Prod DB โดยไม่มีอนุมัติ+TOTP
- ห้าม UPDATE/DELETE `_prisma_migrations`
- ห้าม log/เขียนเอกสารด้วย secret, license key เต็ม, recovery code, TOTP, connection string
- ห้าม claim “ผ่าน OWASP Level 2 ทั้งระบบ” จนกว่าจะมี evidence pack ครบทุกโมดูลตาม checklist นี้

## 6) แผน dispatch ล่าสุด

- ดู `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/HANDOFF-2026-12-31-module-dispatch-and-db-report-rule.md`
- Suite DB migration request: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS/REPORT-2026-12-31-suite-totp-used-steps-migration-request.md`

## 7) สถานะรอบล่าสุด
- ดู `Developer-Team/qa-audit/OWASP-L2-STATUS-2026-12-31-items1-5.md`

## 8) คำจำกัดความสถานะ

- ✅ ผ่าน (มีหลักฐานครบตามเกณฑ์ข้อที่ระบุ)
- 🔄 กำลังดำเนินการ/มีบางหลักฐาน
- ⏳ ยังไม่เริ่ม/ยังไม่ประเมิน
- ❌ ไม่ผ่าน/มี blocker

## 8) OWASP Top 10:2025 — แผนคุมทั้งระบบ (A01-A10)

| OWASP 2025 | เป้าหมายควบคุมขั้นต่ำ (Level 2) | หลักฐานที่ต้องมีต่อโมดูล | สถานะรวม (2026-12-31) |
|---|---|---|---|
| A01 Broken Access Control | deny-by-default, role/tenant check ทุก endpoint/page/action, ไม่มี IDOR/cross-tenant | access matrix + negative tests (401/403) + cross-company tests | 🔄 |
| A02 Security Misconfiguration | secure headers/cookies/CORS/origin, env ครบ, debug ปิด, config drift ถูกตรวจ | deployed config checklist + code/config evidence | 🔄 |
| A03 Software Supply Chain Failures | dependency scan จริง, lockfile ควบคุม, มีแผนแก้ vuln | scan report + remediation/acceptance note | 🔄 (MBA scan มีแล้ว) |
| A04 Cryptographic Failures | secret ไม่ leak, password hash/token/encryption ถูกต้อง, TLS/secret handling ชัด | code review + config check + redacted evidence | 🔄 |
| A05 Injection | validation + parameterized query/ORM safe, output encoding ตามบริบท | endpoint validation table + negative tests | 🔄 |
| A06 Insecure Design | threat model/abuse cases/step-up/recovery/approval ตามความเสี่ยง | threat model + decision/residual risk | 🔄 |
| A07 Authentication Failures | session lifecycle ถูกต้อง, brute-force/rate-limit, MFA/step-up ตาม policy | auth test results + screenshots/logs | 🔄 |
| A08 Software or Data Integrity Failures | audit trail สำหรับ action สำคัญ, ป้องกัน tamper/replay/idempotency | audit event matrix + mutation tests | 🔄 |
| A09 Security Logging & Alerting Failures | log เหตุการณ์สำคัญ, alert ผิดปกติ, ไม่ log secret | log samples (redacted) + alert test | 🔄 |
| A10 Mishandling of Exceptional Conditions | fail-safe, error ไม่ leak, timeout/retry จำกัด, ไม่ crash แบบเปิดช่องโหว่ | error-handling matrix + negative tests | 🔄 |

> หมายเหตุ: ชื่อหมวดใช้ตาม OWASP Top 10:2025 ที่ทีมอ้างอิงในแผน MBA (`A03 Software Supply Chain Failures`, `A10 Mishandling of Exceptional Conditions`). หาก owner กำหนด wording ทางการเวอร์ชัน final ต่างออกไป ให้ปรับชื่อหมวดในเอกสารนี้ให้ตรงโดยไม่เปลี่ยนเจตนา control.
