# Core (Micro-Business-Suite) — ใบแจ้งหนี้ + รับชำระเงิน (Neon) 2026-12-20

ผู้ทำ: SubQ Savant (opencode, headless) · เจ้าของ: พี่ฆัง · TOTP ยืนยันแล้ว (`OK`)
สภาพแวดล้อม: deployed `https://micro-business-suite.vercel.app` → Neon `neondb` (project mbsuite, branch main)
บัญชีทดสอบ: `admin@mbsuite.app` (USER_ADMIN)

## 1) ออกใบแจ้งหนี้ใหม่ (คลิกจริง)

1. `/invoices` → "ออกใบแจ้งหนี้ใหม่"
2. เลือกลูกค้า `QA-FLOW Contact 2026-12-18-11-30-57` → Custom Item: `บริการทดสอบ QA 2026-12-20` จำนวน 1 ราคา 500
3. กด **Create Invoice** → กลับหน้ารายการ มีแถว `INV002` ฿500.00

ตรวจ Neon:
```
 invoices id=5 | INV002 | net_amount 500 | status sent | issue_date 2026-12-20 | due 2027-01-04 | contact_id 3 | company 1
```

## 2) รับชำระเงินตามใบแจ้งหนี้ (คลิกจริง)

1. จากปุ่มในแถว → `/payments/new?invoiceId=5&amount=500&vat=35&contact=3&ref=INV002`
2. ฟอร์ม "บันทึกรับเงิน" เติมข้อมูลมาให้ (ลูกค้า QA-FLOW, ฿500, อ้างอิง RE-OBJ-INV002) → เลือกวิธี `Cash (เงินสด)` → **บันทึกรายการ**
3. ข้อความ: "บันทึกสำเร็จแล้วครับพี่! ระบบจัดการภาษีและสมุดรายวันให้เรียบร้อยแล้ว" + มีปุ่มพิมพ์ใบเสร็จ

ตรวจ Neon:
```
 payments id=3 | invoice_id 5 | amount 500.00 | payment_method "Cash (เงินสด)" | vat_amount 35.00 | payment_date 2026-12-20
 invoices id=5 | status paid (เปลี่ยนจาก sent)
 journal_entries ใหม่ 3 รายการ: รายได้จาก #INV002 · ภาษีขาย #INV002 · รับเงินจากใบเสร็จ #RE-OBJ-INV002
```

## หมายเหตุ

- ใช้ข้อมูลทดสอบทั้งหมด; ไม่ได้ลบข้อมูลเดิม
- หน้าจอ/ฟังก์ชันไม่ error; ไม่มีการแก้โค้ดในรอบนี้
