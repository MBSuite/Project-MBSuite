# Handoff ถึง MBA — Core Branches สร้างสาขา (ปิด)

> วันที่: 2026-12-25 · สถานะ: **✅ ปิด**

## สรุป
- รอบแรก: `POST /api/branches` ตอบ 500 บน deployed (UI ไม่ขึ้นรายการ) — แจ้ง MBA
- รีเทสต์หลัง MBA แก้: **ไม่เจอ 500 แล้ว**; พบ `POST 409` เมื่อใช้ code `QA01` ซ้ำ (ข้อมูลค้างจากการทดสอบ) และ UI ไม่แสดงรายการสาขาในหน้าจอ ณ ตอนตรวจ
- หลักฐาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/screenshots/_evidence__branch-create-500-recheck.png`, `_evidence__branch-retest-409-not-listed.png`

## หมายเหตุ
- ไม่แตะ DB/โค้ด/ deploy
