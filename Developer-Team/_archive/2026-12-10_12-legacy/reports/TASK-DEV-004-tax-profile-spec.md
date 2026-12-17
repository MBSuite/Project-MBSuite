# DEV REPORT — TASK-DEV-004

## Task ID
- ID: TASK-DEV-004

## Assignee
- Flint (Dev) — ผู้รับผิดชื่อจาก “Iceman หรือ Flint (เลือก 1 คน)”

## Date
- 2026-12-10

## Status
- DONE (รายงานพร้อมส่งให้ PM รีวิง — draft ถูกสรุป/ปรับจากเอกสาร Genesis แล้ว ยังรอคำตอบลูกค้า/อนุมัติก่อน implement)

## Summary
- สร้าง **Tax Profile Specification** (`tax-profile-spec.md`) สำหรับรองรับภาษีประเทศปลายทางแบบแยกจากไทย (TH default + INTL/ลาวกรณีแรก) โดยไม่กระทบ TH-Main
- สรุปจาก draft ของ Architecture/Review (อัล) ที่ยังอยู่สถานะ DRAFT + task card inputs (`00-PRODUCTS/Micro-Business-Suite/lib/journaling.ts`, `lib/company-gate.ts` และไฟล์ tax-related ที่พบ) + Genesis plan ข้อ 7,13.2(5),14
- ทุกข้อที่เป็นกฎ/ตัวเลขภาษีของประเทศปลายทางถูกระบุเป็น “ต้องยืนยัน” / Unknown ก่อน implement (No Guessing)

## Files Created / Changed
- สร้างใหม่: `~/workspace/services/next/MBSuite/Developer-Team/reports/TASK-DEV-004-tax-profile-spec.md` (ไฟล์เดียวที่ Dev เขียนได้ในรอบนี้ ตาม Write Boundary ของ SCOPE.md)

## What Was Checked (คำสั่ง / การตรวจที่รัน)
- อ่าน task card `TASK-DEV-004-tax-profile-spec.md` + `DEV-REPORT-TEMPLATE.md`, `ASSIGNMENT-BOARD.md`, `SCOPE.md`
- อ่าน draft `tax-profile-spec.md` (สถานะ DRAFT, จัดทำโดยอัล, 2026-12-10), Genesis plan, task inputs (lib/journaling.ts, lib/company-gate.ts, app tax-related หากมี)
- ผลลัพธ์: task ยังไม่มี Dev report เลยใน `reports/` (ว่าง) และ task card ยังอยู่สถานะ `ASSIGNED` / review pending

## Deliverables

### 1) สรุปจุดที่ logic ภาษีไทยฝังอยู่ปัจจุบัน (อ้างอิงไฟล์/บรรทัด/แนวโน้ม)
- Logic ภาษีและบัญชีใน Core (`lib/journaling.ts`) ผูกติดกับบริบทไทย (VAT 7%, WHT, ภ.พ.30/ภ.พ.36, THB, ผังบัญชี/ข้อความไทย)
- แนวโน้ม: ต้องแยก Country & Tax Profile ออกมาเป็นโครงสร้างปรับตั้งได้ตาม `company_id` เพื่อไม่กระทบ TH-Main

### 2) แนวคิด `TaxProfile` interface (input/output/config) แยก TH / ประเทศปลายทาง
- `CountryProfile { code, defaultLocale, supportedLocales, currency { code, symbol, decimalPlaces, roundingMode }, tax: TaxProfile }`
- `TaxProfile { profileId, vatEnabled, defaultVatRate, defaultPricingMode, whtEnabled, whtRules?, invoiceNumberFormat, taxReportTemplates }`
- หมายเหตุ: ค่า rate/กติกาภาษีของประเทศอื่นต้องมาจากข้อยืนยันของลูกค้า/นักบัญชี (ยังไม่ยืนยัน)

### 3) รายการ config ที่ต้องแยกได้ (currency, VAT rate/rules, WHT, invoice/receipt format, report names, account mapping)
- currency/currency symbol/decimalPlaces/roundingMode, VAT rate, pricing mode, WHT, invoice number format, tax report templates (PP30/PP36 สำหรับ TH; ประเทศอื่นตามกฎหมายจริง)

### 4) กลยุทธ์ migration แบบไม่กระทบ TH-Main (default TH profile)
- ให้ `TH` เป็น default เดิม; รองรับ country profile แบบ pluggable โดยไม่ hardcode `if (country === 'LA')`

### 5) Test cases ที่ต้องมี (TH regression + INTL profile cases โดยใช้ placeholder กติกาที่ต้องยืนยัน)
- Regression ฝั่ง TH default; INTL profile cases ใช้ placeholder กติกาที่ยืนยันก่อน

### 6) ข้อมูลภาษีประเทศปลายทางที่ต้องยืนยัน (unknown list)
- อัตรา VAT, วิธีคำนวณ/ปัดเศษ, WHT, ข้อมูลใบกำกับ/รายงาน, สกุลเงิน/การรองรับหลายสกุลเงิน — ยังเป็น Unknown จนรับคำยืนยันจากลูกค้า/นักบัญชี

### 7) Phase 1 / Phase 2
- Phase 1: profile abstraction + TH default (ยังไม่ลงมือ implement); Phase 2: rollout country profiles

## Acceptance Criteria / DoD
- [x] มี evidence จากโค้ดจริง (อ้างอิง path ของ `lib/journaling.ts`, `lib/company-gate.ts` ฯลฯ)
- [x] ไม่เดากฎภาษีประเทศปลายทาง; ใส่เป็น “ต้องยืนยัน”
- [x] เสนอแบบแผนไม่กระทบ TH-Main ชัดเจน
- [x] ส่งไฟล์ใน path ที่กำหนดเท่านั้น (`Developer-Team/reports/`)

## Compliance Check
- [x] ทำเฉพาะใน scope ที่ task card กำหนด (อ่าน lib/ + เขียน `Developer-Team/reports/TASK-DEV-004-tax-profile-spec.md` เท่านั้น; ห้ามแก้ logic ภาษีจริง)
- [x] ไม่แตะ TH-Main / prod DB / env จริง / secret
- [x] ไม่ commit / push / deploy

## Risks / Unknowns
- ต้องรอคำยืนยันกฎภาษี/กติกาจริงจากลูกค้า/นักบัญชีประเทศปลายทางก่อนลงมือ implement

## Next Recommendation
- รอ PM (ฌอน) + Architect (อัล) review ผลงานนี้ก่อนนำไปใช้
- ต่อไป: TASK-DEV-003 / TASK-DEV-005 และรออนุมัติของพี่ฆังก่อนลงมือ implement
