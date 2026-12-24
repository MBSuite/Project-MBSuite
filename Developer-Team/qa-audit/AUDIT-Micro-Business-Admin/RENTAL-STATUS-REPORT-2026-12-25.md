# Rental Status Report → MBA (2026-12-25)

> จาก: TESTER/DEV sweep โมดูล Micro-Business-Rental (local dev `localhost:3108`)
> ถึง: Micro-Business-Admin (MBA)
> วันที่: 2026-12-25

## สรุปสถานะ

- ทดสอบจริงแบบคลิก/กรอกข้อมูล (UX/UI) บน local dev ครบ 2 บัญชี master (U11 admin, U12 cashier) และฟีเจอร์หลักแล้ว
- **ไม่พบปัญหา DB ใหม่** ในรอบล่าสุด → ไม่มี handoff DB ใหม่
- มีบั๊ก UI/logic ที่พบระหว่างทดสอบและแก้แล้วใน Rental repo (local dev) พร้อมรีเทสผ่าน
- **ยังไม่ยืนยัน production** (Vercel/prod DB/login จริง) — นี่คือความเสี่ยงค้างที่ต้องตรวจนอก local

## ปัญหา DB (ปิดแล้ว)

- `RENTAL-23-DATA-01` (DB-impact): สัญญาไม่มีเบอร์โทร/เงินมัดจำ — MBA แก้ schema/migration/API/UI แล้ว; รีเทสผ่าน (เห็นฟอร์ม, บันทึกจริง, ค่า persist ใน DB, validation มัดจำติดลบ)
- อ้างอิง handoff เดิม: `RENTAL-HANDOFF-2026-12-23-contract-fields-db.md`

## บั๊กที่พบและแก้แล้ว (ไม่ใช่ DB)

| ID | ระดับ | อาการ | สถานะ |
|---|---|---|---|
| RENTAL-24-PERM-01 | 🟠 | U12 เข้า `/staff/users`,`/staff/settings` ตรงได้ | แก้แล้ว + รีเทสผ่าน (redirect ไป dashboard; U11 ยังเข้าได้) |
| RENTAL-24-LOGIC-01 | 🟠 | แก้ไขทรัพย์สินล้มเหลว (ราคา Decimal ส่งเป็น string) / แก้ไขสัญญาไม่ persist เบอร์+มัดจำ (PATCH ไม่รองรับ) | แก้แล้ว + รีเทสผ่าน |
| RENTAL-24-LOGIC-02 | 🟢 | ลบสัญญาที่มีงวดค่าเช่า error ไม่ชัด + copy settings ผิด | แก้แล้ว |

Rental commits (local): `dbde39b`, `e41bcff`, `8f87182`

## ผลทดสอบสำคัญ (local dev ผ่าน)

- Login U11/U12 ผ่าน (กรอกจริง)
- CRUD หลัก: สร้างทรัพย์สิน/สัญญา/งวดค่าเช่า/งานบำรุงรักษา, แก้ไขทรัพย์สิน/สัญญา, บันทึกชำระค่าเช่า, เปลี่ยนสถานะงานบำรุงรักษา
- Delete: บล็อกทรัพย์สินที่มีสัญญา; บล็อกสัญญาที่มีงวดค่าเช่า (409 ชัด); ลบสัญญาที่ไม่มีงวดค่าเช่าสำเร็จ
- Settings: เพิ่มหมวดหมู่/บันทึกชื่อธุรกิจ/แท็บต่าง ๆ
- Users: toggle ปิด/เปิดใช้งาน U12 ผ่าน; limit 2/2 แสดงถูกต้อง
- Validation: รหัสผ่านผิด, ฟอร์มว่าง, มัดจำติดลบ
- RBAC spot check (U12): `GET/POST /api/users=403`, งานหลักตาม role ได้

## ความเสี่ยง/ค้าง (ต้องพี่ฆัง/MBA ดำเนินการ)

- ยังไม่ทดสอบ **production Vercel + production DB + login จริงบน prod** (ผมทำไม่ได้ตามกฎ: ห้าม login Vercel/ห้ามแตะ prod DB/ห้าม deploy/push)
- Touch device จริง / browser หลายตัว / regression อัตโนมัติ
- Rent delete ไม่มีปุ่มใน UI (มี API) — พิจารณา UX

## หลักฐาน

- SITEMAP/หลักฐาน: `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/Micro-Business-Rental-SITEMAP.md` (section 11–16)
- Screenshots: `Developer-Team/qa-audit/AUDIT-Micro-Business-Rental/screenshots/`, `screenshots-mobile/`, `screenshots-live/`
