# แก้ตามรายงาน Site Map Core (2026-12-21)

อ้างอิงรายงาน: 80 routes, พบ 7 หน้า UX มีปัญหา

| ID | หน้า | ผลตรวจซ้ำ | การแก้ |
|---|---|---|---|
| CORE-21-01 | `/admin/groups`, `/admin/members` | หน้ามี spinner อยู่แล้ว ใช้เวลา ~4 วิ (cold start + auth/queries) | ไม่ใช่หน้าค้าง; วัดเวลาและบันทึก (การ optimize API แยกงาน) |
| CORE-21-02 | `/payments/edit/1`, `/payments/print/1` | ไม่ค้างตลอด: หลัง API 404 (~4 วิ) ขึ้น "ไม่พบข้อมูล" | จำกัดเวลาการเรียก API ด้วย `AbortSignal.timeout(15000)` |
| CORE-21-03 | `/invoices/edit/19` | id ที่มีอยู่แสดงฟอร์มปกติ; id ที่ไม่มีเดิมไม่แสดงอะไรเลย | แทน `notFound()` ด้วยข้อความ "ไม่พบใบแจ้งหนี้" + ปุ่มกลับรายการ (ทดสอบ `999999` แล้ว) |
| CORE-21-04 | `/expenses/1/wht53`, `/inventory/edit/1` | 404 ถูกต้องตาม id ที่ไม่มี; รายการจริงมีลิงก์แก้ไขของแถวที่มีอยู่ | ยืนยันว่าเป็นพฤติกรรมถูกต้อง ไม่แก้โค้ด |
| CORE-21-05 | Terms/Privacy/Help ไม่มีลิงก์ใน sidebar | — | เพิ่ม "ข้อกำหนด · ความเป็นส่วนตัว · ช่วยเหลือ" ที่ด้านล่าง sidebar (`2fdb9f3`) |
| เพิ่ม | Terms ขาด IP/refund, Privacy ขาด DPO | — | เพิ่มหัวข้อทรัพย์สินทางปัญญา, คืนเงิน/ยกเลิก, DPO/PDPC contact (`01e5c0b`) |

## หลักฐาน (deployed หลัง deploy)
- sidebar มีครบ: `ข้อกำหนด`, `ความเป็นส่วนตัว`, `ช่วยเหลือ`
- `/payments/edit/1`: `loading:false, notFound:true`
- `/invoices/edit/999999`: `hasMsg:true, hasBack:true`
- `/terms`: มี "ทรัพย์สินทางปัญญา" และ "การคืนเงิน"
- `/privacy`: มี "DPO" และ "สคส"

## Commit (Core)
`2fdb9f3` sidebar/not-found/abort · `01e5c0b` legal content

## ตรวจซ้ำรอบสอง (deployed หลัง deploy 2fdb9f3/01e5c0b)
- CORE-21-01: ทั้ง `/admin/groups` และ `/admin/members` มี spinner แสดงทันทีตั้งแต่ render แรก (ข้อมูลใช้เวลาประมาณ 4 วิจาก cold start) → ผ่านเกณฑ์ "spinner ชัดเจนภายในไม่กี่วินาที"
- CORE-21-02: `/payments/edit/1` หลังรอ → `loading:false, notFound:true` (ไม่ค้างตลอด) + timeout 15 วิ
- CORE-21-03: `/invoices/edit/19` (มีจริง) แสดงฟอร์มได้; `/invoices/edit/999999` แสดงข้อความ+ปุ่มกลับ
- CORE-21-04: ฐานข้อมูล production ไม่มีสินค้า (`products` = 0 แถวทุกบริษัท) จึงไม่มี edit id ที่ใช้ได้จริง; โค้ดมีลิงก์ `/inventory/edit/<id>` ต่อแถวอยู่แล้ว (แสดงเมื่อมีข้อมูล)
- CORE-21-05: sidebar มี "ข้อกำหนด · ความเป็นส่วนตัว · ช่วยเหลือ" บน deployed แล้ว

## MODE: DEV ตอบรีเทสต์รอบ 3 (2026-12-21 หลัง deploy 9bcf37d)
วัดเวลาจริงจาก deployed (นับจนเนื้อหาขึ้น ไม่ใช่ snapshot เดียว):
- `/admin/groups`: เนื้อหาขึ้นใน ~2.2 วินาที (ไม่มี "กำลังโหลด" ค้าง)
- `/admin/members`: เนื้อหาขึ้นครบ (ไม่มี "กำลังโหลด")
- `/payments/edit/1`: ~1.1 วินาที → แสดง "ไม่พบข้อมูล" (id 1 ไม่มีจริง)
- `/payments/print/1`: แสดง "ไม่พบข้อมูล"
- `/invoices/edit/19`: แสดง spinner ทันที แล้วฟอร์มขึ้นครบ (TOTAL PRE-VAT / GRAND FINAL ฿1,605)
- API `/api/invoices/19`: 200 ใน ~0.68 วินาที

ข้อจำกัด: Vercel function + Neon มี overhead พื้นฐาน ~0.6 วินาที/คำขอ (วัดจาก `/api/health`) จึงไม่ถึงระดับ sub-second จากโค้ดอย่างเดียว
ขอให้ TESTER รีเทสต์ด้วยการรอ ≥3 วินาทีก่อนตัดสินว่าค้าง
