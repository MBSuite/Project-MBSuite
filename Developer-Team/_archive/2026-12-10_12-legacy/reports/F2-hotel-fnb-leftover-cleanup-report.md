# งาน 3 (Hotel) — เก็บเศษ FNB (ตรวจ + เก็บตก)

## สรุปงาน
- ตรวจตามรายการงาน 3: route/page/api FNB ที่ระบุ (`menu/[tableId]`, `receipt/[id]`, `staff/tables*`, `staff/products`, `staff/reports`, `api/menu`, `api/orders*`, `api/payments*`, `api/tables*`) ไม่มีอยู่แล้ว (ถูกลบใน I2 commit `2b9a928`)
- ตรวจ reference ใน `app components lib` พบเศษค้าง 2 ไฟล์ที่ไม่ถูก import แต่ยังอ้าง `/menu/...` (dead FNB): `lib/data/qr.ts` และ `lib/data/public.ts` (FNB table/menu helper) — ลบทั้ง 2 ไฟล์หลัง grep ยืนยันว่าไม่มี import/reference
- ไม่แตะ `rooms/bookings/settings/users` และไม่แตะ schema

## ไฟล์ที่เพิ่ม-แก้
- ลบ `00-PRODUCTS/Micro-Business-Hotel/lib/data/qr.ts`
- ลบ `00-PRODUCTS/Micro-Business-Hotel/lib/data/public.ts`

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Hotel): EXIT 0
- `pnpm lint` (Micro-Business-Hotel): EXIT 0 (0 errors, 3 warnings เดิม: `app/staff/settings/page.tsx` unused `_err`, `prisma.config.ts` unused `env`)
- `pnpm build` (Micro-Business-Hotel): EXIT 0

## เกณฑ์ผ่าน
- route `/menu/*`, `/receipt/*`, `/staff/tables*` ไม่มีในแอป/build -> 404
- `grep` ใน `app components lib` ไม่พบ reference ไป menu/receipt/staff/tables/staff/products/staff/reports/api/orders/api/payments/api/tables/api/menu แล้ว

## Commit hash
- `56c0f49` — `chore(hotel): remove leftover FNB routes and APIs` (local only, no push) — cleanup เก็บตกหลัง I2

## ข้อจำกัด
- งานหลัก (ลบ route/API ตามรายการ) ถูกทำไว้แล้วใน I2 (`2b9a928`); งานนี้พบและลบเศษ helper ที่ไม่ถูก import เพิ่ม 2 ไฟล์
- ไม่แตะ Prisma schema/model และไม่แตะ rooms/bookings/settings/users
