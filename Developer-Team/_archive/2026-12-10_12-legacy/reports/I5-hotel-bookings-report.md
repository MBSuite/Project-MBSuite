# I5 — Hotel: หน้าจอง + เช็กอิน/เอาต์

## สรุปงาน
- เพิ่ม API `PATCH/DELETE /api/bookings/[id]` (admin/cashier + companyId guard)
  - PATCH รองรับ `status`, `roomId?`, `checkOut?`, `total?`
  - สถานะที่รองรับ: `reserved/checked_in/checked_out/cancelled`
  - `checked_in` -> อัปเดต booking และตั้ง `room.status = occupied` (transaction)
  - `checked_out` -> อัปเดต booking, ตั้ง `room.status = cleaning`, และสร้าง housekeeping task ใหม่ (`pending`, มี note อ้างอิง booking) อัตโนมัติ (transaction) — ใช้งาน I3 housekeeping
  - `cancelled` -> อัปเดตสถานะ booking เท่านั้น (คงสถานะห้องเดิมตามสเปก)
  - ถ้าเปลี่ยน `roomId` จะตรวจ tenant ว่าห้องปลายทางอยู่ใน company เดียวกัน
- เพิ่มหน้า `/staff/bookings` สำหรับ list การจอง + ฟอร์มสร้างการจอง (ห้อง, ชื่อผู้เข้าพัก, วันเข้า-ออก, ยอด) + ปุ่มเช็กอิน/เช็กเอาต์/ยกเลิก
- อัปเดต shell nav "การจอง" ให้ชี้ `/staff/bookings` (admin, cashier)

## ไฟล์ที่เพิ่ม-แก้
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/api/bookings/[id]/route.ts`
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/staff/bookings/page.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Hotel/components/staff/shell.tsx`

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Hotel): EXIT 0
- `pnpm lint` (Micro-Business-Hotel): EXIT 0 (0 errors, 3 warnings เดิม: `app/staff/settings/page.tsx` unused `_err`, `prisma.config.ts` unused `env`)
- `pnpm build` (Micro-Business-Hotel): EXIT 0; มี route `/staff/bookings` และ `/api/bookings/[id]`

## Commit hash
- `b8fd150` — `feat(hotel): add booking management and check-in/out flow` (local only, no push)

## ข้อจำกัด
- ไม่แตะ Prisma schema/migration
- เช็กเอาต์จะตั้ง `checkOut` อัตโนมัติเป็นเวลาปัจจุบันเมื่อ booking ยังไม่มีค่า checkOut (เพื่อให้ข้อมูลครบ) และยังรองรับส่ง `checkOut` จาก API ได้
- ไม่ได้บังคับ state machine ทุกกรณี (เช่น กันเช็กอินซ้ำทุกแบบ) นอกจากผลลัพธ์ที่สเปกระบุ; การตรวจเป็น static+build verification (ไม่มี DB/runtime click test ในงานนี้)
- Dependency I3+I4: หน้า/flow นี้พึ่ง housekeeping task creation (I3) และ room status/page (I4) ซึ่งทำเสร็จก่อนแล้ว
