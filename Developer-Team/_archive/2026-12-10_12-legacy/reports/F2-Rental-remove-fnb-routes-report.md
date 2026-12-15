# F2 — Rental: ลบ route/API FNB ค้าง (และ dead lib helpers)

- Task: DISPATCH-2026-12-12-dev-queue (คิว FLINT F2)
- Repo: `00-PRODUCTS/Micro-Business-Rental`
- Commits: **`59df1da`** (`chore(rental): remove leftover FNB routes and APIs`), **`4416c19`** (`chore(rental): remove dead FNB lib helpers (use-staff-orders hook, menu table QR)`) (local, author `MBSuite <employee.testuser.001@gmail.com>` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-12
- ผู้ทำ: Flint

## สิ่งที่ถูกลบ — route/API ของ FNB (17 ไฟล์)

- `app/api/menu/route.ts`
- `app/api/orders/route.ts`, `app/api/orders/[id]/route.ts`, `app/api/orders/[id]/receipt/route.ts`, `app/api/orders/[id]/transfer/route.ts`, `app/api/orders/active/route.ts`
- `app/api/payments/route.ts`, `app/api/payments/batch/route.ts`
- `app/api/tables/route.ts`, `app/api/tables/[id]/route.ts`
- `app/menu/[tableId]/page.tsx`, `app/menu/[tableId]/customer-menu.tsx`
- `app/receipt/[id]/page.tsx`
- `app/staff/tables/page.tsx`, `app/staff/tables/[id]/print/page.tsx`
- `app/staff/products/page.tsx`, `app/staff/reports/page.tsx`

## สิ่งที่ถูกลบ — dead lib helpers (2 ไฟล์)

- `lib/use-staff-orders.ts` (hook เดิม polling `/api/orders/active` ที่ถูกลบ)
- `lib/data/qr.ts` (สร้าง URL ไป `/menu/<tableId>` ที่ถูกลบ)

## การตรวจ reference

- ก่อนลบ: grep กับ pattern ของทุก route/page ที่จะลบ (`/api/menu`, `/api/orders`, `/api/orders/*`, `/api/payments`, `/api/payments/*`, `/api/tables`, `/api/tables/*`, `/menu/`, `/receipt/`, `/staff/tables`, `/staff/products`, `/staff/reports`) ใน `app components lib` แล้วพบเหลือเฉพาะ `lib/use-staff-orders.ts` และ `lib/data/qr.ts` (ซึ่งไม่ถูก import อยู่)
- หลังลบ: grep ซ้ำแล้วไม่มี reference เข้าไป (exit 1 = ไม่พบ)
- ไฟล์ทั้งหมดไม่ถูก import (ไม่มี dead import ที่ต้องหยุดลบ)

## ผล typecheck/lint/build
- `pnpm typecheck` → exit 0
- `pnpm lint` → clean (0 problems)
- `pnpm build` → exit 0

## ข้อจำกัด
- ไม่ push/deploy/ไม่รัน SQL กับ DB
- ไม่แก้ `prisma/schema.prisma` หรือ migrations
- `lib/cart.ts` ยังคงอยู่ (ไม่เกี่ยวกับ route/API ของ FNB และไม่ถูก import อยู่ จึงไม่ถูกลบในงานนี้)
