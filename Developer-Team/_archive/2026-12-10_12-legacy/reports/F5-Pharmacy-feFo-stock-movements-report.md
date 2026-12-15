# F5 — Pharmacy: ตัดสต็อก FEFO + StockMovement (prescriptions → completed, stock-batches)

- Task: DISPATCH-2026-12-12-dev-queue (คิว FLINT F5)
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- Commit: **`2170a25`** (feat(pharmacy): deduct stock FEFO and record stock movements on dispensing) (local, author `MBSuite <employee.testuser.001@gmail.com>` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-12
- ผู้ทำ: Flint

## สิ่งที่แก้

### `app/api/prescriptions/[id]/route.ts` (PATCH)
- เมื่อสถานะเปลี่ยนเป็น `completed` (จากสถานะอื่น) จะรัน deduction ของรายการยาที่มี `productId` ภายใน `prisma.$transaction` เดียว
- หากสต็อกไม่เพียงพอ (หรือต้องใช้ lot หมดอายุ) → throw ทำให้ transaction rollback ทั้งหมด (ไม่ตัดเลยบางส่วน) → ตอบ `409`
- ถ้าทุกรายการพร้อม (transaction commit) → อัปเดต prescription status เป็น `completed` ใน transaction เดียวด้วย

### `app/api/stock-batches/route.ts` (POST — รับเข้าล็อต)
- สร้าง batch + `StockMovement` (type `receive`, qty = +qty ของ batch) ใน `$transaction` เดียว
- เพิ่ม `performedById` (ผู้ดำเนินการ) ให้ movement ครบถ้วน

### `app/api/stock-batches/[id]/route.ts` (PATCH)
- เมื่อ `qty` เปลี่ยน (ไม่ใช่ค่าเดิม) → อัปเดต batch พร้อมกับสร้าง `StockMovement` (type `adjustment`, qty = ผลต่าง `newQty - oldQty`) ใน `$transaction` เดียว
- ถ้า `qty` ไม่เปลี่ยน (หรือไม่ได้ส่ง `qty`) → ไม่สร้าง movement

## สูตร FEFO (อธิบายสำหรับ report)

สำหรับ product ใด ๆ ที่มีรายการยาจากใบสั่งยาที่มี `productId`:

1. รวม `required[productId] = sum(qty)` ของรายการยาที่มี `productId` และ `qty > 0` (รายการที่ไม่มี `productId` ไม่ตัด stock)
2. ดึง batch ของ product นี้ (`where: { productId, companyId }`) จัดเรียง `expiryDate asc` (tie-break: `batchNo asc`)
3. วนตามลำดับนี้: skip ถ้า batch หมดอายุ (`expiryDate` มากกว่า start ของวันนี้ Asia/Bangkok) หรือ `qty <= 0`; `take = min(batch.qty, remaining)`; ถ้า `take > 0` → `batch.qty -= take` และสร้าง `StockMovement` (type `dispense`, qty = `-take`, snapshot batchNo/expiryDate/productName) 1 แถวต่อ batch ที่ใช้
4. ถ้ายังเหลือ `remaining > 0` หลังวน batch ครบ → throw → rollback ทั้ง transaction → ตอบ `409` ("สต็อกไม่เพียงพอ")

หมายเหตุ: `StockMovement.qty` ใช้เป็น signed delta (receive/adjustment: เพิ่มเป็นบวก, ลดเป็นลบ; dispense: ลบเป็นลบ) ตามแนวทาง FEFO/ledger ของระบบ (transcript การออกแบบ GPP)

## ผล typecheck/lint/build
- `pnpm typecheck` → exit 0
- `pnpm lint` → 0 errors (5 warnings เดิมใน `app/staff/(workspace)/products/page.tsx` และ `scripts/seed-manual-testdata.mjs` ที่ไม่เกี่ยงกับการแก้)
- `pnpm build` → exit 0 (มี route `/api/prescriptions/[id]`, `/api/stock-batches`, `/api/stock-batches/[id]` ที่ผ่าน)

## ข้อจำกัด
- ไม่รัน SQL กับ DB (งานเป็น application logic บน schema เดิม)
- ไม่แก้ `prisma/schema.prisma` หรือ migrations
- ไม่ push/deploy
