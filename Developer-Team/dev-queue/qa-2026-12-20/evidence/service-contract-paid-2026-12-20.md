# Domain event: service.contract.paid (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
ที่มา: `Developer-Team/dev-queue/NEXT-WORK-2026-12-20.md` (เจ้าของเลือก `service.contract.paid` เพราะไม่ต้อง migration)

## Contract

`event: "service.contract.paid"` (event_version 1) ส่งจาก Service → Core Bridge

```
idempotency_key: service:service.contract.paid:<contractId>
company_id: <Core company id>   // เมื่อร้านผูก Core แล้ว
shop_code:  <รหัสร้าน>           // เมื่อยังไม่ผูก (outbox = awaiting_link)
data: { contract_id, amount, vat_amount, paid_at, payment_method, customer_name, currency: "THB" }
```

- Core: allowlist + `validateServiceContractPaidData` (`contract_id`, `amount > 0`, `vat_amount ≤ amount`, `paid_at` valid, `payment_method` default `cash`)
- Apply: invoice (paid) + invoice_item + payment `BRG-SVC-<invoiceId>` + journal รายได้ และ journal ภาษีขายถ้ามี VAT

## Commits

| repo | commit | เนื้อหา |
|---|---|---|
| Core | `ab10608` (ก่อนหน้า) | allowlist + validator + apply + route dispatch |
| Core | `78dd5eb` | แก้ syntax error ที่ route (ternary ซ้ำ) + test allowlist/validator + DECISIONS |
| Service | `eea8dce` | producer `lib/bridge-sync.ts`, payload builder, `POST /api/service-contracts/[id]/pay`, ปุ่ม/ไดอะล็อกชำระ, replay หลังผูก Core |

## การ провер (local, ไม่ได้ deploy)

สภาพแวดล้อม: Core dev `localhost:3100` ต่อ disposable `mbs-integration-pg` (`mbs_test`), Service dev `localhost:3107` ต่อ `mbs-service-dev-pg` (`micro_service`)

1. **Unit test**
   - Service: `pnpm test` → 14/14 pass (`tests/bridge-service-contract-paid.test.mjs` 5 เคส)
   - Core: `node --test tests/bridge-sync-validation.test.mjs` → 24/24 pass
2. **คลิกจริงบน UI** (`/staff/contracts`, ล็อกอิน `admin@menu.local` ร้าน `1`)
   - ปุ่ม "ชำระ" → ไดอะล็อก "ยืนยันการชำระสัญญา" (เลือก QR พร้อมเพย์) → "ยืนยันชำระ"
   - ผลบนจอ: "ชำระสัญญา ลูกค้าสัญญา QA แล้ว และส่งข้อมูลบัญชีให้ Core แล้ว" + ป้าย "ชำระแล้ว"
   - ภาพ: `service-contract-paid-dialog-2026-12-20.png`, `service-contract-paid-success-2026-12-20.png`
3. **DB ปลายทาง**
   - Service outbox: `service.contract.paid` = **success**, attempts 1, idempotency key ตามสัญญา
   - Core `bridge_sync_log`: **success** → `INV001`, total 12000
   - Core invoices: `INV001` net 12000, vat 0, **paid**
   - Core payments: `BRG-SVC-1` 12000, method `qr`, completed
   - Core journal: 1 รายการ Dr 1111 cash → Cr 4110 revenue 12000
4. **กันซ้ำ (idempotency)**: ส่ง payload เดิมซ้ำ → `{"success":true,"idempotent":true,"sync_id":1}`; จำนวน invoice/payment/journal/log ยังเป็น 1/1/1/1
5. **Payload ผิด**: `amount: 0` → `400 service.contract.paid requires amount > 0`
6. **awaiting_link + replay**: สร้าง event ค้างของร้าน `RAAAAAA` (ยังไม่ผูก) → `replayAwaitingLinkEvents("RAAAAAA")` หลังผูก Core → `{"attempted":1,"sent":1,"failed":0}` และ Core ได้ `INV003` ฿250; outbox เปลี่ยนเป็น success

## ยังไม่ทำ / ข้อจำกัด

- **ยังไม่ deploy** — ไม่มี push/deploy ในงานนี้; E2E นี้เป็น local ต่อ disposable DB ไม่ใช่ deployed
- ยังไม่ได้ทดสอบที่ 320/390/768/1280 px แยกกันในรอบแรก — **ตามมาแล้ว**: ใช้ playwright MCP (`browser_resize`) เปิดไดอะล็อกชำระที่ 320/390/768/1280 px ปิดด้วย Esc ได้ทุกขนาด ภาพ: `service-contract-dialog-{320,390,768,1280}.png` (320 ปุ่มเรียงแนวตั้ง, ≥390 เคียงข้าง); ตารางเอกสารมี horizontal scroll ที่จอแคบ
- ยังไม่มีปุ่มสั่ง retry event ที่ `dead` (replay เกิดอัตโนมัติเฉพาะตอนผูก Core)
- ข้อมูลทดสอบทั้งหมดใน disposable DB (ลบได้)

## เพิ่มเติม: ปุ่ม retry event ที่ค้าง (2026-12-20)

- ปุ่ม "ส่งข้อมูลบัญชีที่ค้างซ้ำ" ใน `/staff/contracts` → `POST /api/bridge-sync/retry` → `retryFailedEvents` (เฉพาะ `dead`/`awaiting_link` ของร้านตัวเอง)
- ทดสอบ: ใส่ event `dead` (attempts 3) ของร้าน `1` → คลิกปุ่ม → จอแสดง "ส่งซ้ำสำเร็จ 1 รายการ" · outbox เปลี่ยนเป็น **success** attempts 1 · Core `bridge_sync_log` ได้ `INV004` ฿300
- คลิกซ้ำเมื่อไม่มีรายการค้าง → "ไม่มีรายการค้างส่ง"
- ภาพ: `service-contract-retry-success-2026-12-20.png`
- Commit: Service `2e1bb58`
