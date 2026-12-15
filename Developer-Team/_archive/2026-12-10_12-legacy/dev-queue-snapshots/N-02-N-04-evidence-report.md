# รายงาน N-02 และ N-04 — Evidence check (อ่านอย่างเดียว)

วันที่: 2026-12-12 | ผู้รายงาน: Nemotron (อ่านอย่างเดียว — ห้ามแก้โค้ด/DB/config, ห้าม push/deploy)

อ้างอิงคำสั่ง: พี่ฆังสั่ง "ทำ N-02 และ N-04" (อ่านก่อน: dev-queue/README.md + dev-queue/Nemotron.md)

---

## N-02 — Evidence check: ไฟล์ T1.4/T1.5 ของ Kiro มีจริงไหม

ตรวจจาก working tree ปัจจุบันใน `00-PRODUCTS/Micro-Business-Suite`

| # | ไฟล์ที่ Kiro อ้าง (T1.4/T1.5) | มีจริงไหม | พบจริงที่ไหน | หมายเหตุ |
|---|---|---|---|---|
| 1 | `app/api/invoices/route.ts` | ❌ ไม่มี | มีเฉพาะ `app/api/invoices/delete/route.ts` | โฟลเดอร์ `invoices/` มีไฟล์เดียวคือ `delete/route.ts` |
| 2 | `app/api/invoices/[id]/route.ts` | ❌ ไม่มี | — | ไม่มี route รายละเอียด/แก้ไข invoice |
| 3 | `app/api/expenses/*` | ❌ ไม่มีโฟลเดอร์ | — | ไม่มี `app/api/expenses/` เลย |
| 4 | expense actions | ✅ มีจริง | `app/expense-actions.ts` | Server Action: `createExpense`, `updateExpense`, `deleteExpense`, `getExpenses`, `getExpensesYearly`, `deleteExpenseJournalEntries` |
| 5 | expense lib | ✅ มีจริง | `lib/expenses.ts` | มีแค่ `EXPENSE_CATEGORIES` + `EXPENSE_CLASSIFICATIONS` (ไม่มี logic) |
| 6 | invoice actions | ✅ มีจริง | `app/actions/invoices.ts` | มีจริง |
| 7 | invoice pages | ✅ มีจริง | `app/invoices/page.tsx`, `app/invoices/new/page.tsx`, `app/invoices/InvoiceRowActions.tsx` | หน้า UI มีจริง |
| 8 | expenses page | ✅ มีจริง | `app/expenses/page.tsx` | หน้า UI มีจริง |

**ข้อสังเกตสำคัญ:** มี build artifact เก่าของ expenses ภายใต้ `.next/server/chunks/ssr/*expenses*` แต่เป็นไฟล์ build output ไม่ใช่ source code จริง ไม่นับเป็น evidence ว่ามี API route จริง

---

## N-04 — Review Pharmacy transition cases (จากโค้ดจริง)

อ่านจาก 3 ไฟล์:
- `app/api/prescriptions/route.ts`
- `app/api/prescriptions/[id]/route.ts`
- `app/api/stock-batches/[id]/route.ts`

### Transition matrix ใบสั่งยา (Prescription)

