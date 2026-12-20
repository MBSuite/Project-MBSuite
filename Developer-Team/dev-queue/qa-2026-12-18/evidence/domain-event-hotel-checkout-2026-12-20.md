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

## ผลตรวจ

- `npx tsc --noEmit` ผ่านทั้ง Hotel และ Core
- validator: payload ถูกต้องผ่าน (`bookingId`, `amount`, `vatAmount`, `paidDate`, `paymentMethod`, `guestName`, `roomNumber`, `checkOut`), ไม่มี booking_id / vat เกิน amount / amount 0 ถูกปฏิเสธ

## ยังไม่ทำ (ตามจริง)

- ยังไม่มี E2E ข้ามแอป: local ไม่ตั้ง `MBS_HUB_URL` (ไม่เขียน outbox) และร้านทดสอบยังไม่ผูก Core company → event จะถูก queue แบบ `awaiting_link` จนกว่าจะผูก
- ยังไม่ได้รันกับ disposable DB เต็มวง (test bridge apply)
