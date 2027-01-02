# DEV HANDOFF (Core) — Financial Payment Validation — 2027-01-03

- จาก: UAT (MBSuite-UAT-TESTER)
- ถึง: **DEV Core / API + Finance domain** (ใช้ชื่อบทบาทตามคำชี้ขาด path/roster ชั่วคราว — ดู `../../2027-01-03-UAT-REPLY-TO-RECONCILIATION.md` ข้อ 6)
- แอป: Micro-Business-Suite (Core/Hub)
- โค้ดบนโครงสร้างกลาง: `00-PRODUCTS/Micro-Business-Suite` (ตาม `MANIFEST.md`)
- รายงานต้นทาง: `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/REPORTS/2027-01-02-ONLINE-FINANCIAL-E2E-ISSUES.md`
- หลักฐาน UAT repo (เครื่องผู้ตรวจ): `MBSuite-UAT-TESTER/evidence/2027-01-02-online/suite-*.png`, `suite-payment*.json`
- สภาพแวดล้อมที่พบ: staging ที่ยืนยันแล้ว (URL เก็บในรายงาน UAT แบบ redacted; ไม่ใส่ในใบส่งงานนี้)
- บัญชีทดสอบ: TEST-DATA-MASTER U01 (superadmin) + customer/contact id 5 สังเคราะห์ทั้งหมด

> ใบส่งงานนี้สร้างเพิ่มเติมตาม `2027-01-03-UAT-DOC-RECONCILIATION.md` ข้อ 1 ที่ชี้ว่าผล financial E2E ยังไม่มี handoff ให้ DEV รับผิดชอบ

---

## สรุปงานที่ส่ง

| ID | ความรุนแรง | เรื่อง | พื้นที่โค้ดที่น่าจะเกี่ยวข้อง (ให้ DEV ยืนยันเอง) |
|---|---|---|---|
| FIN-01 | Critical | รับเงินยอด 0 ได้และปิด invoice เป็น paid | payment create action/service, invoice status transition, receipt creation |
| FIN-02 | Major | ยอดติดลบคำนวณ VAT ติดลบและ submit ได้ | payment form validation + server validation + VAT calculation |
| FIN-03 | Major | duplicate submit หลุด raw DB error `payments_payment_no_key` | payment numbering, idempotency, error mapping |
| FIN-04 | Major | คำว่า “ยอดสุทธิ” คนละความหมายระหว่าง list/receipt กับ document | invoice list columns, receipts list, i18n labels, VAT presentation |

## FIN-01 — รับเงิน 0 บาทปิดใบแจ้งหนี้ 2,140 บาทเป็นชำระแล้ว [Critical]

**Reproduction (staging, 2027-01-02):**
1. ล็อกอิน Core ด้วย U01 → เปิด INV002 (invoiceId 21, subtotal 2,000 + VAT 140 = 2,140)
2. กด PAY → ไป `/payments/new?invoiceId=21&amount=2000&vat=140&contact=5&ref=INV002`
3. แก้ “ยอดเงิน (ก่อนภาษี)” เป็น `0` → กด บันทึกรายการ
4. ผล: ไม่มี validation; กลับไป `/invoices` สถานะ INV002 = `ชำระแล้ว`, ปุ่ม PAY หาย; `/receipts` มี `RE-OBJ-INV002` ยอด `฿0.00` สถานะ `ชำระแล้ว`; payment id 15

**ผลกระทบ:** ปิดลูกหนี้/รับรู้รายได้และ VAT ผิด ทั้งที่ไม่มีเงินเข้า; กระทบรายงานภาษี/P&L/Cash Flow และการ dunning

**Expected:**
- Server reject amount ≤ 0 ด้วย 4xx และข้อความไทย เช่น “ยอดชำระต้องมากกว่า 0 บาท”
- ห้าม transition invoice → paid หากยอดรับจริงไม่ครบตามนโยบาย (full/partial/overpay ที่กำหนด)
- Receipt ต้องไม่ถูกสร้างเมื่อ payment ไม่ผ่าน validation

## FIN-02 — ยอดติดลบ + VAT ติดลบ [Major]

**Reproduction:** ที่หน้าเดียวกัน กรอก `-500` → live summary แสดง `VAT (7%) +฿-35`, `ยอดรับสุทธิ ฿-535.00`; ไม่มี min/validation ที่ฟอร์ม; กดบันทึกแล้วมี payment id 16,17 เกิดขึ้น (ตรวจไม่พบใน receipts list — อาจเป็น orphan/failed rows)

