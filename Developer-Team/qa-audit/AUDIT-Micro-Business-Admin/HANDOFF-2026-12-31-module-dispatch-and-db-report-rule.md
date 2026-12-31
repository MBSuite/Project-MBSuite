# HANDOFF — MBA: แยกงานส่งแต่ละโมดูล + กฎส่ง DB report (2026-12-31)

## บริบท
- อ่านอ้างอิงก่อนทำงาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/` และ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/OWARP/`
- แผน/สถานะหลัก: `PLANS/2026-12-31-owasp-top10-2025-hardening-plan.md`, `OWARP/LEVEL2-READINESS-PLAN-2026-12-31.md`, `OWARP/HANDOFF-2026-12-31-OWASP-L2.md`

## กฎบังคับ (ส่งงานแยกโมดูล)
- งานแก้โค้ด/ทดสอบ แยกเป็นของแต่ละโมดูล ทำแยกกัน ไม่รวมก้อน
- **ถ้าโมดูลใดต้องการปรับปรุงหรือแก้ไข DB (schema/index/constraint/migration/data fix บน DB): ให้ส่ง REPORT มาที่ `/home/neon13/workspaces/employee1/MBSuite/Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS` เท่านั้น**
- REPORT ต้องระบุ: โมดูล, ปัญหา, SQL/DDL ที่เสนอ, ผลกระทบ, rollback, env เป้าหมาย, ว่าต้องอนุมัติ+TOTP หรือไม่
- ห้ามโมดูลแตะ Neon/Prod DB เอง; ห้าม UPDATE/DELETE `_prisma_migrations`

## งานที่ส่งออกไปแล้ว (handoff แยกโมดูล)
- FNB: `Developer-Team/qa-audit/AUDIT-Micro-Business-FNB/HANDOFF-2026-12-31-idempotency-retest.md`
- Retail: `Developer-Team/qa-audit/AUDIT-Micro-Business-Retail/HANDOFF-2026-12-31-idempotency-retest.md`
- Service: `Developer-Team/qa-audit/AUDIT-Micro-Business-Service/HANDOFF-2026-12-31-idempotency-retest.md`
- Rental: `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/HANDOFF-2026-12-31-idempotency-retest.md`
- Hotel: `Developer-Team/qa-audit/AUDIT-Micro-Business-Hotel/HANDOFF-2026-12-31-idempotency-retest.md`
- Pharmacy: `Developer-Team/qa-audit/AUDIT-Micro-Business-Pharmacy/HANDOFF-2026-12-31-idempotency-retest.md`
- Suite: `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/HANDOFF-2026-12-31-security-retest-and-db-report.md`

## สถานะรวมที่เกี่ยวข้อง (local evidence)
- TOTP replay/race (Suite): code fixed + harness retest PASS (`200:1/401:14`, replay 401) แต่ต้อง apply migration `user_totp_used_steps` ใน env เป้าหมายผ่านรายงาน/อนุมัติ
- Cross-company invoice edit 404 (Suite): harness PASS หลังแก้ root cause (`loading.tsx`)
- Suite bridge metadata allowed_events drift: test sync แล้ว (`5213075`), harness รวม 20/20 PASS (local disposable DB)
- Idempotency cross-company (FNB/Retail/Service/Rental/Hotel/Pharmacy): code fixed + typecheck PASS + DB-level retest simulation PASS (local Docker, BEGIN/ROLLBACK; evidence ในโฟลเดอร์แต่ละโมดูล) — ยังไม่ใช่ full E2E runtime
- ภาพรวม OWASP L2 ทั้งระบบ: `Developer-Team/qa-audit/OWASP-LEVEL2-SYSTEM-OVERVIEW.md`

## งาน MBA ที่ยังค้าง (ตาม OWARP/PLANS)
- L2-3.1 Deployed config checklist (owner action)
- L2-1.1 SAFE-PROD probes ที่เหลือ (read-only)
- L2-1.2 Role matrix admin vs superadmin (local/staging)
- L2-2.3 Console audit viewer leak review
- A03 dev-chain remediation decision (accepted ชั่วคราว)
- Fail-open audit log decision (`lib/audit-log.ts`)
- Production verification หลัง deploy
