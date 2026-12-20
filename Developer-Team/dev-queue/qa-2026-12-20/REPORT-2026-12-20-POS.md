# QA REPORT 2026-12-20 — Pharmacy `/staff/pos` (ขายหน้าร้าน)

> งาน: “ทำหน้า /staff/pos ของ Pharmacy ตามแผน” (แผนจากเซสชัน 2026-12-20 seq 8978–9002: DB มีตารางครบ ไม่ต้อง migration; ที่ขาดคือหน้า POS + ต่อ API เดิม + ตัดสต็อก FEFO หลังชำระ + หลักฐาน)

## สรุปผล

**ผ่าน (local E2E จริงในเบราว์เซอร์)** — หน้า POS ใช้งานได้ครบวง: เลือกยา → ตะกร้า → ชำระเงิน (เงินสด/QR) → ใบเสร็จ → ตัดสต็อก FEFO → StockMovement → outbox `pharmacy.sale.paid` ส่งถึง hub สำเร็จ

| ข้อ | ผล | หลักฐาน |
|---|---|---|
| หน้ายาแสดงราคา + คงเหลือรวมจากล็อตไม่หมดอายุ | ✅ 100 (10+90) | `pos-desktop-1280.png` |
| เพิ่มยา/ปรับจำนวน/ลบในตะกร้า | ✅ | `pos-cart-1280.png` |
| ชำระเงินสด → order paid + receipt | ✅ `INV-20261220-0001` ฿20 | `pos-db-verification.txt` |
| ชำระ QR → receipt | ✅ `INV-20261220-0002` ฿100 | `pos-cart-qr-1280.png`, `receipt-pos-sale.png` |
| ตัดสต็อก FEFO (ล็อตหมดอายุก่อน) | ✅ LOT-NEAR 10→9→4, LOT-FAR 90 ไม่ถูกแตะ | `pos-db-verification.txt` |
| StockMovement `dispense` ผูก order | ✅ 2 รายการ (reason “ขายหน้าร้าน (POS) …”) | `pos-db-verification.txt` |
| Bridge event → mock hub | ✅ `pharmacy.sale.paid` success ×2, hub ได้รับ 2 payload | `pos-db-verification.txt` |
| กันสต็อกไม่พอ | ✅ 409 “สต็อกไม่เพียงพอสำหรับ … ” — order ยัง pending, payment 0 แถว, ล็อตไม่เปลี่ยน | log การรันในรายงานนี้ |
| Responsive 320/390/768/1280 | ✅ ไม่มี horizontal overflow, console error 0 | `pos-mobile-320.png`, `pos-mobile-390.png`, `pos-tablet-768.png`, `pos-desktop-1280.png` |
| typecheck / lint (ไฟล์ที่แก้) / build | ✅ ผ่าน (`/staff/pos` อยู่ใน route list) | build log |

## บั๊กที่พบระหว่างทำ และแก้แล้ว

1. **`POST /api/orders` พังทุกครั้ง (500)** — ใน transaction ใช้ `orderId: order.id` (ตัวแปรนอกที่ยังไม่ถูกกำหนดค่า) แทน `orderId: ord.id` → `ReferenceError: Cannot access 'order' before initialization` กดชำระเงินไม่ได้เลย ทุกครั้ง
   - **แก้:** `app/api/orders/route.ts` → `orderId: ord.id`
   - **ยืนยันหลังแก้:** สร้างบิลผ่าน API = 201 และขายผ่าน UI ได้จริง 2 บิล
2. **ไม่มี logic ตัดสต็อกตอนรับชำระเงิน** (มีเฉพาะใบสั่งยา) → เพิ่มใน `POST /api/payments` และ `POST /api/payments/batch` ด้วย helper กลาง `lib/stock-fefo.ts` (FEFO, ไม่จ่ายล็อตหมดอายุ, atomic decrement, rollback ทั้ง transaction เมื่อไม่พอ)

## ข้อจำกัด/ค้าง (ตามจริง)

- **เภสัชกร (`pharmacist`) ยังไม่เห็นเมนู POS** เพราะ `POST /api/payments` จำกัด role `cashier`/`admin` (นโยบายเดิม) — ถ้าต้องการให้เภสัชกรขาย/รับเงินได้ ต้องอนุมัติเปลี่ยนนโยบาย role ก่อน
- ไม่มี flow คืนเงิน/คืนยา (reversal) หลังชำระแล้ว และยังไม่กันสต็อกตอนสร้างบิล (ตรวจตอนชำระเท่านั้น)
- การทดสอบรอบนี้อยู่บน local Docker Postgres + production build (`next start` 3110) + mock hub (5999) ไม่ได้แตะ deployed/prod DB
- lint ทั้ง repo ยังมี error เดิม (ไม่ใช่ไฟล์งานนี้) ที่ `app/staff/(workspace)/products/page.tsx:215` `react-hooks/set-state-in-effect`; ไฟล์ที่แก้ในรอบนี้ผ่าน eslint ทั้งหมด

## สภาพแวดล้อมทดสอบ

- DB: `mbs-pharmacy-dev-pg` (127.0.0.1:54335/micro_pharmacy) — ข้อมูลทดสอบทั้งหมด
- App: `next start -p 3110` (production build) ด้วย `DATABASE_URL` local, `MBS_HUB_URL=http://127.0.0.1:5999`, `MBS_BRIDGE_TOKEN=test-token`
- Hub: mock `POST /api/bridge/sync` → `{success:true}` (`/tmp/opencode/mock-hub.mjs`)
- ร้านทดสอบ: สมัครใหม่ผ่าน UI `R4F45XA` (pos.qa.20261220@example.com) แล้วตั้ง `core_company_id=1` ตรง DB เพื่อจำลองการผูก Core (ตามปกติทำผ่านหน้า settings)

## ไฟล์ที่แก้

- `app/staff/(workspace)/pos/page.tsx` (ใหม่) — หน้า POS
- `components/staff/shell.tsx` — เมนู POS (admin/cashier)
- `lib/stock-fefo.ts` (ใหม่) — FEFO helper + `isExpiredBatch` กลาง
- `app/api/orders/route.ts` — แก้บั๊ก TDZ
- `app/api/payments/route.ts`, `app/api/payments/batch/route.ts` — ตัดสต็อก FEFO ใน transaction
- `app/api/prescriptions/[id]/route.ts` — ใช้ `isExpiredBatch` จาก helper กลาง
- `README.md`, `AGENTS.md`, `MAINTENANCE.md` — เอกสารตรงกับโค้ด