| Case | พฤติกรรมจากโค้ด | สถานะ |
|---|---|---|
| POST สร้างใบสั่งยา | Schema บังคับ `status = "pending"` เท่านั้น (`z.literal("pending").default("pending")`) | สร้าง completed ตรง ๆ ทำไม่ได้ (by design) |
| PATCH pending → completed | Atomic claim via `updateMany where status="pending"`; หาก claim สำเร็จ → FEFO deduction (expiry asc, batchNo asc) เขียน `StockMovement` type `dispense`; stock ไม่พร้อม → `PrescriptionStockError` → rollback 409 | ✅ ถูกต้อง atomic |
| PATCH pending → cancelled | เปลี่ยนสถานะเท่านั้น **ไม่มี stock reversal** (เพราะยังไม่ได้จ่ายสต็อก) | ✅ ถูกต้อง |
| PATCH completed → pending / cancelled | บล็อกโดย `existing.status !== "pending"` → `invalid_transition` 409 | ✅ กันย้อนสถานะปลาย |
| PATCH cancelled → anything | บล็อกเดียวกัน (สถานะปลาย) | ✅ |
| PATCH เดียวกันกับสถานะเดิม | คืน `ok` ทันที (no-op) ไม่ขัดข้อง | ✅ |
| Concurrent PATCH pending → completed (สอง request พร้อมกัน) | `updateMany` คืน `count !== 1` → `PrescriptionConflictError` → 409 "รายการถูกเปลี่ยนสถานะพร้อมกัน" | ✅ กัน race |
| DELETE ใบสั่งยาที่ status = completed | บล็อก 409 "ไม่สามารถลบใบสั่งยาที่จ่ายยาแล้วได้" (รักษา audit trail / dispense movement) | ✅ |
| DELETE ใบสั่งยาที่ status = pending / cancelled | อนุญาตลบ; `PrescriptionItem` cascade ลบ items ตามไป | ✅ |

### Stock batch (ล็อตยา)

| Case | พฤติกรรมจากโค้ด | สถานะ |
|---|---|---|
| PATCH stock-batch qty (ปรับสต็อก) | ภายใน `prisma.$transaction` อ่านค่าจริงภายใน tx → update → เขียน `StockMovement` type `adjustment` บันทึก delta (`qty - existing.qty`) | ✅ Transactional, ลด stale delta |
| PATCH stock-batch batchNo ซ้ำกับล็อตอื่นในสินค้าเดียวกัน | ตรวจซ้ำภายใน tx → คืน `duplicate` 409 | ✅ |
| PATCH stock-batch expiryDate ผิดรูป | คืน `invalid` 400 | ✅ |
| DELETE stock-batch ที่มี movements (>0) | บล็อก 409 "ไม่สามารถลบล็อตที่มี movement ใด ๆ ได้" | ✅ คง policy เดิม |

---

## รวมตาราง Facts / Risks / Missing evidence

### Facts (จากไฟล์จริง / คำสั่งจริง)

| # | Fact | ที่มา |
|---|------|------|
| F1 | `app/api/invoices/route.ts` **ไม่มีจริง** (มีแค่ `delete/route.ts`) | `ls app/api/invoices/` |
| F2 | `app/api/invoices/[id]/route.ts` **ไม่มีจริง** | 同上 |
| F3 | `app/api/expenses/` **ไม่มีจริง** (ไม่มีโฟลเดอร์) | `find app/api/expenses` exit 1 |
| F4 | expense actions จริงอยู่ที่ `app/expense-actions.ts` (Server Action) | อ่านไฟล์จริง 385 บรรทัด |
| F5 | `lib/expenses.ts` มีจริง แต่เป็นแค่ค่าคงที่ categories/classifications | อ่านไฟล์จริง 16 บรรทัด |
| F6 | POST prescriptions บังคับ `status=pending` เท่านั้น | `prescriptions/route.ts` ล 11 |
| F7 | PATCH prescriptions ใช้ atomic `updateMany where status="pending"` claim กัน concurrent | `[id]/route.ts` ล 65-71 |
| F8 | completed → pending/cancelled ถูกบล็อกเป็น `invalid_transition` 409 | `[id]/route.ts` ล 57-62 |
| F9 | DELETE completed prescription ถูกบล็อก 409 | `[id]/route.ts` ล 161-163 |
| F10 | PATCH stock-batch ทำใน `prisma.$transaction` เขียน `StockMovement adjustment` บันทึก delta | `stock-batches/[id]/route.ts` ล 28-76 |
| F11 | DELETE stock-batch ที่มี movements ถูกบล็อก 409 | `stock-batches/[id]/route.ts` ล 100-102 |

### Risks (ความเสี่ยงที่พบ)

