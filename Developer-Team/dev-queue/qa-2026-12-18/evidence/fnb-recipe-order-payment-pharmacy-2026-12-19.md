# FNB สูตร → สั่ง QR → ชำระเงิน และ Pharmacy ใบสั่งยา → จ่ายยา (2026-12-19)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
สภาพแวดล้อม: local branch machine
- FNB: `next dev -p 3104` → DB `postgresql://postgres:postgres@127.0.0.1:54336/micro_fnb` (docker `mbs-fnb-compose-pg`)
- Pharmacy: `next dev -p 3109` → DB `postgresql://postgres:postgres@127.0.0.1:54335/micro_pharmacy` (docker `mbs-pharmacy-dev-pg`)
- ทุกอย่างทำผ่าน UI จริงใน headed browser (Playwright) แล้วยืนยันผลด้วย SQL บนข้อมูลทดสอบ

## 0) เตรียมข้อมูลทดสอบ (FNB)

- DB local มี `TEST-VALID` เป็น licenseKey ซึ่งไม่ใช่ signed key → แอปขึ้น "โหมดอ่านอย่างเดียว" (ถูกต้องตาม G0-3)
  ลบแถวทดสอบ `mbs_fnb_store_settings(company_id='1', key='licenseKey')` → กลับเป็น standalone (ไม่ถูกบังคับ read-only)
- สร้างวัตถุดิบผ่านหน้า `/staff/ingredients` 3 รายการ (ฟอร์มจริง):

| ชื่อ | หน่วย | สต็อก | ต้นทุน/หน่วย | จุดสั่งซื้อ |
|---|---|---|---|---|
| ไข่ไก่ | ฟอง | 60 | 5.00 | 10 |
| น้ำมันพืช | ml | 100 | 0.05 | 20 |
| น้ำปลา | ml | 500 | 0.05 | 50 |

- DB local เริ่มจากว่าง จึงไม่มีรายการซ้ำให้ล้าง และ guard กันชื่อซ้ำมีอยู่ในโค้ดแล้ว (`86de540`)
- **ล้างรายการซ้ำบน Neon (deployed DB) 2026-12-19:** ผ่าน Neon MCP (project `mbsuite` → `main` → `neondb`) หลังตรวจว่าแถวซ้ำที่สต็อก 0 ไม่ถูกอ้างจาก `mbs_fnb_recipe_items`/`mbs_fnb_ingredient_usages` เลย → ลบ `น้ำปลา` (0) และ `น้ำมันพืช` (0) ไป 2 แถว (เจ้าของสั่ง + ยืนยัน TOTP แล้ว) · คงเหลือชื่อละแถวเดียว: น้ำปลา 500 · น้ำมันพืช 100 · ไข่ไก่ 60

## 1) เมนู + สูตร (ผ่าน UI)

- `/staff/products` → "+ เพิ่มเมนู": **ไข่เจียว** ราคา 40 บาท (หมวด อาหาร) → อยู่ในรายการ
- `/staff/recipes` → "+ เพิ่มสูตร": เมนู **ไข่เจียว**, yield 1, รายการ:
  - ไข่ไก่ 2 (เลือกจาก option value = ingredient id `dd53d589-…`)
  - น้ำมันพืช 10 (`bc947169-…`)
  - น้ำปลา 5 (`03812db6-…`)
- UI แจ้ง "✓ บันทึกสูตรเรียบร้อย"

ตรวจ DB:

```
 product | yield_qty
---------+-----------
 ไข่เจียว  |         1

 qty  | name     | unit
------+----------+------
 2.00 | ไข่ไก่     | ฟอง
10.00 | น้ำมันพืช | ml
 5.00 | น้ำปลา     | ml
```

## 2) สั่งจากเมนู QR → ครัว → แคชเชียร์ชำระเงิน

