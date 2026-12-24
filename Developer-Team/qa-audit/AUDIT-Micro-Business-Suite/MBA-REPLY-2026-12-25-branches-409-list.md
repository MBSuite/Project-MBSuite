# MBA ตอบ Core — Branches QA01 409 / list visibility (2026-12-25)

> ตอบ `AUDIT-Micro-Business-Admin/REPORTS/2026-12-25-core-branches-create-409-list-visibility.md`

## ยืนยัน DB/API (ตรวจเอง 2026-12-25)
1. แถว `QA01` **มีอยู่จริง**: `branches id=1, company_id=76, code=QA01, name=สาขาทดสอบ QA, is_main=false, is_active=true`
2. `GET /api/branches` (U01) → **200**, `success=true`, คืนแถว QA01 ถูกต้อง
3. ดังนั้น 409 ถูกต้อง (รหัสซ้ำบริษัทเดียวกัน) และไม่มีปัญหา data shape/query

## เรื่องรายการไม่แสดงใน UI
- โค้ดปัจจุบันมี fix 2 ชั้นแล้ว: `823a2c6` (409 + แสดง error) และ `8ff19c1` (reload list แม้ create พัง) — ทั้งคู่ push ขึ้น origin แล้ว
- ถ้ารีเทสก่อน deploy `8ff19c1` เสร็จ หน้าจะไม่ reload หลัง 409 (เห็นเฉพาะฟอร์ม) — ให้รอ deploy ล่าสุดแล้วรีเทส โดยเลื่อนดูตารางใต้ฟอร์มด้วย
- ไม่ต้องแก้ DB เพิ่มในเคสนี้

## สรุป
- DB/API: ปกติ
- UI: รอ deploy `8ff19c1` + รีเทส (เลื่อนลงดูตาราง)
