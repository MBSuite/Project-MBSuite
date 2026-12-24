# AUDIT-CONTEXT — Micro-Business-Rental (อัปเดตล่าสุด 2026-12-25)

> เอกสารนี้สรุปสถานะตรวจสอบล่าสุดของ `00-PRODUCTS/Micro-Business-Rental` ให้ตรงกับโค้ด/หลักฐานจริง
> แหล่งความจริง: **โค้ด HEAD + หลักฐานรีเทสจริง** (local dev)

## สถานะปัจจุบัน (ยืนยันแล้ว)

- ตรวจโค้ด HEAD `32a0075` + รีวิว UI จริงบน local dev `http://localhost:3108` (Playwright/Chromium, คลิก/กรอกจริง) วันที่ 2026-12-23 ถึง 2026-12-24
- บัญชีทดสอบ master (TEST-DATA-MASTER): U11 `owner.rental@exb.example.test` (admin) และ U12 `staff.rental@exb.example.test` (cashier) — ล็อกอินผ่านทั้งคู่
- Flow ที่ยืนยันจริง: login, เปิดทุกหน้า public/staff, สร้าง/แก้ไขทรัพย์สิน, สร้าง/แก้ไขสัญญา (เบอร์โทร+เงินมัดจำ), สร้าง/บันทึกชำระงวดค่าเช่า, สร้าง/เปลี่ยนสถานะงานบำรุงรักษา, settings save, users toggle ปิด/เปิดใช้งาน, delete guard, logout

## ประเด็นที่ปิดแล้ว

| ID | สถานะ | หมายเหตุ |
|---|---|---|
| RENTAL-23-DATA-01 | ✅ ปิด | MBA เพิ่ม `tenant_phone`/`deposit_amount` (schema/migration/API/UI) แล้ว; รีเทสกรอก/บันทึก/แก้ไข/persist ผ่าน |
| RENTAL-24-PERM-01 | ✅ ปิด | เพิ่ม guard ฝั่งหน้า `/staff/users`,`/staff/settings` สำหรับ admin; U12 redirect, U11 เข้าได้ |
| RENTAL-24-LOGIC-01 | ✅ ปิด | แก้ edit ทรัพย์สิน/สัญญา (decimal string + PATCH phone/deposit) และรีเทสผ่าน |
| RENTAL-24-LOGIC-02 | ✅ ปิด | ลบสัญญาที่มีงวดค่าเช่าให้ 409 ชัดเจน; แก้ copy settings |

## หลักฐาน

- SITEMAP/ผลตรวจ: `Micro-Business-Rental-SITEMAP.md`
- Screenshots: `screenshots/`, `screenshots-mobile/`, `screenshots-live/`
- รายงานส่ง MBA: `../AUDIT-Micro-Business-Admin/RENTAL-STATUS-REPORT-2026-12-25.md`

## ข้อจำกัดที่ยังคงจริง (ไม่ใช่บั๊กที่ปิดไม่ได้)

- ยังไม่ทดสอบ **production Vercel + production DB + login จริงบน prod**
- ยังไม่ทดสอบ touch device จริง / browser หลายตัว / regression อัตโนมัติ
- ไม่มีปัญหา DB ใหม่ในรอบล่าสุด
