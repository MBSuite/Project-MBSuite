# งาน 8 (Pharmacy) — ใบสั่งยาและคลังล็อตยา (ตรวจผล)

## สรุปงาน
- ตรวจ repo `Micro-Business-Pharmacy` พบว่างาน 8 ถูก implement ไว้แล้วใน codebase (ไม่มีการแก้โค้ดเพิ่มในรอบนี้)
- สิ่งที่มีอยู่ครบตามสเปก:
  - `app/api/prescriptions/[id]/route.ts` — PATCH (status pending/completed/cancelled), DELETE, `requireRole("admin","pharmacist")` + companyId guard
  - `app/api/stock-batches/[id]/route.ts` — PATCH (batchNo, qty, expiryDate), DELETE + companyId guard
  - `app/staff/(workspace)/prescriptions/page.tsx` — list + สร้างใบสั่งยา (items: สินค้า/qty/ราคา) + เปลี่ยนสถานะ
  - `app/staff/(workspace)/stock-batches/page.tsx` — list (เรียงวันหมดอายุจาก API) + ฟอร์มรับเข้าล็อต
  - Dashboard ลิงก์ไป `/staff/prescriptions` แล้ว
  - shell nav ชี้ `/staff/prescriptions` และ `/staff/stock-batches` (หน้าใหม่ ไม่ใช่ #anchor)

## ไฟล์ที่เพิ่ม-แก้
- ไม่มี (ไม่มี code change ในรอบนี้)

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Pharmacy): EXIT 0
- `pnpm lint` (Micro-Business-Pharmacy): EXIT 0 (0 errors, 5 warnings เดิม: next/image ใน products page, unused vars ใน scripts/seed-manual-testdata.mjs)
- `pnpm build` (Micro-Business-Pharmacy): EXIT 0

## Commit hash
- ไม่มี commit ใหม่ (งานมีอยู่แล้วใน codebase)

## ข้อจำกัด/หมายเหตุสำคัญ
- พบว่า `app/api/prescriptions/[id]/route.ts` มี logic ตัดสต็อก FEFO + สร้าง StockMovement เมื่อเปลี่ยนสถานะเป็น `completed` อยู่แล้ว (และ stock-batches มี movement/adjustment อยู่แล้ว) ซึ่งทับซ้อนกับข้อห้ามงาน 8 / ขอบเขตงาน 10. ผมไม่แก้ไข/ไม่ถอย logic นี้เพื่อไม่ทำให้พฤติกรรมเดิมเสียหาย และไม่ได้เพิ่ม logic ใหม่.
- การตรวจเป็น static+build verification (ไม่ได้คลิก UI/runtime DB จริง)
