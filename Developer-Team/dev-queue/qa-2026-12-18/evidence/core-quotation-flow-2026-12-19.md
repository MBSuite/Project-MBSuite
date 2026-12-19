# Core (Micro-Business-Suite) — สร้างใบเสนอราคา + แก้ blocking alert (2026-12-19)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
สภาพแวดล้อม: `next dev -p 3100` (local) ชี้ Neon `neondb` (project mbsuite, branch main) — เขียนข้อมูลทดสอบบน Neon ตามคำสั่งเจ้าของและยืนยัน TOTP แล้ว (`verify.sh` = OK)
บัญชีทดสอบ: `admin@mbsuite.app` (USER_ADMIN จาก `Developer-Team/README.md`)

## 1) สร้างใบเสนอราคา (คลิกจริง)

1. `/quotations` → "สร้างใบเสนอราคาใหม่"
2. เลือกคู่ค้า `QA-FLOW Contact 2026-12-18-11-30-57`, หมายเหตุ `QA flow 2026-12-19`, รายการ `บริการทดสอบ QA` จำนวน 2 ราคา 150 → บันทึก
3. ระบบพาไปหน้า preview `/quotations/1/preview`

ตรวจใน Neon:
```
 id | quotation_number | total_amount | net_amount | status | notes
  1 | QT26-001         |       300.00 |     321.00 | draft  | QA flow 2026-12-19
  2 | QT26-002         |        99.00 |     105.93 | draft  |
```
(แถวที่ 2 สร้างหลังแก้โค้ดด้านล่าง เพื่อยืนยันว่า flow ยังบันทึกได้)

## 2) ปัญหา UX ที่เจอจริง: `alert()` บล็อกหน้า

- ตอนกดบันทึก ใบเสนอราคา ระบบใช้ `alert("บันทึกใบเสนอราคาสำเร็จ!")` ซึ่ง **บล็อกหน้าไว้จนกว่าจะกด OK** → automation/ผู้ใช้ดูเหมือน "ค้างหน้าฟอร์มทุกรอบ"
- เจ้าของบ่นว่าเจอทุกครั้งที่ทดสอบ → จัดเป็น 🟠 Friction ชนิดเดียวกับ F-03 (ผลตอบกลับไม่สม่ำเสมอ: alert / JSON / toast)

## 3) สิ่งที่แก้ (commit `8c0153c` ใน repo Micro-Business-Suite)

- เปลี่ยน `alert()` → `useToast()` (ToastProvider ที่มีอยู่แล้ว) ใน:
  - `app/quotations/new/page.tsx` (validation + สำเร็จ + error)
  - `app/quotations/edit/[id]/EditQuotationClient.tsx`
  - `app/quotations/QuotationRowActions.tsx` (error จากเปลี่ยนสถานะ/ลบ)
- คง `confirm()`/`prompt("DELETE")` เดิมไว้ เพราะเป็นการยืนยันก่อนลบแบบตั้งใจ ไม่ใช่ข้อความแจ้งผล
- `npx tsc --noEmit` ผ่าน
- ตรวจซ้ำใน browser: กดบันทึกโดยไม่เลือกคู่ค้า → ขึ้น toast "กรุณาเลือกลูกค้า" **ไม่มี modal บล็อก** และอยู่หน้าเดิม (ภาพ `core-quotation-toast-2026-12-19.png`) ; สร้าง QT26-002 สำเร็จโดยไม่มี dialog
