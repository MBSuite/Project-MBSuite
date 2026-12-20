# Domain event ใหม่: hotel.booking.checked_out (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง · คำสั่ง: "ทำเลย" ต่อจาก HANDOFF §3

## Contract

`event: "hotel.booking.checked_out"` (event_version 1) ส่งจาก Hotel → Core Bridge

```json
{
  "event": "hotel.booking.checked_out",
  "idempotency_key": "hotel:hotel.booking.checked_out:<bookingId>",
  "company_id": 1, "source_app": "hotel", "source_id": "<bookingId>",
  "data": {
    "booking_id": "...", "room_number": "102", "guest_name": "...",
    "check_out": "2026-12-21T...", "amount": 1780,
    "vat_amount": 0, "payment_method": "cash", "paid_at": "...", "currency": "THB"
  }
}
```

- `amount` = ยอดรวมห้อง (รวม VAT ถ้าร้านบันทึก); VAT ไม่ถูกเดา
- treatment เหมือน `rent.receipt`: Core สร้าง invoice (paid) + invoice_item + payment + journal รายได้ และ journal ภาษีขายถ้ามี VAT
- idempotency: unique `(order_id, idempotency_key)` ของ bridge_sync_log

## สิ่งที่แก้

| repo | commit | ไฟล์ |
|---|---|---|
| Hotel | `0ff80dd` | `lib/bridge-sync.ts` (เพิ่ม `syncBookingCheckedOut`, outbox + retry), `app/api/bookings/[id]/route.ts` (ยิง event หลังเช็กเอาต์สำเร็จ; ล้มเหลวไม่บล็อกการเช็กเอาต์) |
| Core | `6973f29` | `lib/bridge-sync-validation.mjs` (`validateHotelBookingCheckoutData`), `lib/bridge-apply.ts` (apply), `app/api/bridge/sync/route.ts` (dispatch) |
| Core | `9800942` | `app/api/bridge/sync/route.ts` เพิ่ม `hotel.booking.checked_out` ใน allowlist (เจอระหว่าง E2E) |
| Core | `c812516` | หน้า link แสดงวันหมดอายุผิด (อ่าน `expires_at`) — แก้ระหว่าง flow ผูก Core |

## ผลตรวจ

- `npx tsc --noEmit` ผ่านทั้ง Hotel และ Core
- validator: payload ถูกต้องผ่าน (`bookingId`, `amount`, `vatAmount`, `paidDate`, `paymentMethod`, `guestName`, `roomNumber`, `checkOut`), ไม่มี booking_id / vat เกิน amount / amount 0 ถูกปฏิเสธ

## ความคืบหน้า 2026-12-20 (หลังอนุมัติเจ้าของ + TOTP)

- Apply migration `add_module_links.sql` บน Neon → มีตาราง `bridge_link_codes` + `module_links` แล้ว
- แก้บั๊กหน้า Core ที่โชว์ "รหัสนี้จะหมดอายุ Invalid Date" (อ่าน `expires_at` ไม่ตรงชื่อฟิลด์) — Core `c812516`
- Rotate `MBS_BRIDGE_TOKEN` + ตั้ง `MBS_BRIDGE_TOKEN_MAP` + redeploy Core/Rental/Hotel → HTTP 200
- ผูก Hotel ↔ Core ผ่าน UI `/staff/settings` → **"✓ เชื่อมต่อแล้ว"**

## ผล E2E สำเร็จ (พี่ฆังรายงาน 2026-12-20)

- เช็กเอาต์ booking `qa-e2e-checkout-6`: **HTTP 200**
- Hotel outbox: **success** (attempts 1)
- Core `bridge_sync_log`: **success**
  - `invoice_id 6`, `invoice_number INV003`, `net_amount 1500`
  - `payment_no BRG-HOTEL-6`, `total 1500`, `room_number 101`, `booking_id qa-e2e-checkout-6`

> บันทึกตามรายงานพี่ฆังหลังเช็กเอาต์จริง (รอบบันทึกนี้ไม่ได้ query DB สดซ้ำ). ยืนยันโค้ดจาก commit table/git log ด้านบน.

## อุปสรรคระหว่างทาง (แก้แล้ว)

- Core allowlist ขาด `hotel.booking.checked_out` → แก้ Core `9800942` แล้ว redeploy
- หลัง rotate token พบ `MBS_BRIDGE_TOKEN`/`MBS_BRIDGE_TOKEN_MAP` ไม่ตรงกัน → พี่ฆังแก้ env/redeploy (นอก repo นี้)

## สถานะ

- Chain Hotel → Core สำหรับ `hotel.booking.checked_out`: **ปิด E2E สำเร็จ ✅** (2026-12-20)
- งานค้างคนละเรื่อง: test เต็มวงบน disposable DB (ยังไม่ได้ทำ)
