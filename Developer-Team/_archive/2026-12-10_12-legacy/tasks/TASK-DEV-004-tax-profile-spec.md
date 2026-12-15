# TASK CARD

## Task ID
- ID: TASK-DEV-004
- Date: 2026-12-10
- Assigned by: ฌอน (PM)
- Assignee: Iceman หรือ Flint (เลือก 1 คน)
- Priority: P0
- Status: ASSIGNED (เอกสาร/spec เท่านั้น — ยังไม่ implement)

## Objective (ชัดเจน 1 เรื่อง)
จัดทำ `tax-profile-spec.md` สำหรับรองรับภาษีประเทศปลายทางแบบแยกจากไทย (TH default, INTL/ลาวเป็นกรณีแรก) โดยไม่กระทบ TH-Main.

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน:
  - `~/workspace/services/next/BMSuite/เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/`
  - `~/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/lib/` (อ่านอย่างเดียว)
  - `~/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/app/` (อ่านอย่างเดียว เฉพาะจุดที่เกี่ยวกับ tax/report ถ้าจำเป็น)
- โฟลเดอร์ที่อนุญาตให้เขียน:
  - `~/workspace/services/next/BMSuite/Developer-Team/reports/`
- ไฟล์ที่อนุญาตให้แก้/สร้าง (ระบุรายไฟล์):
  - `~/workspace/services/next/BMSuite/Developer-Team/reports/TASK-DEV-004-tax-profile-spec.md` (สร้างใหม่เท่านั้น)

## Out of Scope (ห้ามทำ)
- ห้ามแก้โค้ด/แก้ logic ภาษีจริงใน `00-PRODUCTS/`
- ห้ามเดากฎภาษีประเทศปลายทาง (เช่น อัตรา VAT ลาว, WHT, รูปแบบรายงาน)
- ห้ามแตะ TH-Main/prod DB/env จริง/secret
- ห้าม commit / push / deploy

## Inputs / References
- Genesis plan ข้อ 7, 13.2(5), 14
- หลักฐานอ่านอย่างเดียว: `00-PRODUCTS/Micro-Business-Suite/lib/journaling.ts`, `lib/company-gate.ts` (และไฟล์ tax-related อื่นที่พบโดยระบุ path)

## Deliverables (ต้องมีในรายงาน)
1. สรุปจุดที่ logic ภาษีไทยฝังอยู่ปัจจุบัน (อ้างอิงไฟล์/บรรทัด/แนวโน้ม)
2. แนวคิด `TaxProfile` interface (input/output/config) แยก TH/ประเทศปลายทาง
3. รายการ config ที่ต้องแยกได้ (currency, VAT rate/rules, WHT, invoice/receipt format, report names, account mapping)
4. กลยุทธ์ migration แบบไม่กระทบ TH-Main (default TH profile)
5. Test cases ที่ต้องมี (TH regression + INTL profile cases โดยใช้ placeholder กติกาที่ต้องยืนยัน)
6. ข้อมูลภาษีประเทศปลายทางที่ต้องยืนยันจากลูกค้า/นักบัญชี (unknown list)
7. Phase 1 / Phase 2

## Acceptance Criteria / DoD
- [ ] มี evidence จากโค้ดจริง
- [ ] ไม่เดากฎภาษีประเทศปลายทาง; ใส่เป็น “ต้องยืนยัน”
- [ ] เสนอแบบแผนไม่กระทบ TH-Main ชัดเจน
- [ ] ส่งไฟล์ใน path ที่กำหนดเท่านั้น

## Review
- Reviewer: ฌอน + อัล
- Review result: pending