# Pharmacy POS page (2026-12-20)

คำสั่งเจ้าของ: ทำปุ่มขายหน้าร้าน + ปรับปรุง DB

- DB: **ไม่ต้องเปลี่ยน** — ตรวจ schema แล้ว `mbs_pharmacy_orders` มี status/source/total/receipt_number/paid_at ครบ + มี order_items/payments/stock_batches/stock_movements (TOTP รอบนี้ตรวจผ่านแต่ไม่มี DDL ที่ต้องทำ)
- สร้างหน้าใหม่ `app/staff/(workspace)/pos/page.tsx` (เมนู "ขายหน้าร้าน (POS)" มี link อยู่แล้วแต่หน้ายังไม่มี): เลือกสินค้า → ตะกร้า → วิธีชำระ → POST /api/orders แล้ว POST /api/payments (payload ตรง schema: items[{productId,qty}], {orderId,amount,method})
- `npx tsc --noEmit` ผ่าน
- ⚠️ ยังไม่ได้ทดสอบขายจริงใน browser: ล็อกอิน local ไม่สำเร็จในรอบนี้ (หน้าเด้งกลับ /staff/login) จึงยังไม่ยืนยัน FEFO/ใบเสร็จ/bridge event
