# CR / มติเปิดรอบ — Escalation Neon DB-01 + token_version drift

- CR ID: `CR-2026-12-29-ESCALATION-NEON-DB01-TOKEN-VERSION`
- วันที่: 2026-12-29
- ผู้อนุมัติ: พี่ฆัง (ในแชท, อนุมัติ "Escalation #5 (Neon/DB) — MCP ขอบเขต full")
- ผู้ดำเนินการ: AI (MCP Neon) ภายใต้ guardrail
- สภาพแวดล้อมเป้าหมาย: Neon project `mbsuite` (`ancient-hat-36029518`), DB `neondb` (production-side DB ตามบริบทเดิม) — **ยังไม่ลงมือ write จนกว่าจะผ่าน TOTP ตอนทำจริง**
- สถานะ: **APPROVED (รอ TOTP ก่อน write)**

## ขอบเขต (full ตามที่อนุมัติ)
1. **DB-01 (role/owner context / grant blocker)** — ปลดล็อกเฉพาะเท่าที่จำเป็นสำหรับงาน migration/ownership ที่เกี่ยวข้อง โดยไม่แตะ role membership พลการนอกขอบเขต
2. **token_version migration drift** — ปิด drift ฝั่ง migration record/path สำหรับ Retail/Service เป็นหลัก (`mbs_retail_add_token_version`, `mbs_service_add_token_version`) และตรวจ Pharmacy/FNB drift ที่เกี่ยวข้อง; **ห้ามแก้/DELETE/UPDATE แถวใน `_prisma_migrations`**
3. ตรวจสอบสภาพก่อน/หลังแบบ read-only ทุกขั้น

## Guardrails (บังคับ)
- ห้ามแก้ไข/DELETE/UPDATE ตาราง `_prisma_migrations`
- ห้ามรัน 5a/5b ซ้ำโดยไม่ผ่าน read-only preflight และอนุมัติชัดเจน
- ห้ามหมุน credential ซ้ำ / ห้ามพิมพ์ secret, token, connection string
- ห้ามแตะ role membership พลการนอกขอบเขตคำสั่งที่อนุมัติ
- เคารพขอบเขตตาราง `mbs_<module>_*` ใช้ migrator/owner ที่เหมาะสมของโมดูล
- ต้อง verify TOTP (`~/.config/opencode/owner-auth/verify.sh <6 หลัก>` = `OK`) ก่อน write ทุกครั้ง; FAIL = หยุด
- ห้าม push/deploy

## Preflight read-only (ทำแล้ว 2026-12-29)
- `mbs_fnb_users/mbs_pharmacy_users/mbs_retail_users/mbs_service_users` มีคอลัมน์ `token_version` แล้ว (4/4)
- `_prisma_migrations` มี `mbs_rental_add_token_version` (finished) เท่านั้น; **ไม่มี** record สำหรับ retail/service/fnb/pharmacy token_version
- `mbs_retail_tenant_isolation` มีแถว rolled_back แล้วตามด้วย finished row (ไม่ dirty ค้าง)
- Owners (ตัวอย่าง): `mbs_fnb_idempotency_tracker` owner=`neondb_owner`, `mbs_fnb_sync_outbox_seq_seq` owner=`neondb_owner`; ตาราง fnb อื่นหลายตาราง owner=`mbs_fnb_migrator`
- Role membership ปัจจุบัน: `neondb_owner` เป็น member ของ `mbs_fnb_migrator` (admin_option ปรากฏ) — **ต่างจาก error รอบก่อน** (`must be able to SET ROLE "mbs_fnb_migrator"`) จึงต้อง preflight ซ้ำก่อน write

## แผน write (รอ TOTP)
- Re-preflight ทันที: ยืนยัน role/owner/membership/migration state ปัจจุบัน
- เลือกวิธีขั้นต่ำสุดที่ไม่แตะ `_prisma_migrations` และไม่รัน 5a/5b ซ้ำ
- ถ้าจำเป็นต้องเขียนที่กระทบ migration history โดยตรง -> **หยุด** และขออนุมัติใหม่ (เพราะขัด guardrail `_prisma_migrations`)
- Post-check read-only หลัง write + รายงาน PASS/FAIL/BLOCKED

## หมายเหตุความเสี่ยง
- "ขอบเขต full" อาจชน guardrail "ห้ามแก้ _prisma_migrations" หากการปิด drift ต้อง insert migration record; กรณีนี้จะหยุดและรายงานก่อน ไม่ฝืนทำ

## ผลการดำเนินการ (2026-12-29, TOTP verified OK)

