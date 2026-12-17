# TASK CARD

## Task ID
- ID: TASK-DEV-001
- Date: 2026-12-10
- Assigned by: ฌอน (PM)
- Assignee: Iceman หรือ Flint (เลือก 1 คน) / Nemotron ช่วยอ่านอ้างอิงได้ แต่ห้ามแก้ไฟล์
- Priority: P0
- Status: ASSIGNED (เอกสารเท่านั้น)

## Objective (ชัดเจน 1 เรื่อง)
จัดทำ “Discovery Question Pack” สำหรับลูกค้าต่างประเทศ (กรณีแรก: ลาว) เพื่อให้พี่ฆังใช้เก็บข้อมูลก่อนล็อกสถาปัตยกรรม/ราคา/SLA โดยไม่เดา.

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน:
  - `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`
- โฟลเดอร์ที่อนุญาตให้เขียน:
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/`
- ไฟล์ที่อนุญาตให้แก้/สร้าง (ระบุรายไฟล์):
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-001-discovery-question-pack.md` (สร้างใหม่เท่านั้น)

## Out of Scope (ห้ามทำ)
- ห้ามแก้/สร้างไฟล์นอกโฟลเดอร์ `Developer-Team/reports/`
- ห้ามแก้โค้ดใน `00-PRODUCTS/` ทุกโปรเจกต์
- ห้ามแตะ TH-Main / production DB / env จริง / secret
- ห้าม commit / push / deploy / login Vercel
- ห้ามเดาคำตอบแทนลูกค้า (ให้ทำเป็นคำถาม + ช่องข้อมูลที่ต้องเก็บ)

## Inputs / References
- `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-10-สรุปประชุม-เตรียม-NotebookLM-ปรับพรีเซนต์.md`
- `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-10-แผนปรับโครงสร้าง-MBSuite-INTL-Offline-Data-Separation.md`
- `~/workspace/services/next/MBSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/2026-12-10-PM-มอบหมายงาน-Dev-Team.md`

## Deliverables
ไฟล์รายงานเดียว: `reports/TASK-DEV-001-discovery-question-pack.md` ที่มีหัวข้อดังนี้
1. ข้อมูลธุรกิจ/สาขา (จำนวนสาขา, POS ต่อสาขา, โต 1-3 ปี)
2. โครงสร้างพื้นฐานหน้างาน (ไฟ/เน็ต/LAN/UPS/อุปกรณ์)
3. รูปแบบการขายเมื่อออฟไลน์ (ใครขาย, ขั้นตอน, ใบเสร็จ, สต็อก)
4. Sync (ความถี่, หน้าต่างเวลา, ข้อมูลที่ต้องขึ้นศูนย์กลาง, ผู้มีสิทธิ์ดู)
5. Data residency/compliance (เก็บข้อมูลที่ไหนได้/ไม่ได้, in-country/on-prem)
6. ภาษีประเทศปลายทาง (VAT/หัก ณ ที่จ่าย/รูปแบบเอกสาร/รายงาน/ผู้ยืนยันกติกา)
7. ภาษา/สกุลเงิน/หน่วย
8. Support/SLA ที่ต้องการ (เวลาทำการ/24x7/P1-P4/RPO/RTO ที่ธุรกิจยอมรับ)
9. ราคา/ฮาร์ดแวร์ (ใครจัดซื้อ, จำนวนจุดติดตั้ง, UPS, rollout หน้างาน)
10. รายการ “ต้องยืนยันก่อน implement” (unknowns)

## Acceptance Criteria / DoD
- [ ] คำถามครอบคลุม 10 หัวข้อข้างต้น
- [ ] ทุกหัวข้อระบุ “ทำไมต้องถาม” สั้น ๆ
- [ ] ไม่มีการเดาคำตอบ/ไม่มีการระบุตัวเลข SLA/RTO/RPO เป็นข้อสรุป
- [ ] ระบุชัดว่ากรอบนี้คือ INTL และลาวเป็นกรณีแรก
- [ ] ส่งไฟล์ใน path ที่กำหนดเท่านั้น

## Risks / Notes
- ถ้าข้อมูล discovery ไม่ครบ จะล็อกสถาปัตยกรรม/ราคา/สัญญาไม่ได้

## Review
- Reviewer: ฌอน + อัล
- Review result: pending