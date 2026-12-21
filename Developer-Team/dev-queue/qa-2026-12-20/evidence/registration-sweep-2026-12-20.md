# Registration sweep ทุกโมดูลผ่าน UI (deployed) — 2026-12-20/21

รหัสผ่านทดสอบทุกบัญชี: ค่าเดียวกันที่ตั้งในรอบนี้ (เก็บใน fixture lokal ไม่บันทึกในเอกสาร)

| โมดูล | ร้าน | Shop code | อีเมล |
|---|---|---|---|
| Service | 7 ร้าน fixture (4 ลูกข่าย + 3 standalone) | RS5KYYE, R2XTFTZ, R8JUC3U, RBSC562, R9VFBDD, REBBGMF, RKY4CRJ | qa.iso.1797786107887.* |
| FNB | ทดสอบสมัคร FNB | R84W374 | qa.sweep.fnb.1797788460734 |
| Rental | ทดสอบสมัคร Rental | RZU6RT3 | qa.sweep.rental.1797788512712 |
| Retail | ทดสอบสมัคร Retail | R5KUY2F | qa.sweep.retail2.1797788560249 |
| Hotel | ทดสอบสมัคร Hotel | RTR57QX | qa.sweep.hotel.1797788575429 |
| Pharmacy | ทดสอบสมัคร Pharmacy | RHRPFA2 | qa.sweep.pharmacy.1797788599997 |

ผล: สมัครผ่าน UI ของ deployed ทุกโมดูลสำเร็จ ไม่เจอ 500 รอบนี้
หมายเหตุ: ก่อนหน้านี้เจอ 500 หนึ่งครั้งตอนสมัครผ่าน API ของ Service (response ว่าง) ยังหาสาเหตุไม่ได้ และไม่เกิดซ้ำ

## Cross-company key test ต่อโมดูล (deployed, 2026-12-21)

แต่ละโมดูล: login ร้านที่สมัครใหม่ → บันทึกคีย์บริษัท 1 → ขอรหัสลิงก์ (company 1) → ผูก → ลองบันทึกคีย์บริษัท 2 ทับ

| โมดูล | ผูก company 1 | คีย์บริษัท 2 ถูกปฏิเสธ |
|---|---|---|
| FNB | 200 | 400 "คีย์นี้ไม่ได้เป็นของบริษัทที่ร้านนี้เชื่อมอยู่" |
| Retail | 200 | 400 |
| Rental | 200 | 400 |
| Hotel | 200 | 400 |
| Pharmacy | 200 | 400 |

หมายเหตุ: ตอนนี้ company 1 มีร้านผูกหลายร้านพร้อมกัน (Service 2 + โมดูลละ 1) = ยืนยันว่าไม่จำกัดสาขาจริง

## E2E ลงบัญชีต่อโมดูล (เริ่ม 2026-12-21)

### Pharmacy (ผ่านครบวง)
- ร้าน RHRPFA2 (ผูก company 1, มีคีย์ต่อร้าน) → เพิ่มยา QA E2E Paracetamol ฿25 + ล็อต 10 → ขายผ่าน POS UI → "ชำระเงินสำเร็จ ฿25.00"
- outbox `pharmacy.sale.paid` = success (attempts 1, company RHRPFA2) → Core `bridge_sync_log` success `INV007` ฿25
- **บั๊กจริงที่เจอและแก้**: `void syncOrderPaid(...)` หลังตอบ response ถูก serverless freeze → ไม่มี outbox row เลย. แก้เป็น `after(() => ...)` (commit Pharmacy `f61d4a7`) แล้วทดสอบซ้ำผ่าน
- ยังไม่ทำ E2E ของ FNB/Retail/Rental/Hotel (ต้องเตรียมสินค้า/สต็อก/การขายของแต่ละโมดูล)

### ตรวจ pattern การส่ง event หลังชำระ (ทุกโมดูล)
- พบ `void syncOrderPaid(...)` แบบเดียวกันที่ FNB (`app/api/payments/route.ts:227`) และ Retail (`:263`) → แก้เป็น `after(() => ...)` แล้ว deploy (`6e0762c`, `5a430f0`)
- Rental (`syncRentReceipt`) และ Hotel (`syncBookingCheckedOut`) ใช้ `await` อยู่แล้ว ไม่มีปัญหา
- FNB สร้างเมนูทดสอบผ่าน UI สำเร็จ (`QA E2E ข้าวผัด` ฿30) แต่ยังไม่ได้ทำขายจนจบใน FNB/Retail/Rental/Hotel (ขั้นตอน POS ของแต่ละโมดูลต่างกันมาก) — Bridge core พิสูจน์ครบวงแล้วที่ Pharmacy

### FNB ไล่ทีละหน้า (2026-12-21)
- สร้างเมนู `QA E2E ข้าวผัด` ฿30 ผ่าน UI สำเร็จ
- เปิด `/staff/server` และ `/staff/cashier` → กด "+ สั่งอาหารให้ลูกค้า" → เลือกโต๊ะได้ แต่ปุ่ม/link **"สินค้า/เมนู" ชี้ไป `/staff/products`** (หน้าจัดการเมนู) ไม่ใช่ตัวเลือกเมนูสำหรับสั่ง → เพิ่มรายการลงออเดอร์ไม่ได้จาก UI นี้ (`ยืนยันการสั่ง` disabled)
- หมายเหตุ: การ์ด "ซิงก์ขึ้นสำนักงานใหญ่" ยังขึ้น "ยังไม่ได้ตั้งค่าการเชื่อมต่อ" ทั้งที่ร้านผูก Core + มีคีย์แล้ว (สถานะอ่านจาก env เดิม)
- สรุป: FNB ยังต่อ E2E ไม่ได้เพราะ UI สั่งอาหารไม่ครบ ไม่ใช่เพราะ Bridge

