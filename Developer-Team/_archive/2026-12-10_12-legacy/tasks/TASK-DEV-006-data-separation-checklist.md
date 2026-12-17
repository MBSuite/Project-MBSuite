# TASK CARD

## Task ID
- ID: TASK-DEV-006
- Date: 2026-12-10
- Assigned by: ฌอน (PM)
- Assignee: Iceman หรือ Flint (เลือก 1 คน)
- Priority: P0
- Status: ASSIGNED (เอกสาร/checklist เท่านั้น — ยังไม่ implement)

## Objective (ชัดเจน 1 เรื่อง)
จัดทำ checklist ส่งมอบลูกค้าต่างประเทศรายใหม่ (INTL-New) เพื่อรับประกันว่าไม่มีข้อมูลลูกค้าเดิม (TH-Main) ปนไป.

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน:
  - `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`
  - `~/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite/` (อ่านอย่างเดียว: .env.example, backup scripts, docker-compose)
  - `~/workspace/services/next/MBSuite/05-SECRETS/` (อ่านได้เฉพาะชื่อไฟล์/README/LOCATIONS/MANIFEST/INVENTORY; **ห้ามเปิดค่า env จริง**)
- โฟลเดอร์ที่อนุญาตให้เขียน:
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/`
- ไฟล์ที่อนุญาตให้แก้/สร้าง (ระบุรายไฟล์):
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-006-data-separation-checklist.md` (สร้างใหม่เท่านั้น)

## Out of Scope (ห้ามทำ)
- ห้ามเปิด/คัดลอกค่าในไฟล์ env จริง (`.env`, `.env.local`, backup env files)
- ห้ามแก้โค้ด/แก้ env/แก้ DB/รันคำสั่งเปลี่ยนข้อมูล
- ห้าม commit / push / deploy

## Inputs / References
- Genesis plan ข้อ 3,5,10,14
- `05-SECRETS/README.md`, `05-SECRETS/LOCATIONS.md`, `05-SECRETS/ENV-INVENTORY.md` (ชื่อ/metadata เท่านั้น)
- `00-PRODUCTS/Micro-Business-Suite/scripts/auto-backup.mjs`

## Deliverables (ต้องมีในรายงาน)
1. Checklist ก่อนสร้างระบบใหม่ (แยก DB/env/Drive/secret/license/admin)
2. Checklist ห้ามทำ (no dump restore/copy/no shared secret/no shared Drive)
3. Checklist พิสูจน์ก่อนส่งมอบ (query/ตรวจปลายทางแบบ masked, evidence ที่ต้องเก็บ)
4. Checklist หลังส่งมอบ (monitoring, backup destination verification, access review)
5. RACI เล็ก ๆ (พี่ฆัง/ฌอน/อัล/Dev ใครทำอะไร)
6. ช่องว่างข้อมูลที่ต้องยืนยัน

## Acceptance Criteria / DoD
- [ ] checklist เป็น pass/fail ชัดเจน
- [ ] ไม่มีค่า secret หลุด
- [ ] ครอบคลุม DB, env, backup, Drive, admin account, restore/dump, logs/artifacts
- [ ] ส่งไฟล์ใน path ที่กำหนดเท่านั้น

## Review
- Reviewer: ฌอน + อัล
- Review result: pending