# RESOLUTION (MBA→Pharmacy) — login ของ RPCDBBX / RPUAAAX (2026-12-23)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/PHARMACY-LOGIN-DB-HANDOFF-2026-12-23.md`

## ข้อเท็จจริง
- U15–U17 (`RPCDAAX`) login ผ่านแล้ว (seed master แล้ว)
- `RPCDBBX` / `RPUAAAX` มีแถวร้านและ owner_email แต่ไม่มี user login
- Neon มี unique index `mbs_pharmacy_users_email_normal_key` บังคับอีเมลซ้ำไม่ได้ (ยกเว้น 3 shared test emails: `admin@mbsuite.app`, `admin@demo.local`, `admin@menu.local`)

## การตัดสินใจ (MBA)
- **ไม่เพิ่ม user login ซ้ำให้ RPCDBBX/RPUAAAX** เพราะอีเมล `owner.pharm@exc.example.test` มีอยู่แล้วที่ RPCDAAX และ index ปัจจุบันตั้งใจกันอีเมลซ้ำ
- ร้านทั้งสองใช้ owner คนเดียวกันผ่านบัญชี RPCDAAX; ถ้าต้องการ login แยกแต่ละร้านจริง ต้องตกลงก่อนว่าจะ (ก) เปลี่ยน index เป็น unique ตาม (company_id, lower(email)) หรือ (ข) กำหนดอีเมลเฉพาะร้านใหม่ใน TEST-DATA-MASTER
- เป็นการตัดสินใจระดับเจ้าของ ไม่แก้ schema เอง

## หมายเหตุ
- ไม่มีการแก้ DB เพิ่มในรอบนี้

## อัปเดต 2026-12-24 (เจ้าของอนุมัติตัวเลือก B)
- เปลี่ยนเป็น unique ตาม `(company_id, lower(email))` — migration เตรียมไว้ที่ `prisma/migrations/20261224_users_unique_per_company_email/`
- seed เพิ่ม owner login ให้ `RPCDBBX` / `RPUAAAX` แล้ว
- การ apply ให้ **CI/deploy ของ Pharmacy รัน `prisma migrate deploy` ด้วย role `mbs_pharmacy_migrator`** (อนุมัติแล้ว)
- หลัง deploy ต้องรัน seed + ตรวจ login ย้อนหลัง
