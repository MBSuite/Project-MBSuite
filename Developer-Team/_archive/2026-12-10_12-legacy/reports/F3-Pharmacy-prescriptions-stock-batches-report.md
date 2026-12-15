# F3 — Pharmacy: ใบสั่งยา + ล็อตยา (prescriptions/stock-batches UI + API)

- Task: DISPATCH-2026-12-12-dev-queue (คิว FLINT F3)
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- Commit: **`5acb5ff`** (local, author `MBSuite <employee.testuser.001@gmail.com>` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-12
- ผู้ทำ: Flint

## สิ่งที่แก้

### ไฟล์ใหม่
- `app/api/prescriptions/[id]/route.ts` — PATCH (status: pending/completed/cancelled), DELETE; `requireRole("admin","pharmacist")` + companyId guard (ห้องสั่งยา/ลบใบสั่งยา)
- `app/api/stock-batches/[id]/route.ts` — PATCH (batchNo, qty, expiryDate), DELETE; `requireRole("admin","pharmacist","cashier")` + companyId guard; DELETE ต้องไม่มี movement (409 ถ้ามี)
- `app/staff/(workspace)/prescriptions/page.tsx` — list ใบสั่งยา, สร้าง (ลูกค้า, แพทย์, รายการยา: สินค้า/qty/ราคา) และเปลี่ยนสถานะผ่าน select
- `app/staff/(workspace)/stock-batches/page.tsx` — list ล็อตยา และรับเข้าล็อตใหม่ (สินค้า/เลขล็อต/จำนวน/วันหมดอายุ → POST /api/stock-batches)

### ไฟล์ที่แก้
- `components/staff/shell.tsx` — nav ใบสั่งยา → `/staff/prescriptions`, คลับยาและล็อตยา → `/staff/stock-batches` (เลิก anchor ของ dashboard)
- `app/staff/(workspace)/dashboard/page.tsx` — ลิงก์ "ดูข้อมูลใบสั่งยา" เปลี่ยนจาก `/api/prescriptions` มา `/staff/prescriptions`

## ผล typecheck/lint/build
- `pnpm typecheck` → exit 0
- `pnpm lint` → 0 errors (5 warnings เดิมใน `app/staff/(workspace)/products/page.tsx` และ `scripts/seed-manual-testdata.mjs` ที่ไม่เกี่ยวกับการแก้)
- `pnpm build` → exit 0 (มี route `/api/prescriptions/[id]`, `/api/stock-batches/[id]` และหน้า `/staff/prescriptions`, `/staff/stock-batches`)

## ข้อจำกัด
- ไม่รัน SQL กับ DB (งานเป็น API/page ตาม pattern เดิม)
- ห้ามแก้ schema / migrations
