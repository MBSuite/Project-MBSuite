# I2 — Hotel: ลบ route/API FNB ค้าง

## สรุปงาน
- ตรวจ reference ด้วย `grep -rn` ใน `app components lib` ก่อนลบ และพบว่าไฟล์เป้าหมายถูกอ้างถึงกันเอง + มี component FNB ค้าง (`components/staff/kitchen-board.tsx`, `cashier-board.tsx`, `order-modal.tsx`, `lib/use-staff-orders.ts`) ที่อ้าง `/api/orders`, `/api/payments`, `/api/menu`, `/api/tables` แต่ไม่มีหน้าใด import component เหล่านี้
- ลบ dead FNB components/hooks ที่ไม่ถูกใช้งานก่อน แล้วลบ routes/APIs FNB ตาม scope งาน
- ยืนยันหลังลบว่าไม่มี reference เหลือใน `app components lib` สำหรับ path FNB ที่ลบ

## ไฟล์ที่เพิ่ม-แก้ (ลบ)
- ลบหน้า: `app/menu/[tableId]/page.tsx`, `app/menu/[tableId]/customer-menu.tsx`, `app/receipt/[id]/page.tsx`, `app/staff/tables/page.tsx`, `app/staff/tables/[id]/print/page.tsx`, `app/staff/products/page.tsx`, `app/staff/reports/page.tsx`
- ลบ API: `app/api/menu/route.ts`, `app/api/orders/*` (route, active, [id], [id]/receipt, [id]/transfer), `app/api/payments/*` (route, batch), `app/api/tables/*` (route, [id])
- ลบ dead FNB components/hooks ที่ไม่ถูก import (จำเป็นเพื่อไม่ให้เหลือ reference ค้าง): `components/staff/cashier-board.tsx`, `components/staff/kitchen-board.tsx`, `components/staff/order-modal.tsx`, `lib/use-staff-orders.ts`

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Hotel): EXIT 0 (หลัง clean `.next/types` ที่ stale จาก route ที่ถูกลบ แล้ว build regenerate)
- `pnpm lint` (Micro-Business-Hotel): EXIT 0 (0 errors, 3 warnings เดิม: `app/staff/settings/page.tsx` unused `_err`, `prisma.config.ts` unused `env`)
- `pnpm build` (Micro-Business-Hotel): EXIT 0; route FNB ที่สั่งลบไม่ปรากฏใน build output แล้ว (`/menu/*`, `/receipt/*`, `/staff/tables*`, `/staff/products`, `/staff/reports`, `/api/menu`, `/api/orders*`, `/api/payments*`, `/api/tables*`)

## Commit hash
- `2b9a928` — `chore(hotel): remove leftover FNB routes and APIs` (local only, no push)

## ข้อจำกัด
- ไม่แตะ `rooms/bookings/settings/users` pages/APIs และไม่แตะ Prisma schema/model
- ไม่ได้ลบนอก scope: `app/api/products`, `app/api/categories`, `app/api/reports/daily`, `lib/cart.ts` ยังอยู่ (ไม่ได้ถูกสั่งลบใน I2) แม้เป็นของค้างเชิง FNB; ควรพิจารณาแยกงานถ้าต้องการ cleanup เพิ่ม
- การตรวจเป็น static+build verification (ไม่มี DB/runtime click test ในงานนี้)