### FNB E2E (ผ่านหลังแก้ 2 บั๊ก) 2026-12-21
- สร้างวัตถุดิบ `QA E2E ข้าว` (50 kg) + สูตรอาหารให้เมนู `QA E2E ข้าวผัด` ฿30 ผ่าน UI
- สั่งอาหาร (โต๊ะเค้าเตอร์) → ครัวเริ่มปรุง → ทำเสร็จ → เด็กเสริฟรับ/เสิร์ฟ → แคชเชียร์เก็บเงิน QR → order paid
- บั๊กที่เจอ:
  1. `void syncOrderPaid` ถูก freeze → outbox ไม่ถูกสร้าง (แก้เป็น `after()` แล้ว)
  2. Core ตอบ 500 `invalid input syntax for type integer: "<uuid>"` เพราะโมดูลส่ง product UUID ไปใส่ `invoice_items.product_id` (INTEGER) → แก้ Core ให้เก็บ null ถ้าไม่ใช่เลข (`75be0ac`) แล้ว replay สำเร็จ `INV008` ฿32.10
- outbox `order.paid` = success (attempts 1) · bridge_sync_log success
- ข้อสังเกตค้าง: การ์ด "ซิงก์ขึ้นสำนักงานใหญ่" ใน FNB ยังอ่านสถานะจาก env จึงขึ้น "ยังไม่ได้ตั้งค่าการเชื่อมต่อ" ทั้งที่ใช้คีย์ต่อร้านได้

## สรุป E2E ลงบัญชี 5 โมดูล (2026-12-21)

| โมดูล | 流程ที่คลิกจริง | ผล Core | บั๊กที่เจอ |
|---|---|---|---|
| Pharmacy | เพิ่มยา+ล็อต → POS ขาย → ชำระ | `pharmacy.sale.paid` → INV007 ฿25 | `void sync...` ถูก freeze → แก้เป็น `after()` |
| FNB | เมนู+วัตถุดิบ+สูตร → สั่ง → ครัว → เสิร์ฟ → เก็บเงิน | `order.paid` → INV008 ฿32.10 | (1) `after()` (2) Core 500 เพราะ product UUID ใส่ integer → แก้ Core |
| Rental | ทรัพย์สิน → สัญญา → งวดค่าเช่า → บันทึกชำระ | `rent.receipt` → INV009 ฿5,000 | ไม่พบ |
| Retail | หมวด → สินค้า → รับสต็อก → POS ขาย QR | `order.paid` → INV010 ฿42.80 | ไม่พบ (ใช้ `after()` ที่แก้แล้ว) |
| Hotel | ห้อง → จอง → เช็กอิน → เช็กเอาต์ | `hotel.booking.checked_out` → INV011 ฿1,500 | ไม่พบ |

ทุกใบลงบัญชีที่ company 1 แยกตาม idempotency key ของแต่ละโมดูล ไม่ชนกัน

## แก้ไขข้อสังเกต (2026-12-21)
- "ฟอร์มค้างหลังบันทึก" ของหน้าเอกสาร Service **ไม่ใช่บั๊ก**: ทดสอบซ้ำพร้อม network evidence → `POST /api/service-contracts` = **201** และ dialog ปิดเอง ครั้งก่อนที่เห็นฟอร์มค้างคือตอน request ยังไม่เสร็จ

## Consent evidence + UI ปิดท้าย (2026-12-21)
- Consent ถูกบังคับฝั่ง server และบันทึก `terms_accepted_at`/`terms_version` ครบ 7 แอป: Service `c63f506` · Core `9e769bd` · FNB `0815830` · Retail `57350c8` · Rental `1fad720` · Hotel `392de2b` · Pharmacy `993fb35`
- FNB UI click-through (ปิดข้อจำกัด HMR loop ด้วยการ restart dev server): checkbox เป็น `required`, ฟอร์ม invalid เมื่อไม่ติ๊ก, ติ๊กแล้ว submit สร้างร้านสำเร็จ (`RDDJKTF`)
- หมายเหตุ: migration consent ยัง apply เฉพาะ local disposable DB

## License ใช้งานได้จริงหลัง rotate (2026-12-21)
- แก้ `MBA_LICENSE_PUBLIC_KEY` = คีย์ใหม่ใน 6 โมดูล (TOTP 517377) + redeploy ทุกตัว
- ออก license ใหม่ผ่าน MBA (`issue-test-license.mts`, company 1, v2, หมดอายุ 2027-12-31) และบันทึกลงร้านทดสอบ RHRPFA2
- `/api/license/status` ของ Pharmacy deployed: `configured:true, valid:true, license_type:STANDARD, expires 2027-12-31, maxUsers 10` (ตรวจ offline จาก signed key ได้)
- หมายเหตุ: `unverified:true` เพราะติดต่อ MBA ออนไลน์ไม่ได้ชั่วคราว แต่คีย์ผ่านการตรวจลายเซ็นในเครื่อง

## UX check (2026-12-21)
- `/admin/groups` บน deployed: หน้าโหลดได้ครบหลัง ~4 วินาที (cold start + auth/queries) มี spinner อยู่แล้ว ไม่ใช่หน้าค้าง
- หน้า login: Hotel/Pharmacy/Service มี spinner อยู่แล้ว; เพิ่ม spinner ให้ Retail (`787c9d4`) และ FNB (`73ac989`) แล้ว deploy
