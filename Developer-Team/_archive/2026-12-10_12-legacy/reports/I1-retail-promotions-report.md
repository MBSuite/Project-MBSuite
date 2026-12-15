# I1 — Retail: หน้าโปรโมชัน + API `[id]`

## สรุปงาน
- เพิ่ม API `PATCH/DELETE /api/promotions/[id]` (admin-only + companyId guard) สำหรับแก้ไข/ลบโปรโมชัน
- เพิ่มหน้า `/staff/promotions` สำหรับ admin: list, สร้าง, แก้ไข, toggle เปิด/ปิด, ลบ (มี confirm ก่อนลบ)
- เพิ่มเมนู "โปรโมชัน" ใน staff shell (admin เท่านั้น)
- เปลี่ยนลิงก์ dashboard จาก `#promotions` เป็น `/staff/promotions`
- ปรับ API `GET/POST /api/promotions` ให้ serialize ค่า Decimal/วันที่ และ validate `promoType`/ช่วงวันที่/ค่าเปอร์เซ็นต์
- อัปเดต README ให้สะท้อนสถานะโปรโมชันและอธิบาย `promoType`

## ไฟล์ที่เพิ่ม-แก้
- เพิ่ม `00-PRODUCTS/Micro-Business-Retail/app/api/promotions/[id]/route.ts`
- เพิ่ม `00-PRODUCTS/Micro-Business-Retail/app/staff/promotions/page.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Retail/app/api/promotions/route.ts`
- แก้ `00-PRODUCTS/Micro-Business-Retail/app/staff/dashboard/page.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Retail/components/staff/shell.tsx`
- แก้ `00-PRODUCTS/Micro-Business-Retail/README.md`

## ผล typecheck-lint-build
- `pnpm typecheck` (Micro-Business-Retail): EXIT 0
- `pnpm lint` (Micro-Business-Retail): EXIT 0 (0 errors, 6 warnings ที่มีอยู่เดิมในไฟล์อื่น: `app/staff/products/page.tsx` next/image warnings, `app/staff/settings/page.tsx` unused `_err`, `db/seed.ts` unused `_stock`, `prisma.config.ts` unused `env`)
- `pnpm build` (Micro-Business-Retail): EXIT 0; route ปรากฏทั้ง `/api/promotions/[id]` และ `/staff/promotions`

## Commit hash
- `53e66ef` — `feat(retail): add promotion management UI and API` (local only, no push)

## ข้อจำกัด
- ไม่แตะ `prisma/schema.prisma` / migrations / POS / calculation flow (การให้โปรโมชันมีผลกับยอดขายจริงเป็น HOLD ตาม dispatch)
- `promoType` รองรับ 2 แบบตามที่ dispatch กำหนดเมื่อ seed ไม่มีค่าอ้างอิง: `percent` (0-100) และ `amount` (บาท >= 0); UI/API กันค่าผิดทั้งฝั่งฟอร์มและ API
- หน้า `/staff/promotions` เป็น client page ใช้ API guard เป็นหลัก (admin-only) สอดคล้องกับ pattern เดิมของ staff pages; เมนูแสดงเฉพาะ admin
- ไม่ได้รัน DB จริง/ทดสอบคลิกบนเบราว์เซอร์ในงานนี้ (ยืนยันด้วย typecheck/lint/build + อ่าน diff)
