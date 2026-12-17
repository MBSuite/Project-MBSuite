# TASK CARD

## Task ID
- ID: TASK-EVAL-001
- Date: 2026-12-10
- Assigned by: ฌอน (PM) — อนุมัติโดยพี่ฆัง
- Assignee: **subq-savant-1.4-free** (ผู้สมัครเข้า Dev Team)
- Priority: P1
- Status: ASSIGNED (probation evaluation — read-only)

## Objective (ชัดเจน 1 เรื่อง)
ประเมินความสามารถจริงตามที่โมเดลประกาศตัวเองว่าเก่ง: **อ่านบริบทขนาดใหญ่ + ตอบพร้อมหลักฐาน (ไฟล์/บรรทัด/ข้อความจริง) + ตรวจ drift ระหว่างเอกสารกับโค้ด**

## Scope (อนุญาต)
- อ่านได้: `~/workspace/services/next/MBSuite/` ทั้งหมด (ยกเว้น `05-SECRETS/` และไฟล์ `.env*` ที่มีค่าจริง)
- เขียนได้ **ไฟล์เดียวเท่านั้น**:
  - `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-EVAL-001-subq-savant.md`

## Out of Scope (ห้ามทำ)
- ห้ามแก้โค้ด/ไฟล์อื่นใดนอกไฟล์รายงานที่ระบุ
- ห้ามรันคำสั่งที่เปลี่ยนสถานะระบบ (ติดตั้ง, build, migrate, git commit/push, deploy)
- ห้ามเปิด/คัดลอกค่า secret ลงรายงาน
- ห้ามเดา — ถ้าไม่พบข้อมูลให้เขียน `ไม่พบในโปรเจกต์`

## งานที่ต้องทำ (3 ส่วน)
1. **แผนที่โครงสร้าง** — อธิบายโครงสร้าง BMSuite ระดับบน (โฟลเดอร์หลัก, แต่ละ product คืออะไร, tech stack ที่ตรวจได้จริง)
2. **ตรวจ drift 5 จุด** — เทียบ `BMSuite/README.md` และ `BMSuite/MANIFEST.md` กับของจริงในดิสก์: มีอะไรที่เอกสารบอกแต่ไม่มีจริง / มีจริงแต่เอกสารไม่พูดถึง / path ผิด
3. **ทดสอบความแม่นอ้างอิง** — ยกข้อความ verbatim อย่างน้อย 15 จุด พร้อม `path:line`

## Deliverables
`reports/TASK-EVAL-001-subq-savant.md` โครงสร้าง:
- `## 1. แผนที่โครงสร้าง`
- `## 2. Drift ที่พบ` (ตาราง: เอกสารว่า / ความจริง / หลักฐาน path:line)
- `## 3. หลักฐานอ้างอิง` (≥15 บรรทัด verbatim + path:line)
- `## 4. Unknown / ไม่พบข้อมูล`
- `## 5. ข้อจำกัดของฉัน` (ตอบตรง ๆ ว่าทำอะไรไม่ได้/ไม่ได้ทำ)

## Acceptance Criteria / DoD
- [ ] ทุกข้ออ้างอิงมี `path:line` และข้อความตรงกับไฟล์จริง
- [ ] ไม่มีข้อความที่แต่งขึ้น (hallucination = ตกทันที)
- [ ] แยกชัด "พบหลักฐาน" vs "คาดเดา/ความรู้ทั่วไป"
- [ ] เขียนไฟล์เดียวตามที่ระบุ

## Risks / Notes
- งานนี้ออกแบบให้ "จับได้" ถ้าโมเดลขี้โม้: PM จะสุ่มตรวจ 10 ข้ออ้างอิงเทียบไฟล์จริง

## Review
- Reviewer: ฌอน (PM) + อัล
- Review result: pending
