# Decision Log — OWASP L2 (บันทึกคำตอบพี่ฆัง, ไม่ต้องถามซ้ำ)

วันที่บันทึก: 2026-12-31 (อัปเดตล่าสุดในรอบนี้)  
สถานะ: ใช้เป็นหลักฐานคำตัดสิน/คำตอบ

## คำตอบ/คำสั่งที่บันทึกแล้ว (ห้ามถามซ้ำ)

1. **Deploy**
   - พี่ฆังแจ้ง: “DEPLOY หมดแล้ว”
   - การตรวจ deployed (2026-12-31, curl headers):
     - MBA `https://micro-business-admin.vercel.app/login` มี CSP ใหม่ที่รวม `object-src 'none'; worker-src 'self' blob:` และ `x-vercel-id` ใหม่ ⇒ มีการ deploy แล้ว
     - แต่ยังเห็น `access-control-allow-origin: *` บน response (ต้องติดตาม/แก้ให้ได้ผลจริง)
     - Suite `https://micro-business-suite.vercel.app/login` มี CSP แบบ nonce/strict-dynamic (deployed)

2. **DB migration เป้าหมาย (user_totp_used_steps)**
   - พี่ฆังตอบ: “ยืนยัน”
   - บันทึกการปฏิบัติ: migration ถูก apply ไปที่ DB ตาม `00-PRODUCTS/Micro-Business-Admin/.env` ตามคำอนุมัติ+TOTP; ตาราง `user_totp_used_steps` มีอยู่จริงบน DB นั้น (ตรวจ read-only)
   - หมายเหตุเทคนิค: ต้องใช้ DB เป้าหมายเดียวกับที่ Suite ใช้งานจริงเมื่อ verify prod flow

3. **Audit log policy (MBA)**
   - ตัดสินใจ: **fail-closed เฉพาะ action วิกฤต** (license create/renew/revoke, admin user create/update/delete, security enroll/step-up, console alerts test)
   - โค้ดทำแล้ว (MBA `175fcd7`, local commit)
   - `mba_audit_log` พร้อมใช้งานบน DB ตาม MBA env (77 rows, schema พร้อม)

4. **A03**
   - ตัดสินใจ: **Remediate จริง** (ไม่ใช่ accepted risk)
   - สถานะปัจจุบัน: mysql2 high เป็น transitive ผ่าน prisma 7.x ใน 6 โมดูล; ทดลอง bump prisma 8.0.1 ใน FNB แล้ว revert เพราะ major risk
   - ข้อจำกัด: websearch แบบบิลลิ่งถูกบล็อก (402) ในรอบนี้; ใช้ข้อมูล audit local + advisory ที่สแกนได้

5. **CSP**
   - ตัดสินใจ: **ลด unsafe-inline แบบค่อยเป็นค่อยไป**
   - ขั้นแรกทำแล้วใน code: เพิ่ม `object-src 'none'`, `worker-src 'self' blob:` (MBA)

6. **CORS**
   - ตัดสินใจ: **allowlist**
   - โค้ดทำแล้วใน MBA proxy (same-origin + allowlist + env `CORS_ALLOWED_ORIGINS`)
   - แต่ deployed ยังเห็น `access-control-allow-origin: *` ⇒ ยังไม่ปิด

7. **Workflow DB**
   - พี่ฆังอนุมัติ: MBA แก้ DB ได้เมื่อจำเป็น แต่ต้อง **รายงาน + ขออนุมัติ + TOTP ก่อนลงมือ**; อ่าน/SELECT ได้ทันที; ห้ามใช้ process บล็อกงานแบบนิ่งเฉย

## แผนงานคงเหลือ + กำหนดส่ง (ห้ามถามซ้ำเรื่องแผนนี้ ให้ทำตาม)

| งาน | เจ้าของ | กำหนดส่ง | ผลส่งมอบ/หลักฐาน |
|---|---|---|---|
| A01/A07 role matrix + tenant isolation ครบ resource (FNB,Retail,Service,Rental,Hotel,Pharmacy) | AI Dev | 2027-01-02 | matrix + curl/script evidence ต่อโมดูล | **IN PROGRESS (smoke+code scan done 2026-12-31; residual: full endpoint runtime, CSRF token, rate-limit ทุก endpoint, Service role design)** |
| A01/A07 Suite/Admin deep checks (expired/invalidated session, CSRF/origin, rate limit) | AI Dev | 2027-01-03 | evidence + อัปเดต OWARP status |
| A09/A10 evidence pack (audit/log samples redacted, error-handling no leak, validation negatives) | AI Dev | 2027-01-02 | evidence files ต่อโมดูล/ระบบกลาง |
| A03 remediation plan + safe attempt (prisma/mysql2 path) | AI Dev | 2027-01-02 แผน, 2027-01-03 ทดลองแบบควบคุม | รายงาน + PR/commit local ถ้าปลอดภัย |
| Production verification + rollback checklist (TOTP flow/migration) | AI Dev เตรียมเอกสาร, Owner ยืนยัน runtime | 2027-01-01 checklist, 2027-01-03 verify | rollback SQL/steps + verification record |
| ปิด CORS `*` บน deployed ให้ตรง allowlist | AI Dev + Owner deploy/env | 2027-01-02 | header evidence หลัง deploy |
| Owner runtime sign-off (cookie flags login จริง, OAuth callback จริง, alert ถึงจริง, Vercel protection) | Owner + AI ช่วยตรวจ | 2027-01-03 | evidence/screenshots/notes |

## Rollback checklist (migration `user_totp_used_steps`)
- ก่อนเปลี่ยน: ยืนยัน env/DB เป้าหมาย, สำรอง schema/context, บันทึกเวลาทำ
- Rollback DB (ถ้าต้องย้อนและยอมรับให้ TOTP replay guard กลับไปพฤติกรรมเดิม):
  - `DROP INDEX IF EXISTS idx_user_totp_used_steps_used_at;`
  - `DROP TABLE IF EXISTS user_totp_used_steps;`
- Rollback code: revert commit ที่อ้างตารางนี้ (`29ac96d`/ชุดที่เกี่ยวข้อง) เฉพาะเมื่อจำเป็น
- เงื่อนไขใช้ rollback: migration ทำให้ login/2FA path error หรือกระทบผู้ใช้จริง
- ห้ามรัน rollback บน prod โดยไม่มีรายงาน + อนุมัติ + TOTP

## สิ่งที่ไม่ต้องถามซ้ำ
- การตัดสินใจ A/B/C/D/A03 policy ด้านบน
- ว่า MBA แก้ DB ได้ไหม (ได้ เมื่อรายงาน+อนุมัติ+TOTP)
- ว่า deploy แล้วหรือยัง (ผู้ใช้ยืนยัน deploy แล้ว; ให้ตรวจหลักฐาน headers แทนการถามซ้ำ)
