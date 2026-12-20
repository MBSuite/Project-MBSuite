# Pharmacy POS page (2026-12-20)

คำสั่งเจ้าของ: ทำปุ่มขายหน้าร้าน + ปรับปรุง DB

- DB: **ไม่ต้องเปลี่ยน** — ตรวจ schema แล้ว `mbs_pharmacy_orders` มี status/source/total/receipt_number/paid_at ครบ + มี order_items/payments/stock_batches/stock_movements (TOTP รอบนี้ตรวจผ่านแต่ไม่มี DDL ที่ต้องทำ)
- สร้างหน้าใหม่ `app/staff/(workspace)/pos/page.tsx` (เมนู "ขายหน้าร้าน (POS)" มี link อยู่แล้วแต่หน้ายังไม่มี): เลือกสินค้า → ตะกร้า → วิธีชำระ → POST /api/orders แล้ว POST /api/payments (payload ตรง schema: items[{productId,qty}], {orderId,amount,method})
- `npx tsc --noEmit` ผ่าน
- ✅ ทดสอบขายจริง local ผ่าน browser (หลังแก้สาเหตุ): ล็อกอิน `/staff/login` ด้วย cashier (`qa.cashier@pharmacy.local`) — **admin เข้า staff portal ไม่ได้โดยดีไซน์** (ต้อง `/owner/login`; `canRoleSignInToPortal`)
- ผลขาย: "ชำระเงินสำเร็จ ฿20.00 · ใบเสร็จ INV-20261220-0001"
- DB: order `b9f096ed` paid ฿20 + receipt · payment cash ฿20 · batch `LOT-QA-001` 90→89 · movement `dispense -1` ผูก order
- bridge: local ไม่ได้ตั้ง `MBS_HUB_URL` → ไม่มี outbox (บน deployed จะส่ง `pharmacy.sale.paid`)