| # | Risk | ระดับ | เกี่ยวข้อง |
|---|------|-------|-------------|
| R1 | Kiro อ้างอิง API routes ที่ไม่มีจริง (`/api/invoices`, `/api/invoices/[id]`, `/api/expenses/*`) → frontend ที่เรียกจะได้ 404; T1.4/T1.5 อาจอ้างอิงไฟล์ผิดหรือเข้าใจผิดว่ามี API | 🔴 Blocker (ถ้า T1.4/T1.5 พึ่ง routes เหล่านี้) | N-02 |
| R2 | expense actions มีจริงแต่ **ไม่มี API route expenses** → ถ้า T1.5 ออกแบบเป็น REST API จะต้องสร้าง route ใหม่ทั้งหมด | 🟠 Friction | N-02 |
| R3 | Pharmacy: **ไม่มี reversal flow** สำหรับ completed prescription (ถูกปิดโดย design ตามคำเตือนในไฟล์) ถ้าอนาคตต้องยกเลิกใบสั่งยาที่จ่ายยาแล้ว จะต้องสร้าง flow reversal ใหม่พร้อม stock reversal | 🟠 Friction | N-04 |
| R4 | Pending → cancelled ไม่มี stock reversal แต่ก็ไม่ต้องมี (ยังไม่จ่ายสต็อก) — ถ้ามี flow อื่นที่จ่ายสต็อกก่อนจะ complete จะชนตรงนี้ | 🟢 ต้องดูเคสจริง | N-04 |
| R5 | Concurrency race บน stock-batch / prescription **ยังไม่ได้ทดสอบจริงบน disposable DB** (จาก QW1-3/QW1-4 ยังเป็น理论เท่านั้น) | 🟠 Friction | N-04 |
| R6 | ข้อความ error เป็นภาษไทยบางจุดต้องรีวิวเรื่องสะกด (จาก QW1-3 หมายเหตุ) | 🟢 Delight/Minor | N-04 |

### Missing evidence (สิ่งที่ยังไม่มี / ยังต้องรอ)

| # | Missing evidence | เหตุผล |
|---|------------------|---------|
| M1 | Runtime/DB test สำหรับ concurrent transition (สอง PATCH pending→completed พร้อมกันบน disposable DB) | ยังไม่ได้รันทดสอบจริง |
| M2 | Test กรณี POST `status=completed` bypass (พยายามสร้าง completed ตรง ๆ ผ่าน API) | Schema บล็อกอยู่แล้ว แต่ยังไม่มี test ยืนยัน |
| M3 | Test กรณี stock ไม่พอ (insufficient stock → 409 rollback) บน disposable DB | ยังไม่ได้รัน |
| M4 | T1.4/T1.5 implementation plan ของ Kiro (ไฟล์ `.agents/implementation-plan-bmsuite-2026-12-12.md` ยังไม่ได้อ้างอิงในคิวนี้) | ต้องขอดู plan เพื่อยืนยันว่า T1.4/T1.5 ต้องการ routes ไหน |
| M5 | Pharmacy UI สำหรับ prescriptions/stock-batches — Seaglass audit บอก F3/F5 เพิ่ม UI แต่องค์ความรู้ปัจจุบันบอก "ยังไม่มี dedicated prescription/batch UI" (ความขัดแย้งในเอกสาร) | ต้องยืนยันจริงจาก working tree |

### Recommended next action

1. **สำหรับ N-02:** แจ้งทีม Kiro (หรือผู้รับผิดชอบ T1.4/T1.5) ว่า `app/api/invoices/route.ts`, `/api/invoices/[id]/route.ts`, `/api/expenses/*` **ยังไม่มีจริง** ต้องตัดสินใจว่าจะสร้าง route ใหม่ หรือปรับ frontend ให้ใช้ Server Action (`expense-actions.ts`, `actions/invoices.ts`) แทน
2. **สำหรับ N-04:** Pharmacy transition logic ดูถูกต้องตาม state machine ที่ตั้งไว้ (pending → completed/cancelled เท่านั้น; completed/cancelled เป็นสถานะปลาย) ควรจัดลำดับทดสอบจริงบน disposable DB (concurrent claim, insufficient stock, DELETE blocked) ก่อนพิจารณา reversal flow ในอนาคต
3. **ทั้งสองงาน:** ห้ามแก้โค้ด/DB/config ตามคำสั่ง (อ่าน/รายงานเท่านั้น)
