# INDEX — BMSuite Dev Queue

อัปเดต: 2026-12-16

## อ่านอันไหน (ลำดับ)
1. **สถานะปัจจุบัน:** `Developer-Team/dev-queue/STATUS-2026-12-14.md` (สั้น — เหลือสถานะ + งานเปิด)
2. **งานค้างจริง (source of truth):** `Developer-Team/dev-queue/PLAN-2026-12-13.md` (เฉพาะงานที่ยังเปิด)
3. **บอร์ดงาน active:** `Developer-Team/ASSIGNMENT-BOARD.md`
4. **G0-4 harness / forced-state:** `Developer-Team/dev-queue/g0-4/README.md`, `Developer-Team/dev-queue/g0-4/FORCED-STATE-RUNBOOK.md`
5. **แผน Kiro (spec อ้างอิง):**
   - `Developer-Team/dev-queue/2026-12-13-PLAN-KIRO-Quota-Enforce-Audit.md`
   - `Developer-Team/dev-queue/2026-12-13-PLAN-KIRO-Offline-Backup-Mode.md`

## ของที่ archive แล้ว (ไม่ต้องอ่านซ้ำ / ห้ามทำซ้ำ)
- **งานที่ปิด 2026-12-16:** `Developer-Team/_archive/2026-12-16-closed-work/` (snapshot PLAN/STATUS เดิม + VERIFIED-FACTS + ภาพ QA deployed)
- `Developer-Team/_archive/2026-12-10_12-legacy/` (tasks/reports/exec orders/QA reports/snapshots เก่า)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/_archive/2026-12-10_13-legacy/` (บันทึกประชุม/แผนเก่า)
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/_archive/SECURITY-AUDIT-2026-12-16.md` (audit ของธาร)

## กติกา
- ห้าม push/deploy/login Vercel/แตะ prod DB/แตะ secrets โดยพลการ (TOTP สำหรับงานทำลายระบบ)
- ตรวจ UX ต้องคลิกจริง
- งานเสร็จเมื่อโค้ด+ตรวจ+เอกสารตรงกัน แล้ว commit ก่อนส่งงาน
- งานปิดแล้วต้องย้ายเข้า `_archive/` หรือสรุปใน STATUS ทันที
