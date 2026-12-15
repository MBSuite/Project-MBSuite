# Developer Team Workspace

โฟลเดอร์กลางสำหรับงานทีม Dev (BMSuite) — ใช้ร่วมกับโฟลเดอร์ประชุม Genesis

## อ่านก่อน (ลำดับ)
1. `Developer-Team/dev-queue/STATUS-2026-12-14.md` — สถานะล่าสุด
2. `Developer-Team/dev-queue/PLAN-2026-12-13.md` — งานค้างจริง (source of truth)
3. `Developer-Team/ASSIGNMENT-BOARD.md` — งาน active ตอนนี้
4. `Developer-Team/MODEL-ROSTER.md` — roster/กติกาชุด 1↔2

## โครงสร้าง
- `ASSIGNMENT-BOARD.md` — งาน active เท่านั้น
- `SCOPE.md` — ขอบเขต Dev Team
- `MODEL-ROSTER.md` — ทีม/การรับไม้ต่อ
- `tasks/` — **เฉพาะ task card ที่ยัง active** (ว่าง = ไม่มีค้าง)
- `reports/` — **เฉพาะ report ของงาน active** (ว่าง = เก็บ archive แล้ว)
- `dev-queue/` — แผน/สถานะ/ harness ที่ยังใช้งาน
- `specs/` — spec ที่ยังอ้างอิง
- `qa-audit/` — เครื่องมือ/ checklist QA (รายงานเก่าอยู่ใน `_archive/`)
- `templates/` — template
- `_archive/` — ประวัติถาวร (ห้ามนำมาเป็นงานค้างโดยไม่สร้าง task ใหม่)

## กติกากันงานวน (บังคับ)
- งานจบแล้ว **ต้องเก็บเข้า `_archive/` หรือสรุปปิดใน STATUS** ในรอบเดียวกัน
- ห้ามปล่อย task/report เก่าค้างใน `tasks/`/`reports/` หลังปิดงาน
- ห้าม push/deploy/แตะ prod DB/secrets โดยพลการ
