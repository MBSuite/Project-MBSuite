# RESOLUTION (MBA→Rental) — ช่องข้อมูลสัญญาขาด (2026-12-23)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/RENTAL-HANDOFF-2026-12-23-contract-fields-db.md`

## สิ่งที่แก้ (โค้ดเสร็จแล้ว)
- `prisma/schema.prisma` model `Contract`: เพิ่ม `tenantPhone String?` (`tenant_phone`) และ `depositAmount Decimal @default(0)` (`deposit_amount`)
- migration ใหม่: `prisma/migrations/20261223_contract_tenant_phone_deposit/migration.sql`
- API `app/api/contracts/route.ts`: Zod รับ `tenantPhone`/`depositAmount` และ POST บันทึกค่าลง DB
- UI `app/staff/contracts/page.tsx`: เพิ่มช่องกรอกเบอร์โทรผู้เช่า/เงินมัดจำ, type, payload, edit mapping
- typecheck ผ่าน · commit local (ยังไม่ push)

## ค้าง (ต้องทำต่อ) — สถานะเดิม ณ 2026-12-23
- **Apply migration บน Neon ไม่ได้จาก session นี้**: ตาราง `mbs_rental_contracts` เป็นของ role `mbs_rental_migrator` (session ต่อด้วย `neondb_owner` จึงได้ `must be owner of table`)
- วิธีแก้: ให้ Rental deploy/CI ที่ใช้ role เจ้าของรัน `prisma migrate deploy` (หรือให้ credential ของ `mbs_rental_migrator`)
- หลัง apply แล้ว UI ใหม่จะเก็บข้อมูลได้ครบ

## อัปเดต 2026-12-24
- เจ้าของอนุมัติให้ **CI/deploy ของ Rental รัน `prisma migrate deploy` ด้วย role `mbs_rental_migrator`** (ทางนี้ใช้กับ Pharmacy ด้วย)
- migration พร้อมที่ `prisma/migrations/20261223_contract_tenant_phone_deposit/` แล้ว

## อัปเดต 2026-12-26 (ปิดประเด็น DB)
- MBA ตรวจ Neon prod (2026-12-25, อ่านอย่างเดียว) ยืนยันคอลัมน์ `tenant_phone` และ `deposit_amount` มีอยู่จริงใน `mbs_rental_contracts` แล้ว (ดู `MBA-REPLY-2026-12-25-status-report.md`)
- สถานะ: **ปิดประเด็น DB/migration สำหรับ RENTAL-23-DATA-01** (โค้ด+schema+migration+prod column ครบ)
