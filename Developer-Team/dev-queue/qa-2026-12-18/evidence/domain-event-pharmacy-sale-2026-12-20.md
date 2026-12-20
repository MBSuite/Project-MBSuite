# Domain event: pharmacy.sale.paid (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง · TOTP ยืนยันแล้วสำหรับงานนี้
ที่มา: `NEXT-WORK-2026-12-20.md` ข้อ 1 (เจ้าของเลือกแบบที่ 1: ยอดขายหน้าร้านมีเงินจริง)

## Contract

`event: "pharmacy.sale.paid"` (event_version 1) ส่งจาก Pharmacy → Core Bridge

```
idempotency_key: pharmacy:pharmacy.sale.paid:<orderId>
data: { order_id, amount (หรือ total), vat_amount?, paid_at?, payment_method?, currency }
```

- Core: allowlist + `validatePharmacySalePaidData` (order_id, amount > 0, VAT ≤ amount, paid_at valid)
- Apply: invoice (paid) + invoice_item + payment + journal รายได้ และ journal ภาษีขายถ้ามี VAT (แบบเดียวกับ `rent.receipt`)

## Commits

| repo | commit | เนื้อหา |
|---|---|---|
| Core | `5bf8873` | allowlist + validator + apply + route dispatch |
| Pharmacy | `f880823` | เปลี่ยน `syncOrderPaid` ให้ส่ง `pharmacy.sale.paid` (event/key/correlation) |

## การตรวจ

- `node --check lib/bridge-sync-validation.mjs` ผ่าน
- `npx tsc --noEmit` ที่ Pharmacy ผ่าน (exit 0)
- Outbox ก่อนเปลี่ยน: `mbs_pharmacy_bridge_sync_events` = **0 แถว** → ไม่มี event เก่าค้างส่งซ้ำ
- ⚠️ ข้อผิดพลาดที่เจอและแก้: การแทนที่คำ `order.paid` ทั้งไฟล์ทำให้ `order.paidAt` กลายเป็น `pharmacy.sale.paidAt` (โค้ดพัง) — ย้อน commit แล้วแก้เฉพาะชื่อ event ก่อน commit จริง

## ยังไม่ทำ

- **Deploy + E2E**: ต้อง push/deploy Core และ Pharmacy ก่อน แล้วขายจริง → ตรวจ `bridge_sync_log` ว่า `pharmacy.sale.paid` success + invoice/payment/journal ที่ Core
