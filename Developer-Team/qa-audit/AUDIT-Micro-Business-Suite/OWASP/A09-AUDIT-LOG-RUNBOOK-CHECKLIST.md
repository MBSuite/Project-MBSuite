# A09 Central Audit Log — Runbook / Checklist ปิดงาน

วันที่อัปเดต: 2026-12-31  
ขอบเขต: Core (`00-PRODUCTS/Micro-Business-Suite`) + เอกสาร QA โฟลเดอร์นี้  
สถานะ: **Code foundation พร้อม (local commits) / DB migration รันแล้ว / e2e local ผ่านบางส่วน / รอ deploy+e2e บน deployed**

## 1) สิ่งที่ทำแล้ว (หลักฐาน)

### Code (local commits, ไม่ push)
- `ff6bf4d` `feat(security): add central audit log foundation`
- `37f487b` `feat(security): extend audit log to bridge links and add read API`
- `a23aad5` `feat(security): wire audit logs for admin and settings mutations`
- `1ef147b` `feat(security): add audit log UI and wire google-sync action`
- `4da766f` `chore(security): add dry-run audit log retention cleanup script`

### DB (MBA ดำเนินการ)
- `migrations/add_audit_logs_table.sql` รันบน Neon สำเร็จ (2026-12-31, มีอนุมัติ+TOTP)
- หลักฐาน: `../NOTE-FROM-MBA-2026-12-31-migration-applied.md`

### E2E local (2026-12-31)
- login สำเร็จ -> `auth.login` บันทึก
- logout -> `auth.logout` บันทึก
- เปิด `/api/admin/audit-logs?limit=5` เห็นแถวจริง
- หน้า `/admin/audit-logs` แสดงข้อมูลจริง
- หลักฐาน: `../screenshots/_evidence__audit-logs-api-local-2026-12-31.png`, `../screenshots/_evidence__admin-audit-logs-ui-local-2026-12-31.png`

## 2) Coverage ปัจจุบัน (wired)

- `auth.login` success/fail/denied
- `auth.logout` success
- `bridge.admin_license` denied / `bridge.admin_license.verify` success|fail
- `bridge.link.code.create`
- `bridge.link.claim`
- `bridge.link.revoke`
- `admin.customers.create`
- `admin.customers.delete`
- `admin.backup.export` denied (authz)
- `admin.restore.validate`
- `admin.modules.update`
- `admin.plugins.change`
- `settings.update`
- `admin.google_sync.run`

ช่องทางดู:
- API: `GET /api/admin/audit-logs` (admin-only)
- UI: `/admin/audit-logs`

## 3) Checklist ปิดงาน

### A. Code/Config (Core)
- [x] มี migration ตาราง `audit_logs` + indexes
- [x] มี `lib/audit-log.ts` (best-effort, ไม่เก็บ secret/password)
- [x] wire event สำคัญ (auth/admin/bridge/config)
- [x] มี read API + admin UI
- [x] มี retention cleanup script (dry-run default)
- [ ] wire event mutation ที่เหลือ (ถ้าพบเพิ่ม): admin customer PATCH, ทุก admin write endpoint ใหม่, export/download สำเร็จแบบเต็ม, support-sensitive actions
- [ ] เพิ่มการกรอง/ค้นหาใน UI (ช่วงเวลา/actor/company/result) ตามความจำเป็น
- [ ] กำหนด standard meta schema ต่อ action (ไม่ใส่ PII/secret เกินจำเป็น)

### B. DB/Migration (MBA/Owner)
- [x] รัน `add_audit_logs_table.sql` บน Neon
- [ ] ยืนยัน env อื่นที่ใช้งาน (ถ้ามี) ได้รัน migration เดียวกัน
- [ ] กำหนด retention policy ที่อนุมัติ (เช่น 365 วัน) และรอบล้างข้อมูล

### C. Deploy/E2E (Owner/Core)
- [ ] push/deploy โค้ดที่มี audit log ขึ้น env เป้าหมาย (ตามกฎ owner/TOTP)
- [ ] ทดสอบ login สำเร็จ/ล้มเหลวบน deployed แล้วเห็นแถวใน `audit_logs`
- [ ] ทดสอบ logout บน deployed แล้วเห็นแถวใน `audit_logs`
- [ ] ทดสอบ admin-license verify/denied (ใช้ token จริงตาม流程ที่อนุมัติ) แล้วเห็นแถว
- [ ] ทดสอบ bridge link code/claim/revoke แล้วเห็นแถว
- [ ] ทดสอบ `/api/admin/audit-logs` และ `/admin/audit-logs` บน deployed (admin only)
- [ ] ทดสอบ intl-sync push flow ที่อนุมัติ (ถ้าอยู่ใน scope A09 monitoring)

### D. Security/PDPA/SOC
- [ ] ยืนยันไม่ log secret/token/password/ข้อมูลอ่อนไหวเกินจำเป็น
- [ ] ทบทวนสิทธิ์เข้าถึง audit logs (admin-only, least privilege)
- [ ] ตั้ง alerting/monitoring (login fail spike, unauthorized admin-license, revoke/delete events)
- [ ] ตั้ง retention + access review + backup/restore evidence
- [ ] บันทึก runbook นี้ใน evidence pack สำหรับ SOC/PDPA

## 4) วิธีตรวจรับ (ขั้นต่ำ)

1. Deploy code ชุด A09
2. Login/logout จริงบน deployed
3. เปิด `/admin/audit-logs` และยืนยันเห็น `auth.login`/`auth.logout` ล่าสุด
4. ทำ action admin 1 รายการ (เช่น เปลี่ยน settings/modules) และยืนยันมี log
5. เก็บ screenshot + เวลา + บัญชีที่ใช้ทดสอบ (ไม่ใส่ secret)

## 5) คำสั่ง/ไฟล์ที่เกี่ยวข้อง

- Migration: `migrations/add_audit_logs_table.sql`
- Writer: `lib/audit-log.ts`
- Read API: `app/api/admin/audit-logs/route.ts`
- UI: `app/admin/audit-logs/page.tsx`
- Cleanup (dry-run): `node scripts/cleanup-audit-logs.mjs` (ลบจริงต้อง `AUDIT_LOG_CLEANUP_APPLY=1` + อนุมัติ)

## 6) ข้อจำกัด/หมายเหตุ
- ห้ามแตะ DB production โดยตรงจาก Core; ใช้ MBA/owner flow
- ห้าม push/deploy โดยไม่มีคำสั่ง/อนุมัติ
- Audit log เป็น best-effort (ไม่ทำให้ flow หลักล้ม) — ต้องมี monitoring กรณี insert fail
