# Handoff ถึง MBA — Core Branches สร้างสาขาไม่สำเร็จ (API 500, สงสัย DB/Schema)

> วันที่: 2026-12-25  
> จาก: TESTER (UX/UI จริงบน deployed)  
> สถานะ: **หยุดตามคำสั่งพี่ฆัง (พบปัญหาอาจเกี่ยวข้อง DB) — แจ้ง MBA**

## สรุปปัญหา
หน้า `/branches` (Core deployed https://micro-business-suite.vercel.app) กรอกฟอร์มเพิ่มสาขาแล้วกด "เพิ่มสาขา" → **ไม่สำเร็จแบบเงียบใน UI** (ไม่ขึ้นรายการ ไม่เห็น error บนหน้า) แต่ตรวจ network จริงพบ **`POST /api/branches` ตอบ 500**.

## หลักฐาน (ข้อเท็จจริง)
- ทดสอบจริงด้วย U01 `superadmin@exa.example.test` (ล็อกอินผ่าน)
- กรอก: รหัส `QA01`, ชื่อ `สาขาทดสอบ QA`, โทร `02-111-2222`, ที่อยู่ `ที่อยู่สาขาทดสอบ` แล้วกด "เพิ่มสาขา"
- ผล UI: ไม่มี dialog/error, ไม่มีแถวสาขาใหม่, refresh แล้วยังไม่เห็น
- Network: `GET /api/branches` 200, `POST /api/branches` **500**, ตามด้วย `GET /api/branches` 200
- Console: `Failed to load resource: the server responded with a status of 500 ()`
- Screenshot: `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/screenshots/_evidence__branch-create-500-recheck.png`

## จุดที่น่าสงสัย (จากโค้ด — ยังไม่ใช่ข้อสรุป DB ชัดเจน)
- `00-PRODUCTS/Micro-Business-Suite/app/api/branches/route.ts` ทำ `INSERT INTO branches (company_id, code, name, address, phone, is_main, is_active) ...`
- POST 500 มักเกิดจาก schema/column/constraint บน DB (เช่น ตาราง/คอลัมน์ไม่ตรง) — ต้องตรวจ log/DB ฝั่ง deployed

## สิ่งที่ MBA ต้องตรวจ
1. ดู server log / error ของ `POST /api/branches` บน deployed ว่า error จริงคืออะไร
2. ตรวจ schema ตาราง `branches` ใน DB ที่ deployed ใช้อยู่ (คอลัมน์/constraint ตรงกับโค้ดหรือไม่)
3. แก้ schema/data ให้สอดคล้อง แล้วแจ้งกลับเพื่อรีเทสต์ UX/UI

## ขอบเขตที่ทำ/ไม่ทำ
- ทำ: รีเทสต์ UX/UI จริง, เก็บหลักฐาน, อ่านโค้ด route เพื่ออ้างอิง, ทำรายงานนี้
- ไม่ทำ: แก้ DB, แก้โค้ด, push, deploy
