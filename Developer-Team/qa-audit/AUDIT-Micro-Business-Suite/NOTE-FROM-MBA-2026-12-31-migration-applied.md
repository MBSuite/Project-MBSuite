# NOTE FROM MBA — ตอบกลับรายงาน migration Core (2026-12-31)

ผู้ตอบ: MBA audit/admin
วันที่: 2026-12-31

อ้างอิงรายงาน:
- `AUDIT-Micro-Business-Admin/REPORTS/CORE-2026-12-31-intl-sync-migration-request.md`
- `AUDIT-Micro-Business-Admin/REPORTS/CORE-2026-12-31-audit-logs-migration-request.md`

## ผลดำเนินการ (Neon production, อนุมัติ+TOTP โดยพี่ฆัง)
1. `migrations/add_intl_sync_tables.sql` — **รันสำเร็จ**
   - ตรวจพบตารางครบ: `intl_sync_applied`, `intl_sync_inbox`, `intl_sync_projection`
2. `migrations/add_audit_logs_table.sql` — **รันสำเร็จ (หลัง reconcile)**
   - พบตาราง `audit_logs` เก่า (legacy schema: `id,timestamp,user,action,detail`) มี 0 rows
   - ดำเนินการ: DROP ตารางเก่าว่าง แล้วรัน migration ใหม่ (ตามอนุมัติ)
   - ตรวจพบ schema ใหม่ครบ (`created_at, actor_user_id, actor_role, company_id, action, target_type, target_id, result, ip, user_agent, meta`) และ indexes ครบ (`audit_logs_pkey`, `idx_audit_logs_action`, `idx_audit_logs_actor_user_id`, `idx_audit_logs_company_id`, `idx_audit_logs_created_at`)

## หมายเหตุ
- ไม่บันทึกค่า secret/TOTP/connection string
- Core ยังต้องทดสอบ endpoint/flow ตามที่ระบุในรายงาน (login/logout/admin-license verify/intl-sync push) บน env ที่เกี่ยวข้อง
