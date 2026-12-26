# Micro-Business-Rental — SITEMAP (สถานะล่าสุด)

> อัปเดต: 2026-12-26 · แหล่งความจริง: โค้ด `00-PRODUCTS/Micro-Business-Rental` HEAD `8578bcc` (ตรง `origin/master`) + หลักฐานรีเทสจริง (local dev) + smoke production อ่านอย่างเดียว (MBA, 2026-12-25)
> สถานะ: **Local dev ผ่านตามเคสที่ทดสอบ** · **prod smoke ผ่าน (login/API/DB columns)** · **ยังไม่ใช่ UAT เต็ม flow บน production**

## ขอบเขตที่ตรวจ

- รีวิวโค้ด/เอกสารให้ตรงกัน (2026-12-26; เทียบ `git log`/route/schema จริง)
- รีวิว UI จริงด้วย Playwright + Chromium (คลิก/กรอกจริง) บน local dev `http://localhost:3108`, DB dev `127.0.0.1:54329/mbs_master_test` (2026-12-23–2026-12-24; หลักฐาน flow อ้างอิงรอบ `32a0075`→`8f87182`)
- Smoke production อ่านอย่างเดียวโดย MBA (2026-12-25): login U11/U12 + `GET /api/contracts` = 200, ตรวจคอลัมน์/ร้าน master บน Neon prod (ไม่ใช่ UAT เต็ม flow)
- บัญชีทดสอบ (TEST-DATA-MASTER): U11 `owner.rental@exb.example.test` / `Test@EX2611` (admin), U12 `staff.rental@exb.example.test` / `Test@EX2612` (cashier)

## Route map (อ้างอิงโค้ด `app/`)

| Route | กลุ่ม | หมายเหตุ |
|---|---|---|
| `/` | public | landing |
| `/login` | public | ล็อกอิน |
| `/register` | public | สมัครร้าน |
| `/staff/login` | staff gate | redirect ไป `/login` หรือ `/staff/dashboard` ตาม session |
| `/terms` | legal | |
| `/privacy` | legal | |
| `/legal` | legal | |
| `/help` | support | |
| `/staff/dashboard` | staff | ภาพรวม |
| `/staff/assets` | staff | ทรัพย์สิน |
| `/staff/contracts` | staff | สัญญาเช่า (มีเบอร์โทร+เงินมัดจำ) |
| `/staff/rents` | staff | งวดค่าเช่า |
| `/staff/maintenance` | staff | งานบำรุงรักษา |
| `/staff/users` | staff (admin) | จัดการผู้ใช้ (มี guard) |
| `/staff/settings` | staff (admin) | ตั้งค่าธุรกิจ (มี guard) |

## ผลทดสอบจริง (สรุป)

| พื้นที่ | ผล |
|---|---|
| Login U11/U12 | ✅ ผ่าน (กรอกจริง) |
| Public pages ทุกหน้า | ✅ เปิดได้ |
| Staff ทุกหน้า (U11) | ✅ เปิดได้ |
| สร้าง/แก้ไข ทรัพย์สิน | ✅ ผ่าน (รวมกรณีแก้ไขที่เคยบั๊ก) |
| สร้าง/แก้ไข สัญญา (เบอร์โทร+เงินมัดจำ) | ✅ ผ่าน + persist ใน DB |
| สร้างงวดค่าเช่า + บันทึกชำระ | ✅ ผ่าน |
| สร้างงานบำรุงรักษา + เปลี่ยนสถานะ | ✅ ผ่าน |
| Settings (หมวดหมู่/ข้อมูลธุรกิจ/แท็บ) | ✅ ผ่าน |
| Users toggle ปิด/เปิดใช้งาน | ✅ ผ่าน (re-enable U12 แล้ว) |
| Delete guards (ทรัพย์สินมีสัญญา/สัญญามีงวด) | ✅ บล็อกถูกต้อง; ลบสัญญาไม่มีงวดสำเร็จ |
| Validation (รหัสผ่านผิด/ฟอร์มว่าง/มัดจำติดลบ) | ✅ ผ่าน |
| U12 role access | ✅ เข้าเฉพาะหน้าที่อนุญาต; users/settings redirect |
| Logout | ✅ ออกจากระบบและถูกกันเข้าหน้า staff |

## ปิดแล้ว (Closed)

| ID | สถานะ | สรุป |
|---|---|---|
| RENTAL-23-DATA-01 | ✅ ปิด | MBA เพิ่ม `tenant_phone`/`deposit_amount` ครบ schema/migration/API/UI; รีเทสผ่าน |
| RENTAL-24-PERM-01 | ✅ ปิด | guard admin-only สำหรับ `/staff/users`,`/staff/settings` |
| RENTAL-24-LOGIC-01 | ✅ ปิด | แก้ edit decimal string + contract PATCH phone/deposit |
| RENTAL-24-LOGIC-02 | ✅ ปิด | ลบสัญญาที่มีงวดค่าเช่าเป็น 409 ชัดเจน + แก้ copy settings |

## ค้าง/ข้อจำกัด (ไม่ใช่ DB bug)

- Production: มี smoke อ่านอย่างเดียวโดย MBA (2026-12-25; login/API/คอลัมน์ DB) แต่ **ยังไม่ใช่ UAT เต็ม flow บน production** และ **ยังไม่ยืนยันสถานะ deploy production** ของ commit ล่าสุด (`8578bcc` อยู่บน origin/master แล้ว) — ต้องยืนยันใน Vercel dashboard โดยเจ้าของ
- Touch device จริง / browser หลายตัว / regression อัตโนมัติ ยังไม่ทำ
- Rent delete ไม่มีปุ่มใน UI (มี API) — เรื่อง UX backlog
- การ์ดรายการสัญญาไม่แสดงเบอร์โทร/มัดจำ (เห็นในฟอร์มแก้ไข) — UX backlog

## หลักฐาน

- Screenshots: `screenshots/` (desktop), `screenshots-mobile/` (390×844), `screenshots-live/` (flow จริง/รีเทส)
- รายงาน MBA: `../AUDIT-Micro-Business-Admin/RENTAL-STATUS-REPORT-2026-12-25.md`
- Handoff DB เดิม (ปิดแล้ว): `../AUDIT-Micro-Business-Admin/RENTAL-HANDOFF-2026-12-23-contract-fields-db.md`
