# งาน 10 (Pharmacy) — ตรรกะสต็อก FEFO (ตรวจผล)

## สรุปงาน
- ตรวจ repo `Micro-Business-Pharmacy` พบว่า logic งาน 10 ถูก implement ไว้แล้วใน codebase (ไม่มีการแก้โค้ดเพิ่มในรอบนี้)
- จุดที่ตรวจแล้วตรงสเปก:
  - `app/api/prescriptions/[id]/route.ts` (PATCH): เมื่อเปลี่ยนสถานะเป็น `completed` (จากสถานะเดิมที่ไม่ใช่ completed) จะทำงานใน `prisma.$transaction`
    - รวม qty ที่ต้องการต่อ `productId` (ข้าม item ที่ไม่มี productId หรือ qty <= 0)
    - เลือก `StockBatch` ของ product/company เดียวกัน เรียง `expiryDate asc, batchNo asc` (FEFO)
    - ตัดทีละ lot ตามที่เหลือ (`take = min(batch.qty, remaining)`) และเขียน `StockMovement` type `dispense` (qty ติดลบ) ต่อการตัด
    - ถ้าตัดครบทุก lot แล้วยัง `remaining > 0` => throw `PrescriptionStockError` และ API คืน `409` ("สต็อกไม่เพียงพอ...") ทำให้ transaction rollback (ไม่ตัดบางส่วน)
  - `app/api/stock-batches/route.ts` (POST): รับเข้าล็อตแบบ transaction และเขียน `StockMovement` type `receive`
  - `app/api/stock-batches/[id]/route.ts` (PATCH): เมื่อ qty เปลี่ยน จะอัปเดต batch + เขียน `StockMovement` type `adjustment` ใน transaction เดียวกัน

## สูตร/อัลกอริทึม FEFO ที่ใช้อยู่
- FEFO = First Expire, First Out (หมดอายุก่อน ออกก่อน)
- สำหรับแต่ละ `productId` ที่ต้องจ่าย:
  1. `required = ผลรวม qty ของ prescription items ที่มี productId เดียวกัน`
  2. ดึงล็อต: `WHERE companyId=? AND productId=? ORDER BY expiryDate ASC, batchNo ASC`
  3. ข้ามล็อตที่หมดอายุ (`expiryDate < startOfBangkokToday`) และข้าม lot ที่ qty <= 0
  4. `take = min(lot.qty, requiredRemaining)`; ถ้า `take > 0` ให้ลด lot.qty ลง `take` และบันทึก movement `dispense` qty=`-take`
  5. `requiredRemaining -= take`; ทำซ้ำจนหมด required
  6. ถ้าจบ loop แล้วยัง `requiredRemaining > 0` => ไม่พอสต็อก => error 409 และ rollback ทั้ง transaction

## ไฟล์ที่เพิ่ม-แก้
- ไม่มี (ไม่มี code change ในรอบนี้)

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Pharmacy): EXIT 0
- `pnpm lint` (Micro-Business-Pharmacy): EXIT 0 (0 errors, 5 warnings เดิม)
- `pnpm build` (Micro-Business-Pharmacy): EXIT 0

## Commit hash
- ไม่มี commit ใหม่ (logic มีอยู่แล้วใน codebase)

## ข้อจำกัด
- ไม่แตะ schema/migration
- การตรวจเป็น static+build verification (ไม่ได้ยิง API/runtime DB จริงเพื่อพิสูจน์ FEFO end-to-end)
- Logic ปัจจุบันมีการข้ามล็อตหมดอายุด้วย Bangkok day boundary (ปลอดภัยกว่า) ซึ่งไม่ขัดกับสเปกงาน 10