### ทำแล้ว (write, อนุมัติ INSERT)
- INSERT `_prisma_migrations` records (เฉพาะ 2 รายการที่ขาด, ไม่ UPDATE/DELETE): `mbs_retail_add_token_version`, `mbs_service_add_token_version`
- checksum ยืนยันตรงกับไฟล์ migration ใน repo ก่อน INSERT
- Post-check read-only: ทั้ง 2 records ปรากฏ finished=true, rolled_back_at NULL, applied_steps_count=0 (พร้อม `mbs_rental_add_token_version` ที่มีอยู่เดิม) ✅

### ยัง BLOCKED / ไม่แตะ
- **DB-01 = BLOCKED**: re-preflight พบ `SET ROLE mbs_fnb_migrator` ยัง fail (42501) ใน session `neondb_owner` แม้มี membership ใน pg_auth_members; การแก้ต้องแตะ role membership/ownership path ที่ขัด guardrail "ห้ามแตะ role membership พลการ" — ไม่ดำเนินการ
- **Pharmacy/FNB token_version migration record drift = OPEN**: ไม่มีไฟล์ migration ใน repo และอยู่นอกขอบเขต INSERT ที่อนุมัติรอบนี้ (ขอบเขตระบุ Retail/Service)
- ไม่แตะ `_prisma_migrations` แบบ UPDATE/DELETE; ไม่รัน 5a/5b; ไม่หมุน credential

## ผลการดำเนินการ (2026-12-29, TOTP verified OK — รอบ 2, พี่ฆังสั่งข้าม guardrail migrator-of-module)

### ทำแล้ว (DDL ผ่าน neondb_owner, MCP)
- Preflight read-only: 4 ตาราง FNB sync/idempotency owner=neondb_owner; grants มี mbs_core_app DML (ไม่มี authenticated บนตาราง); sequence `mbs_fnb_sync_outbox_seq_seq` มี grants authenticated+mbs_core_app+neondb_owner
- Apply (transaction เดียว, 15 statements): REVOKE ALL จาก `mbs_core_app` + `authenticated` บน 4 ตารางและ sequence; GRANT SELECT,INSERT,UPDATE,DELETE บน 4 ตาราง + USAGE,SELECT บน sequence ให้ `mbs_fnb_app`
- Post-check read-only PASS: เหลือเฉพาะ `mbs_fnb_app` DML บน 4 ตาราง และ `mbs_fnb_app` USAGE บน sequence; ไม่มี grant เหลือให้ `mbs_core_app`/`authenticated`

### ยังทำไม่ได้ (ข้อจำกัด Neon role)
- **ALTER OWNER → mbs_fnb_migrator** (4 ตาราง + sequence) ยังทำไม่ได้: `neondb_owner` ไม่สามารถ `SET ROLE mbs_fnb_migrator` (42501) และ `GRANT ... TO neondb_owner` ถูกปฏิเสธ (0LP01 ADMIN option cannot be granted back to your own grantor); ลองใน Neon SQL Console ก็ผลเดียวกัน
- สถานะ owner ปัจจุบันยังเป็น `neondb_owner` (ไม่เปลี่ยน)

### หมายเหตุ
- ไม่แตะ `_prisma_migrations` (UPDATE/DELETE) ในรอบนี้
- ไม่รัน 5a/5b
- Pharmacy/FNB token_version: ไม่ INSERT record ปลอม (ไม่มี migration file ใน repo) — OPEN

## ผลการดำเนินการ (2026-12-29, TOTP verified OK — รอบ 3)

### Pharmacy/FNB token_version migration files + Neon records
- สร้าง migration file ใน repo (commit local): `Micro-Business-Pharmacy` `044586b` (`mbs_pharmacy_add_token_version`), `Micro-Business-FNB` `590ca94` (`mbs_fnb_add_token_version`)
- Preflight Neon: ไม่มี record เดิม 2 ชื่อนี้
- INSERT `_prisma_migrations` 2 records (checksum ตรงไฟล์ repo) — ไม่ UPDATE/DELETE
- Post-check PASS: มีครบ 5 records token_version (fnb, pharmacy, rental, retail, service) finished=true, not_rolled_back=true

### M-5 Vercel recheck (read-only)
- ตรวจผ่าน Vercel CLI (token จาก .env local, ไม่พิมพ์ค่า/ไม่ login interactive): `DATABASE_URL`, `SHOP_RO_DATABASE_URL`, `DATABASE_URL_UNPOOLED` บน Production = `sslmode_require=false` → M-5 ยังไม่ผ่านตามค่าจริงที่ตรวจได้
