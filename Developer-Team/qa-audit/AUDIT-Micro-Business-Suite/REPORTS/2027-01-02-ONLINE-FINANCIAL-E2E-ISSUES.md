# Online Financial E2E Issue Record — Micro-Business-Suite (2027-01-02)

- Environment: confirmed staging URL (redacted; supplied via chat, not stored in repo)
- Tester role: UAT owner, full-scope testing authorized
- Account: TEST-DATA-MASTER U01 superadmin; synthetic QA customer/contact id 5
- Main evidence report: `MBSuite-UAT-TESTER/reports/2027-01-02-ONLINE-FINANCIAL-E2E-SUITE.md`
- Evidence: `MBSuite-UAT-TESTER/evidence/2027-01-02-online/` (`suite-*.png`, `suite-payment*.json`, `suite-invoice-create.json`)

## Issue Log

| ลำดับ | หน้า / URL | หมวด | อุปกรณ์ | ความรุนแรง | รายละเอียดปัญหา | ข้อเสนอแนะ/ข้อความแก้แล้ว |
| --- | --- | --- | --- | --- | --- | --- |
| FIN-01 | `/payments/new` → invoice INV002 (id 21) | UX/Financial logic | Desktop 1440 | Critical | ยอมให้บันทึกรับเงินยอด **0** ได้ และเปลี่ยนสถานะใบแจ้งหนี้มูลค่า **2,140 บาท (รวม VAT 140)** เป็น **“ชำระแล้ว”** พร้อมสร้างใบเสร็จ `RE-OBJ-INV002` (payment id 15) ยอด ฿0.00 ทำให้รายงานรายรับ/ภาษี/ลูกหนี้ผิดและปิดยอดหนี้ทั้งที่ไม่มีเงินเข้า | บล็อกทั้ง client และ server เมื่อยอด ≤ 0; ตรวจยอดคงค้างของ invoice และนโยบาย partial/overpayment; ห้ามเปลี่ยนสถานะเป็น paid ถ้ายอดรับสุทธิไม่ครบตามเกณฑ์; ข้อความแนะนำ: “ยอดชำระต้องมากกว่า 0 และต้องไม่เกินยอดค้างชำระ {amount} บาท” |
| FIN-02 | `/payments/new` | UI/Validation/Financial | Desktop 1440 | Major | กรอกยอด **-500** แล้วระบบคำนวณ `VAT +฿-35`, `ยอดรับสุทธิ ฿-535` โดยไม่มี validation กันค่าลบทั้งหน้าฟอร์ม; มี payment id 16/17 เกิดขึ้นหลังกด submit แต่ไม่แสดงในรายการใบเสร็จ (อาจมี orphan/negative rows — ต้องตรวจตาราง `payments`) | ใส่ `min=0`, validate ก่อน submit, และ server-side check; ตรวจ/แก้ข้อมูล payment id 16,17; แสดงข้อความ “ไม่สามารถกรอกยอดติดลบได้” |
| FIN-03 | `/payments/new` (duplicate submit INV002) | UX/Error handling | Desktop 1440 | Major | เกิดข้อความ error ดิบฐานข้อมูล `duplicate key value violates unique constraint "payments_payment_no_key"` บนหน้าเว็บ โดยเปิดเผยชื่อ constraint และบ่งชี้ปัญหาการชนเลขที่ payment/การกดซ้ำ อาจสร้าง record บางส่วนก่อนล้มเหลว | ทำ idempotency (ปุ่ม submit disable หลัง success + dedupe ตาม invoice/reference), สร้างเลขที่ payment อย่างปลอดภัย (sequence/transaction), map DB error เป็นข้อความไทย เช่น “ไม่สามารถบันทึกการรับเงินซ้ำได้ เนื่องจากใบแจ้งหนี้นี้มีรายการรับเงินแล้ว” และไม่แสดงรายละเอียด schema |
| FIN-04 | `/invoices` list + `/receipts` list vs invoice preview | Copy/Financial display | Desktop 1440 | Major | คอลัมน์ **“ยอดสุทธิ”** ในรายการ invoice แสดงยอดก่อน VAT (INV002 = 2,000; INV001 = 1,500) แต่หน้าพรีวิวใช้ **“ยอดสุทธิ (TOTAL)”** = รวม VAT (2,140 / 1,605); รายการใบเสร็จก็แสดงยอดก่อน VAT (0 / 1,500) ส่วนยอดรับสุทธิหน้า payment รวม VAT (2,140 / 1,605) คำเดียวกันแต่คนละนิยาม ทำให้กระทบยอดเงินฝาก/ภาษีผิด | ใช้คำให้สอดคล้อง: คอลัมน์รายการเป็น `ยอดก่อนภาษี` พร้อมคอลัมน์ `VAT` และ `ยอดรวมทั้งสิ้น`; หรือแสดง “ยอดสุทธิ” = ยอดรวม VAT ทุกหน้าตามนิยามเดียว; ใบเสร็จควรแสดงยอดรวมที่รับจริง |

## Verified correct (no issue)
- Invoice line math (qty × price), VAT 7%, grand total, WHT 3% calculation all correct on form and printed preview.
- Invoice creation happy path persists correct line/tax data (invoiceId 20, 21).

## Data cleanup request (QA tenant, synthetic data)
- Invoice 21 / INV002 → marked paid by zero payment id 15 (`RE-OBJ-INV002`); inspect payment ids 16,17.
- Invoice 20 / INV001 → marked paid by payment id 18 (`RE-OBJ-INV001`).
- Request DEV to correct/void via reversal or documented QA cleanup, preserving audit trail. Do not hard-delete financial rows.