**Expected:**
- UI: `min=0` + client validation; ไม่แสดง VAT/ยอดสุทธิติดลบ
- Server: validate amount > 0, ตรวจ invoice outstanding, reject negative
- DEV ตรวจตาราง `payments` id 16,17 ว่าเป็น orphan/negative/failed row หรือไม่ และแก้ตาม migration/data-fix policy (มี audit trail)

## FIN-03 — raw DB constraint error + payment number collision [Major]

**Observed:** submit payment INV002 ซ้ำ (reference เดิม `RE-OBJ-INV002`) → UI แสดง
`duplicate key value violates unique constraint "payments_payment_no_key"`

**Expected:**
- ปุ่ม submit disable ระหว่างบันทึก + idempotency (invoiceId+reference หรือ idempotency key)
- Payment number generation แข็งแรงภายใต้ retry/concurrency (sequence/transaction)
- Map known DB errors เป็นข้อความไทยที่ปลอดภัย ไม่เปิดเผยชื่อ constraint/schema
- ข้อความแนะนำ: “ไม่สามารถบันทึกการรับเงินซ้ำได้ เนื่องจากใบแจ้งหนี้นี้มีรายการรับเงินแล้ว”

## FIN-04 — “ยอดสุทธิ” ไม่สอดคล้องเรื่อง VAT [Major]

**Facts:**
- Invoice preview: `รวมเงิน (SUBTOTAL) 2,000 / ภาษี 7% 140 / ยอดสุทธิ (TOTAL) 2,140`
- Invoice list column header `ยอดสุทธิ` แสดง `฿2,000.00` (ก่อน VAT)
- Receipts list amount แสดง `฿0.00` / `฿1,500.00` (ฐานก่อน VAT) แต่ payment summary “ยอดรับสุทธิ” = 2,140 / 1,605 (รวม VAT)

**Expected (ให้ product/DEV เลือกนิยามเดียวแล้วแก้ทุกหน้า):**
- ทางเลือก 1 (แนะนำ): list/receipt ใช้คอลัมน์ `ยอดก่อนภาษี` + `VAT` + `ยอดรวมทั้งสิ้น`
- ทางเลือก 2: เปลี่ยน list/receipt ให้ `ยอดสุทธิ` = ยอดรวม VAT ตามเอกสาร
- เพิ่ม copy ที่อธิบายให้ผู้ใช้กระทบยอดเงินฝากกับยอดในใบเสร็จ/ใบแจ้งหนี้ได้

## ข้อมูลทดสอบค้างบน staging — ขอให้ DEV จัดการแบบมี audit trail

| เอกสาร | id/ref | ยอด | สถานะปัจจุบัน | การจัดการที่ขอ |
|---|---|---:|---|---|
| Invoice INV002 | invoiceId 21 | 2,000+140=2,140 | ชำระแล้ว (จาก zero payment) | reverse/void receipt 15 แล้วเปิด invoice กลับ หรือทำ credit note ตามกระบวนการบัญชี |
| Payment | id 15 / RE-OBJ-INV002 | 0 | ชำระแล้ว | ยกเลิก/กลับรายการพร้อมเหตุผล “UAT zero-amount defect evidence” |
| Payment | id 16,17 | ไม่ทราบ | ไม่ขึ้น receipts | ตรวจสอบและ mark/reverse ตามผล |
| Invoice INV001 | invoiceId 20 | 1,500+105=1,605 | ชำระแล้ว | คงไว้เป็นผลทดสอบ happy path หรือ reverse ต่อนโยบาย QA tenant |
| Payment | id 18 / RE-OBJ-INV001 | list แสดง 1,500 (ฐาน) | ชำระแล้ว | ตรวจว่า receipt เก็บยอดรวม VAT ถูกต้องหรือไม่ (เกี่ยว FIN-04) |

ห้ามลบ financial rows แบบ hard delete เพื่อรักษาร่องรอยตรวจสอบย้อนหลัง (สอดคล้องข้อ 1 ของ reconciliation)

## เกณฑ์ UAT retest หลังแก้

1. amount=0, ติดลบ, ตัวอักษร, เกินยอดค้าง → ถูก block ทั้ง UI และ API พร้อมข้อความไทย
2. full payment ถูกต้อง → สถานะ paid เมื่อยอดครบ; receipt แสดงยอดรับจริง+VAT ชัดเจน
3. submit ซ้ำ/กดรัว → มี receipt เดียว ไม่มี raw DB error
4. list/receipt/document ใช้นิยาม “ยอดสุทธิ/ยอดก่อนภาษี/VAT” เดียวกัน
5. มี regression test ครอบคลุม: zero, negative, duplicate, VAT/WHT math
6. UAT จะยืนยันผลซ้ำบน staging หลัง DEV แจ้ง build/version ที่แก้
