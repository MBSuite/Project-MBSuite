# SCOPE (บังคับใช้ทุกงานในโฟลเดอร์นี้)

**Owner:** พี่ฆัง  
**PM:** ฌอน (OpenCode) — วางแผน/แตกงาน/รีวิวเท่านั้น (ไม่เขียนโค้ดโดยตรง)  
**Architecture/Review:** อัล (Antigravity)

## 1) เป้าหมายโครงการ (ตอนนี้)
วางแผนและเตรียมงานสำหรับระบบ **ลูกค้าต่างประเทศ (International/INTL)** โดยใช้ “ลาว” เป็นกรณีแรก/กรณีที่เจอจริง  
ปัญหาหลัก: เน็ต/ไฟไม่เสถียร, ต้องแยกข้อมูลลูกค้าเดิม 100%, ภาษีประเทศปลายทางต่างจากไทย, ราคาต้องแยกซอฟต์แวร์/ฮาร์ดแวร์/ติดตั้งรายสาขา

## 2) In Scope (สิ่งที่ทำได้ใน Developer-Team)
- งานเอกสาร/spec/review/checklist ตาม task card
- งานเขียน/แก้โค้ดเฉพาะ **task card ที่พี่ฆังอนุมัติแล้ว** (แยก Track A: Core Serial / Track B: UI 6 โมดูล Parallel)
- อ่านข้อมูลอ้างอิงจาก BMSuite เพื่อทำรายงาน
- สร้างไฟล์รายงานใน `Developer-Team/reports/` ตาม task card

> **เป้าหมายส่งมอบ 17/12/2026:** งานโค้ดและ UI ต้องเสร็จภายใน **14–15/12/2026** เพื่อให้ **อัล** ทำ Browser E2E Review (กรอกข้อมูล + คลิกจริง) วันที่ **15–16/12/2026** และเผื่อเวลาแก้ไขก่อนส่งมอบ (**สงวนโควต้าอัล** ช่วง 10–14/12)

## 3) Out of Scope (ห้ามทำ)
- ห้ามแก้โค้ด/ไฟล์ใด ๆ ใน `00-PRODUCTS/`, `01-DOCS/`, `02-SESSIONS/`, `03-REFERENCE/`, `04-ARTIFACTS/`, `05-SECRETS/`
- ห้ามแก้ไฟล์ใน `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/` (PM/อัลเท่านั้น)
- ห้ามแตะ TH-Main ที่ใช้งานจริง
- ห้ามแตะ production DB / ห้ามรันคำสั่งที่เปลี่ยนข้อมูล
- ห้ามเปิด/คัดลอกค่า secret ลงรายงาน
- ห้าม commit / push / deploy / login Vercel
- ห้ามเดา SLA/RTO/RPO/กฎภาษี/ข้อเท็จจริงที่ไม่มีหลักฐาน

## 4) Write Boundary (ขอบเขตเขียนไฟล์)
**Dev เขียนได้เฉพาะ:**
- `~/workspace/services/next/BMSuite/Developer-Team/reports/*` (ตามไฟล์ที่ task card ระบุ)

**นอกนั้นห้ามเขียน**

## 5) การส่งงาน
- ใช้ task card ใน `tasks/`
- ส่งรายงานตาม `templates/DEV-REPORT-TEMPLATE.md`
- ทุกข้ออ้างอิงต้องมี path หลักฐาน
- ถ้าเจอความไม่ชัด/ข้อมูลขาด ให้ระบุเป็น `Unknown/Blocked` ห้ามเดา

## 6) บทบาททีม (แบบ 2 ชุด: ชุด 1 Primary ↔ ชุด 2 Backup)
> ตารางจัดชุดและกติกาโควต้าฉบับเต็มอยู่ที่ `MODEL-ROSTER.md`
- **ฌอน (PM) ↔ อัล / Kiro:** ฌอนคุมคิวหลัก; **ช่วง 10–14/12 สงวนโควต้าอัล** ให้ Kiro + Seaglass ช่วยรับหน้างานก่อน เพื่อเก็บอัลไว้ทำ **Browser E2E Review วันที่ 15–16/12**
- **Devin + Cursor / Flint ↔ Iceman:** ชุดเขียนโค้ด Core/API/DB/Guard ตาม task card ที่พี่ฆังอนุมัติ
- **CodeBuddy CLI ↔ Trae:** ชุดปั่นหน้า UI Track B (6 โมดูล) — ทำขนานกับ Core ได้
- **ธาร ↔ Seaglass Alpha:** Read-only security audit + code-standard review — **ห้ามแก้โค้ด**
- **subq-savant / Muse Ember ↔ Seaglass Alpha / Nemotron:** อ่าน วิเคราะห์ วางแผนระดับไฟล์ และ Pre-digest หลักฐาน
- **ChatGPT, Grok Build, Qoder, Muse CLI (Probation ใช้งานจริง):** พี่ฆังอนุมัติให้นำมาเสริมชุด 2 ทันเดดไลน์ 14–15/12 — ต้องมี Auditor ตรวจ diff ทุกครั้งก่อนนับจบงาน

> แก้ล่าสุด 2026-12-10: พี่ฆังสลับบทบาท — Devin + Cursor เป็นผู้เขียน/แก้โค้ดแทนธาร (ธารคงเป็น read-only auditor)

## 7) Definition of Ready (ก่อนมีงานโค้ด)
ต้องมีครบ: scope, ไฟล์เป้าหมาย, acceptance criteria, test, risk/rollback, ผลกระทบ TH-Main, และอนุมัติจากพี่ฆัง.