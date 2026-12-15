# I3 — Hotel: Housekeeping API + UI

## สรุปงาน
- เพิ่ม API `GET/POST /api/housekeeping` (admin/cashier) สำหรับดูงานแม่บ้านและสร้างงานใหม่ โดยตรวจ tenant ว่าห้อง (`roomId`) อยู่ใน company เดียวกันก่อนสร้าง
- เพิ่ม API `PATCH/DELETE /api/housekeeping/[id]` (admin/cashier) สำหรับเปลี่ยนสถานะ `pending/in_progress/completed`, แก้ note, และลบงาน พร้อม companyId guard
- เพิ่มหน้า `/staff/housekeeping` แสดงงานค้าง (pending/in_progress) + ฟอร์มสร้างงาน (เลือกห้อง + note) + ปุ่มเริ่มทำ/เสร็จแล้ว/ลบ และส่วนงานที่เสร็จแล้วแบบซ่อน/แสดง
- อัปเดต shell nav "แม่บ้าน" ให้ไปหน้าใหม่ `/staff/housekeeping` (admin, cashier)
- เพิ่มลิงก์จากการ์ด housekeeping บน dashboard ไปหน้า `/staff/housekeeping`

## ไฟล์ที่เพิ่ม-แก้
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/api/housekeeping/route.ts`
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/api/housekeeping/[id]/route.ts`
- เพิ่ม `00-PRODUCTS/Micro-Business-Hotel/app/staff/housekeeping/page.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Hotel/components/staff/shell.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Hotel/app/staff/dashboard/page.tsx`

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Hotel): EXIT 0
- `pnpm lint` (Micro-Business-Hotel): EXIT 0 (0 errors, 3 warnings เดิม: `app/staff/settings/page.tsx` unused `_err`, `prisma.config.ts` unused `env`)
- `pnpm build` (Micro-Business-Hotel): EXIT 0; มี route `/staff/housekeeping` และ build ผ่าน

## Commit hash
- `ac21e72` — `feat(hotel): add housekeeping API and task board` (local only, no push)

## ข้อจำกัด
- ไม่แตะ Prisma schema/migration; ใช้ model `Housekeeping` ที่มีอยู่เดิม
- Housekeeping model ไม่มี relation ไป Room ใน schema จึง map room info จาก rooms ของ company เดียวกันใน GET response
- การตรวจเป็น static+build verification (ไม่มี DB/runtime click test ในงานนี้); acceptance เชิงพฤติกรรม (สร้าง/เห็น/เสร็จ/tenant guard) รองรับด้วยโค้ด guard และ flow แต่ยังไม่ได้คลิกจริงบน UI
