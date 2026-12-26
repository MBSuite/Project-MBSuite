# AUDIT-CONTEXT — Micro-Business-Rental (อัปเดตล่าสุด 2026-12-26)

> เอกสารนี้สรุปสถานะตรวจสอบล่าสุดของ `00-PRODUCTS/Micro-Business-Rental` ให้ตรงกับโค้ด/หลักฐานจริง
> แหล่งความจริง: **โค้ด HEAD + หลักฐานรีเทสจริง** (local dev) + smoke production แบบอ่านอย่างเดียว (MBA, 2026-12-25)

## สถานะปัจจุบัน (ยืนยันแล้ว)

- โค้ดล่าสุดที่ตรวจ (2026-12-26): `00-PRODUCTS/Micro-Business-Rental` HEAD `8578bcc` (ตรง `origin/master`, ไม่มี diff ค้าง) — รวม commit แก้ `RENTAL-24-PERM-01` (`dbde39b`), `RENTAL-24-LOGIC-01` (`e41bcff`), `RENTAL-24-LOGIC-02` (`8f87182`) และ docs align (`a56b1b8`, `8578bcc`)
- รีวิว UI จริงบน local dev `http://localhost:3108` (Playwright/Chromium, คลิก/กรอกจริง) วันที่ 2026-12-23 ถึง 2026-12-24 (หลักฐานรอบนี้อ้างอิง HEAD ช่วง `32a0075`→`8f87182`; ไม่มีรีเทสใหม่หลัง `8578bcc` เพราะเป็น docs-only)
- บัญชีทดสอบ master (TEST-DATA-MASTER): U11 `owner.rental@exb.example.test` (admin) และ U12 `staff.rental@exb.example.test` (cashier) — ล็อกอินผ่านทั้งคู่ (local dev)
- Flow ที่ยืนยันจริง (local dev): login, เปิดทุกหน้า public/staff, สร้าง/แก้ไขทรัพย์สิน, สร้าง/แก้ไขสัญญา (เบอร์โทร+เงินมัดจำ), สร้าง/บันทึกชำระงวดค่าเช่า, สร้าง/เปลี่ยนสถานะงานบำรุงรักษา, settings save, users toggle ปิด/เปิดใช้งาน, delete guard, logout
- Smoke production (MBA, 2026-12-25, อ่านอย่างเดียว): Neon prod มีคอลัมน์ `tenant_phone`/`deposit_amount` ใน `mbs_rental_contracts` และร้าน master `RRBCAAX`,`RRBCBBX`,`RRUAAAX` ครบ; deployed `https://micro-business-rental.vercel.app` — U11/U12 login `200` และ `GET /api/contracts` `200` (RRBCAAX ไม่มีสัญญาใน prod DB จึงยังไม่ได้ตรวจ shape ฟิลด์จากข้อมูลจริงรอบนั้น)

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

- Production: มี **smoke อ่านอย่างเดียว** โดย MBA (2026-12-25: login U11/U12 + `GET /api/contracts` = 200, ตรวจคอลัมน์/ร้าน master บน Neon prod) แต่ **ยังไม่ใช่ UAT เต็ม flow บน production** (ยังไม่ทดสอบสร้าง/แก้ไข/ลบข้อมูลจริงบน prod, ไม่ได้ตรวจ shape ฟิลด์จากข้อมูลสัญญาจริงบน prod)
- โค้ด `8f87182`/`8578bcc` อยู่บน `origin/master` แล้ว แต่ **สถานะ deploy production ยังไม่ยืนยันจากหลักฐานในโฟลเดอร์นี้** (ต้องยืนยันใน Vercel dashboard โดยเจ้าของ)
- ยังไม่ทดสอบ touch device จริง / browser หลายตัว / regression อัตโนมัติ
- ไม่มีปัญหา DB ใหม่ในรอบล่าสุด