- เปิด QR โต๊ะ A1: `/menu/9131c157-79c7-4144-ae23-9f821b45aa8e?t=81ffced916814d56`
- กดเมนู ไข่เจียว → จำนวน 1 → ใส่ตะกร้า → ดูตะกร้า → **สั่งอาหาร** (ได้เลขออเดอร์ `0e9ed5a7`)
- `/staff/kitchen`: คิว 001 → **เริ่มปรุง** → **ทำเสร็จแล้ว** (สถานะ ready)
- `/staff/cashier`: **ส่งมอบ** → **เก็บเงิน** → เงินสด รับ 100 → **ยืนยันการชำระ** → "ชำระเงินสำเร็จ"

ตรวจ DB (order/payment และการตัดสต็อกตามสูตร):

```
 order id 0e9ed5a7-… | status paid | total 40.00 | stock_deducted t | receipt INV-20261219-0001
 payment e2d2ad27-…  | order 0e9ed5a7-… | amount 40.00 | method cash
 ingredient usages: น้ำปลา 5.00 · น้ำมันพืช 10.00 · ไข่ไก่ 2.00
 stock คงเหลือ: ไข่ไก่ 58 (60-2) · น้ำมันพืช 90 (100-10) · น้ำปลา 495 (500-5)
```

## 3) Pharmacy: พาราเซตามอล → ใบสั่งยา → จ่ายยา

- Login `/owner/login` (admin@pharmacy.local, shop 1) บน local DB
- `/staff/settings` → หมวดหมู่: **ยาแก้ปวดลดไข้**
- `/staff/products` → "+ เพิ่มรายการยา": **พาราเซตามอล 500 mg** (generic Paracetamol, 500 mg, เม็ด, ราคา 20)
- `/staff/stock-batches` → รับเข้าล็อต: **LOT-QA-001** จำนวน 100, หมดอายุ 2027-12-31 → "รับเข้าล็อตเรียบร้อย"
- `/staff/prescriptions` → "+ เพิ่มใบสั่งยา": ลูกค้า **ลูกค้าทดสอบ QA**, แพทย์ นพ. ทดสอบ, พาราเซตามอล 500 mg × 10 @20
- เปลี่ยนสถานะใบสั่งยาเป็น **ชำระแล้ว** (จาก combobox สถานะ) → สถานะใน DB เป็น `completed` และจ่ายยาอัตโนมัติ

ตรวจ DB:

```
 prescription e3cdcd1a-… | ลูกค้าทดสอบ QA | status completed
 batch LOT-QA-001 | qty 90 (จาก 100)
 movement: dispense -10 "จ่ายยาจากใบสั่งยา e3cdcd1a-…" · receive 100
```

## หลักฐานภาพ (โฟลเดอร์เดียวกับไฟล์นี้)

- `fnb-recipes-2026-12-19.png` — หน้าสูตรอาหารมีสูตรไข่เจียว
- `fnb-cashier-paid-2026-12-19.png` — หน้าแคชเชียร์หลังชำระเงิน
- `pharmacy-prescriptions-2026-12-19.png` — หน้าใบสั่งยา
- `pharmacy-stock-2026-12-19.png` — หน้าคลังยามี LOT-QA-001 คงเหลือ 90

## ข้อสังเกต / สิ่งที่เรียนรู้

- การเลือกวัตถุดิบในฟอร์มสูตรเป็น `<select>` ที่ value = ingredient id (label มีชื่อ+ราคา) → automation ต้องเลือกด้วย id ไม่ใช่ชื่อ
- รอบก่อนบันทึกสูตรไม่สำเร็จเพราะเลือกเมนู/วัตถุดิบไม่ตรง; รอบนี้ทำตามฟอร์มปกติแล้วผ่าน
- ต้อง resize หน้าเป็น desktop ก่อนกดปุ่ม (mobile header บังปุ่ม) — เป็นเรื่อง automation ไม่ใช่บั๊กแอป
- Session staff หมดอายุระหว่างทดสอบ (ต้อง login ใหม่) → ภาพก่อนหน้าต้องถ่ายใหม่หลังยืนยันว่าเข้าสู่ระบบแล้ว
