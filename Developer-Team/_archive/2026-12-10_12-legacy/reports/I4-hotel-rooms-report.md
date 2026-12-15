# I4 — Hotel: หน้าห้องพัก (CRUD)

## สรุปงาน
- เพิ่ม API `PATCH/DELETE /api/rooms/[id]` (admin-only + companyId guard)
  - PATCH รองรับ `roomNumber`, `roomType`, `price`, `status` (`available/occupied/cleaning/maintenance`)
  - DELETE ปฏิเสธเมื่อห้องมี booking ผูกอยู่ (409)
- เพิ่มหน้า `/staff/rooms` สำหรับรายการห้อง + สร้างห้อง + แก้ไข + เปลี่ยนสถานะ + ลบ
- เพิ่มเมนู "ห้องพัก" ใน shell ให้ชี้ไป `/staff/rooms` (admin, cashier)

## ไฟล์ที่เพิ่ม-แก้
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/api/rooms/[id]/route.ts`
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/staff/rooms/page.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Hotel/components/staff/shell.tsx`

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Hotel): EXIT 0
- `pnpm lint` (Micro-Business-Hotel): EXIT 0 (0 errors, 3 warnings เดิม: `app/staff/settings/page.tsx` unused `_err`, `prisma.config.ts` unused `env`)
- `pnpm build` (Micro-Business-Hotel): EXIT 0; มี route `/staff/rooms` และ `/api/rooms/[id]`

## Commit hash
- `da87691` — `feat(hotel): add room management UI and API` (local only, no push)

## ข้อจำกัด
- ไม่แตะ Prisma schema/migration
- หน้า rooms แสดงให้ admin/cashier ตาม shell/nav แต่ API PATCH/DELETE เป็น admin-only ตาม task; cashier จะได้รับ error จาก API หากพยายามแก้/ลบ (สอดคล้อง guard ฝั่ง server)
- การตรวจเป็น static+build verification (ไม่มี DB/runtime click test ในงานนี้)
