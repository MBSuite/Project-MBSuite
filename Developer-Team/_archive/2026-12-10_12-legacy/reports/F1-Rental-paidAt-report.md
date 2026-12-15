# F1 — Rental: แก้ `paidAt` + แสดงวันชำระ (rents page)

- Task: DISPATCH-2026-12-12-dev-queue (คิว FLINT F1)
- Repo: `00-PRODUCTS/Micro-Business-Rental`
- Commit: **`3de47af`** (local, author `MBSuite <employee.testuser.001@gmail.com>` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-12
- ผู้ทำ: Flint

## สิ่งที่แก้
- `app/staff/rents/page.tsx` (ไฟล์เดียว):
  - type `Rent`: `paidDate: string | null` → `paidAt: string | null` (ตรงกับ schema `Rent.paidAt` และ API `PATCH /api/rents/[id]` ที่รับ `paidAt`)
  - `markAsPaid` PATCH body: `paidDate: ...` → `paidAt: ...`
  - เพิ่มแสดง "วันชำระ" ใน card ของงวดค่าเช่า: แสดงวันที่ `paidAt` เมื่อ `status === "paid"` (ถ้าไม่มี/ยังไม่ชำระแสดง `-`)
- ไม่แก้ API, schema, migrations

## ผล typecheck/lint/build
- `pnpm typecheck` → exit 0
- `pnpm lint` → clean (0 problems) (warnings ที่พบตอนนี้ถูกลบด้วย F2 การลบ route/API FNB ค้าง)
- `pnpm build` → exit 0

## ข้อจำกัด
- ไม่รัน SQL กับ DB (งานเป็น frontend type/field ที่ตรงกับ API)
- ไม่ push/deploy/แตะ schema
