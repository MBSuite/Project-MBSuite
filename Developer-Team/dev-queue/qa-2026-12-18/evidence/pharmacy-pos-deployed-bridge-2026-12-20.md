# Pharmacy POS deployed sale + bridge token rotation (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง · TOTP ยืนยันแล้วทุกรอบที่แตะ env/DB

## 1) ขายจริงบน deployed (Pharmacy)

- หน้า `/staff/pos` (หน้าใหม่) เปิดใช้งานได้บน deployed
- ทดสอบครั้งแรก: `QA Paracetamol 500` ไม่มีสต็อก → ระบบปฏิเสธถูกต้อง "สต็อกไม่เพียงพอ" (order `35c34082` ค้าง pending)
- ตรวจสาเหตุ: สินค้าที่มีสต็อกเป็นของคนละร้าน (`R9VH4HU`) ไม่ใช่ร้านทดสอบ `RYTZ5YJ` → tenant isolation ถูกต้อง ไม่ใช่บั๊ก
- เติมสต็อกให้ร้านทดสอบ: batch `POS-QA-001` (+20) พร้อม movement `receive` (Neon, หลัง TOTP)
- ขายซ้ำ → **"ชำระเงินสำเร็จ ฿15.00 · ใบเสร็จ INV-20261220-0001"**
- DB: order `c81b84e9` = paid ฿15 + ใบเสร็จ

## 2) Bridge token rotation

- พบว่า `MBS_BRIDGE_TOKEN` ไม่มีที่ deployment Pharmacy (มีแค่ `MBS_HUB_URL`) → event ถูกข้าม
- Rotate token ใหม่ชุดเดียวและตั้งที่ **Core, Rental, Hotel, Pharmacy** + ตั้ง `MBS_BRIDGE_TOKEN_MAP` ที่ Core
- สั่ง redeploy Rental, Hotel, Pharmacy

## 3) ยังไม่ปิด

- ยังไม่มี `pharmacy.sale.paid` ใน `bridge_sync_log` เพราะ deployment ยังไม่เสร็จ/ Core ต้องเป็น commit ที่มี `5bf8873`
- โค้ดที่เกี่ยวข้อง: Core `5bf8873` · Pharmacy `f880823` (event) และ `3d4dee9` (หน้า POS)
- หน้า POS local ยืนยันเต็มวงแล้ว (ดู `pharmacy-pos-page-2026-12-20.md`)

## ปิดงาน E2E (สำเร็จ)

- ร้าน `RYTZ5YJ` ผูกกับ Core company 1 ผ่านหน้า `/staff/settings` ด้วยรหัสลิงก์ (module_links = active)
- ขายจริงบน deployed: "ชำระเงินสำเร็จ ฿15.00 · ใบเสร็จ INV-20261220-0003"
- outbox: `pharmacy.sale.paid` = **success** (attempts 1)
- `bridge_sync_log`: **success** → `invoice_number INV005` (id 8), `payment_no BRG-PHARM-8`, total 15, order `7615973b`
- หมายเหตุ: รหัสลิงก์เป็นแบบใช้ครั้งเดียวและหมดอายุ 15 นาที (ไม่บันทึกค่าในเอกสาร)
