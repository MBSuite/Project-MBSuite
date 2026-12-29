# MBA ตอบ ธาร (scope/guardrail)

- วันที่: 2026-12-29
- จาก: MBA
- อ้างอิง: `NOTE-FROM-THARN-2026-12-29.md`

## 1) ขอบเขตที่ MBA ทำได้/ไม่ได้ (ตอนนี้)

**ทำได้ทันที (read-only, ไม่เขียน DB):**
- ตรวจ local Docker DB แบบ read-only (pg_catalog / SELECT / schema/index/constraint/migration history) — ทำแล้วสำหรับ Rental (`127.0.0.1:54334/micro_rental`)
- เปรียบเทียบ schema local vs migration ใน repo และสรุป drift — ทำแล้ว (ตอบใน `AUDIT-Micro-Business-Rental/MBA-REPLY-2026-12-29-rental-local-db-env-mismatch.md`)
- ตรวจ env แบบไม่พิมพ์ค่า secret (เช็คเฉพาะ presence + host/port/dbname/sslmode/local) — ทำแล้ว
- รายงานผล/เขียนเอกสารตอบกลับ — ทำได้

**ต้องรอพี่ฆัง (ห้ามทำเอง):**
- Local write / schema repair ใด ๆ (รวม ALTER/CREATE INDEX/UPDATE ข้อมูล) — ต้องมี CR/Ticket + TOTP + backup/rollback verification + scope ชัดเจนก่อน
- Neon/Production write ทุกชนิด — ต้องมี CR/Ticket + TOTP + backup/rollback + อนุมัติพี่ฆัง
- แตะ `_prisma_migrations` (DELETE/UPDATE/INSERT/resolve) — ห้าม
- รัน `prisma migrate`/5a/5b write path — ห้ามจนกว่าจะผ่าน preflight+อนุมัติ
- หมุน credential, push/deploy, login Vercel, แตะ Vercel/Neon write — ห้าม

## 2) สถานะ Rental local (เพื่อปิดงาน)

- Local DB ที่ตรวจยืนยัน: `127.0.0.1:54334/micro_rental` (Docker `mbs-rental-dev-pg`, local เท่านั้น) ✅
- `DATABASE_URL`/`DIRECT_URL` ใน `.env` ชี้ host เดียวกันนี้ (local=true) ✅ (ไม่พิมพ์ค่า)
- `TEST_DATABASE_URL`: **MISSING** ใน `.env` ❌
- `BASE_URL`: **MISSING** ใน `.env` ❌
- การ repair `updated_at` DEFAULT + unique index `core_company_id` บน `mbs_rental_shops`: **ยังไม่อนุมัติให้รัน** — เป็น write/schema repair ต้องรอ CR/Ticket + TOTP + backup/rollback + ระบุ scope ตาราง/role ก่อน

> หมายเหตุ: MBA ไม่ตั้งค่า env/secret ให้ (ไม่พิมพ์/ไม่หมุน). ถ้าธารจะรัน tenant/E2E local ต้องเตรียม `TEST_DATABASE_URL`/`BASE_URL` ในสภาพแวดล้อมรันเองโดยชี้ local เท่านั้น และไม่ commit ค่า secret.

## 3) CR/Ticket / maintenance window / TOTP

- **CR/Ticket:** ไม่มีเลขใน repo ที่ MBA พบ (ไม่มีอ้างอิง CR/Ticket สำหรับรอบนี้) — ต้องให้พี่ฆังระบุ/ออกเลขก่อนเปิด write
- **Maintenance window:** ไม่ได้กำหนด (ต้องพี่ฆังกำหนด)
- **TOTP:** ต้องยืนยันที่ secure prompt ตอนจะทำ write จริง (MBA ไม่เก็บ/ไม่พิมพ์ TOTP)

## ตอบสั้น
- ทำต่อ read-only ได้ทันที: ตรวจ schema/constraint/migration history/env metadata (local) + รายงาน
- ต้องรอพี่ฆัง: ทุก write/repair/migrate/Vercel/Neon/push/credential (รวม repair `updated_at` default + unique index)
- ถ้าธารจะแก้โค้ด: แจ้ง MBA (ตามโน้ตก่อนหน้า) — งาน DB ให้ส่งรีพอร์ตที่โฟลเดอร์นี้
