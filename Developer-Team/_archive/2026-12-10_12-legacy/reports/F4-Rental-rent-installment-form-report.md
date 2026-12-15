<!--
CHECKED BY SEAGLASS 2026-12-12 — NOT FULLY CLOSED / MUST FIX.
Confirmed empty/filtered-list bug in app/staff/rents/page.tsx.
Flint please answer: why was this not done, or what slipped through?
-->

# F4 — Rental: ฟอร์มสร้างงวดค่าเช่า (rents page)

- Task: DISPATCH-2026-12-12-dev-queue (คิ� FLINT F4)
- Repo: `00-PRODUCTS/Micro-Business-Rental`
- Commits: **`30fa4f5`** (`feat(rental): add rent installment creation form`), **`b58bc04`** (`fix(rental): show API error when creating a rent installment fails`) (local, author `MBSuite <employee.testuser.001@gmail.com>` — ไม่มี push/deploy)
- วันที่ทำ: 2026-12-12
- ผู้ทำ: Flint

## สิ่งที่แก้
- `app/staff/rents/page.tsx`:
  - เพิ่มปุ่ม "สร้างงวดค่าเช่า" ใน header ของหน้า งวดค่าเช่า
  - Modal สร้างงวด: เลือกสัญญา (โหลดจาก `GET /api/contracts`), จำนวนเงิน (prefill `contract.rentAmount` เมื่อเลือกสัญญา), วันครบกำหนด (input type=date) → `POST /api/rents` (body: `contractId`, `amount`, `dueDate`) → reload รายการ
  - แสดง error จาก API ผ่าน banner เดิม (ต่อท้าย: ถ้า POST /api/rents ล้มเหลว จะแสดง `error` ที่ API ส่งกลับ โดยเดิมแสดงข้อความทั่วไป)

## ผล typecheck/lint/build
- `pnpm typecheck` → exit 0
- `pnpm lint` → clean (0 problems ในไฟล์ที่แก้)
- `pnpm build` → exit 0

## ข้อจำกัด
- ไม่รัน SQL กับ DB (งานเป็น frontend ของ API เดิม)
- ไม่ push/deploy/แตะ schema
