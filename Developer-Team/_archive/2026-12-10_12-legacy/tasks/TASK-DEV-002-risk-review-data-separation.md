# TASK CARD

## Task ID
- ID: TASK-DEV-002
- Date: 2026-12-10
- Assigned by: ฌอน (PM)
- Assignee: Nemotron (อ่าน/สรุปเท่านั้น) + ธาร (security read-only review) — **ห้ามแก้โค้ด**
- Priority: P0
- Status: ASSIGNED (read-only review)

## Objective (ชัดเจน 1 เรื่อง)
ทำ Risk Review เรื่อง “แยกข้อมูลลูกค้าเดิมออกจากลูกค้าใหม่ (INTL/ลาวกรณีแรก)” โดยอ้างอิงหลักฐานจากโค้ด/สคริปต์/เอกสารที่มีอยู่ เพื่อป้องกัน data leakage.

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน:
  - `~/workspace/services/next/MBSuite/00-PRODUCTS/` (อ่านอย่างเดียว)
  - `~/workspace/services/next/MBSuite/01-DOCS/`
  - `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`
- โฟลเดอร์ที่อนุญาตให้เขียน:
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/`
- ไฟล์ที่อนุญาตให้แก้/สร้าง (ระบุรายไฟล์):
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-002-risk-review-data-separation.md` (สร้างใหม่เท่านั้น)

## Out of Scope (ห้ามทำ)
- ห้ามแก้โค้ด/แก้ config/แก้ DB/แก้ env ใด ๆ
- ห้ามรันคำสั่งที่เปลี่ยนแปลงข้อมูล (no write operations)
- ห้าม commit / push / deploy
- ห้ามเปิดเผยค่า secret ในรายงาน

## Inputs / References (ขั้นต่ำที่ต้องตรวจ)
- `00-PRODUCTS/Micro-Business-Suite/lib/db.ts`
- `00-PRODUCTS/Micro-Business-Suite/docker-compose.yml`
- `00-PRODUCTS/Micro-Business-Suite/scripts/auto-backup.mjs`
- `00-PRODUCTS/Micro-Business-Suite/scripts/backup-prod.mjs`
- `00-PRODUCTS/Micro-Business-Suite/.env.example`
- `00-PRODUCTS/Micro-Business-FNB/.env.example`
- `00-PRODUCTS/Micro-Business-Pharmacy/.env.example`
- Genesis plan: `2026-12-10-แผนปรับโครงสร้าง-MBSuite-INTL-Offline-Data-Separation.md`

## Deliverables
รายงาน `reports/TASK-DEV-002-risk-review-data-separation.md` ต้องมี:
1. Risk Register (ID, ความเสี่ยง, ผลกระทบ, โอกาส, หลักฐานอ้างอิงไฟล์/บรรทัด)
2. Data Flow ที่เสี่ยงรั่ว (DB, backup, Drive, env, restore, logs)
3. Controls ที่ต้องมีใน Phase 1 (ก่อนส่งมอบลูกค้าใหม่)
4. Checklist พิสูจน์ก่อนส่งมอบ (pass/fail ได้)
5. Unknowns ที่ต้องยืนยันจากพี่ฆัง/ลูกค้า

## Acceptance Criteria / DoD
- [ ] ทุกข้อเสี่ยงมีหลักฐานอ้างอิง (path ไฟล์)
- [ ] ไม่มีค่า secret ในรายงาน
- [ ] แยกชัด TH-Main vs INTL-New
- [ ] ไม่เสนอการลงมือแก้โค้ดนอก scope; เสนอเป็น control/แผน

## Risks / Notes
- รายงานนี้เป็น input ให้ PM แตก WP3 task cards ระดับไฟล์

## Review
- Reviewer: ฌอน + อัล
- Review result: pending