# แผนแก้ DB-01 / DB-02 (Neon Production) + ผล Sync Schema Local Docker (D-09)

> **สถานะปัจจุบัน — 2026-12-28 (ข้อมูลยืนยันจากพี่ฆัง; เนื้อหาแผนด้านล่างเก็บเป็น historical snapshot ไม่ได้แก้ทับ):**
> - DB-01b และ DB-02: รัน revoke `authenticated` บน Neon Production แล้ว
> - DB-01 owner transfer ของ 4 ตาราง FNB: ยัง pending เนื่องจากติด `SET ROLE`
> - `token_version` ของ Retail/Service (`5a`/`5b`): เพิ่มแล้ว
> - M-5: `DATABASE_URL` ของ `micro-business-admin` ยังขาด `sslmode=require`; `SHOP_RO_DATABASE_URL` พักไว้ก่อน
> - Batch 2A–2C: ยังไม่ deploy บน Production
>
> หมายเหตุ: สถานะข้างต้นบันทึกตามการยืนยันของเจ้าของ ณ วันที่ระบุ ไม่ใช่การตรวจ Neon/Vercel ซ้ำในรอบแก้เอกสารนี้
> อัปเดตเอกสารล่าสุด 2026-12-30: เพิ่มขอบเขตการเชื่อมโยง (audit MBA ↔ โค้ด `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`) โดยไม่แก้เนื้อหาแผน/สถานะงาน

- วันที่: 2026-12-27
- ผู้จัดทำ: MBA (AI)
- สถานะ: **PLAN ONLY สำหรับ Neon Production (ยังไม่รันบน prod / ยังไม่ขอ TOTP)** | Work B ทำแล้วบน Local Docker | **DB-01b เพิ่มในแผนแล้ว (อนุมัติ 2026-12-27, ยังไม่รัน)**
- อ้างอิง: `PRE-PENTEST-MASTER-REPORT.md` (Phase 5), `REPORTS/2026-12-27-neon-prod-prepentest-m1-m6-readonly.md` (M-1..M-6, commit `30dc370`)

## Guardrails (ยึดตามคำสั่งงาน)
- ห้ามรัน DDL/DML บน Neon Production ในรอบนี้เด็ดขาด (รอบนี้เตรียมแผน SQL ส่งตรวจ ก่อนขอ TOTP)
- ห้าม Push / Deploy / แตะ Vercel และห้ามแตะไฟล์ค้างใน root repo / Rental
- Local Docker (`mbs_master_test`) pre-approved ให้ดำเนินการได้ (schema-only, ห้ามดึงข้อมูลลูกค้าจริงจาก Production ลงมา)

## ข้อเท็จจริงก่อนวางแผน (อ่านจาก Neon prod + code จริง)

### DB-01 (4 ตาราง FNB sync/idempotency)
- ตารางเป้าหมาย: `mbs_fnb_idempotency_tracker`, `mbs_fnb_sync_anomalies`, `mbs_fnb_sync_outbox`, `mbs_fnb_sync_state`
- Owner ปัจจุบัน (prod): `neondb_owner` ทั้ง 4 ตาราง
- Sequence ที่เกี่ยวข้อง (prod): `public.mbs_fnb_sync_outbox_seq_seq` (owner=`neondb_owner`, ผูกคอลัมน์ `mbs_fnb_sync_outbox.seq`) — ตารางอื่นไม่มี serial sequence
- Grants ปัจจุบัน (prod, จาก `information_schema.role_table_grants`): แต่ละตารางมี grants ให้ `authenticated` (DML), `mbs_core_app` (DML), `neondb_owner` (ALL) — **`mbs_fnb_app` ไม่มี DML**
- ตรวจโค้ด Core (`00-PRODUCTS/Micro-Business-Suite`): `grep -rl` ไม่พบการอ้างอิงชื่อ 4 ตารางนี้ในโค้ด Core เลย (ผลว่าง) → ถอนสิทธิ์ `mbs_core_app` บน 4 ตารางนี้ไม่น่ากระทบ Core code path โดยตรง

### DB-02 (view `core_linked_shops`)
- Grants ปัจจุบัน (prod): `authenticated` มี DELETE/INSERT/SELECT/UPDATE; `mbs_core_app` มี SELECT; `mbs_core_ro` มี SELECT; `neondb_owner` มี ALL
- เป้าหมายตามคำสั่ง: REVOKE ALL จาก `authenticated` และยืนยัน post-check ว่าเหลือสิทธิ์ SELECT ของ `mbs_core_ro` (และสิทธิ์ที่จำเป็นของ `mbs_core_app` ตามนโยบาย) เท่านั้น ไม่มี role เกินจำเป็นหลงเหลือ

> อัปเดต (2026-12-27, พี่ฆังอนุมัติ): drift ที่พบว่า 4 ตาราง FNB มี DML grant ให้ `authenticated` ด้วย ถูกเพิ่มเป็น **DB-01b** ในแผนนี้แล้ว (แผนเท่านั้น ยังไม่รัน prod).

---

# งาน A — แผน SQL สำหรับ Neon Production (PLAN ONLY)

> รันเมื่อได้รับ TOTP + คำยืนยันจากพี่ฆังเท่านั้น. รันเป็น role ที่มีสิทธิ์จัดการ owner/grants (เช่น `neondb_owner` / role admin ผ่าน Neon MCP `run_sql` ด้วย `role_name` ที่เหมาะสม) บน DB `neondb` โปรเจกต์ `mbs-suite`.

## DB-01 — โอน owner + ปรับ grants 4 ตาราง FNB sync/idempotency

### Pre-check SQL (อ่านอย่างเดียว)
```sql
-- 1) owner ปัจจุบันของตาราง
SELECT tablename, tableowner
FROM pg_tables
WHERE schemaname='public'
  AND tablename IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
ORDER BY tablename;

-- 2) owner ของ sequence ที่เกี่ยวข้อง
SELECT n.nspname AS schema, c.relname AS sequence_name, pg_get_userbyid(c.relowner) AS owner
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE c.relkind='S' AND n.nspname='public'
  AND c.relname LIKE '%mbs_fnb_%sync%' OR c.relname LIKE '%idempotency_tracker%';

-- 3) grants ปัจจุบันของตารางเป้าหมาย
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public'
  AND table_name IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
ORDER BY table_name, grantee, privilege_type;

-- 4) ยืนยัน role เป้าหมายมีอยู่จริง
SELECT rolname, rolcanlogin FROM pg_roles
WHERE rolname IN ('mbs_fnb_migrator','mbs_fnb_app','mbs_core_app')
ORDER BY rolname;
```

**Expected ก่อนแก้:** owner ตาราง = `neondb_owner`; sequence `mbs_fnb_sync_outbox_seq_seq` owner = `neondb_owner`; `mbs_core_app` และ `authenticated` มี DML; `mbs_fnb_app` ไม่มี DML.

### Fix SQL (DB-01) — รันใน transaction เดียว
```sql
BEGIN;

-- A) โอน owner ตาราง -> mbs_fnb_migrator
ALTER TABLE public.mbs_fnb_idempotency_tracker OWNER TO mbs_fnb_migrator;
ALTER TABLE public.mbs_fnb_sync_anomalies      OWNER TO mbs_fnb_migrator;
ALTER TABLE public.mbs_fnb_sync_outbox          OWNER TO mbs_fnb_migrator;
ALTER TABLE public.mbs_fnb_sync_state           OWNER TO mbs_fnb_migrator;

-- B) โอน owner sequence ที่เกี่ยวข้อง (พบจริง: mbs_fnb_sync_outbox_seq_seq)
ALTER SEQUENCE public.mbs_fnb_sync_outbox_seq_seq OWNER TO mbs_fnb_migrator;

-- C) REVOKE ALL จาก mbs_core_app (ถอด cross-module access)
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_idempotency_tracker FROM mbs_core_app;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_anomalies      FROM mbs_core_app;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_outbox          FROM mbs_core_app;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_state           FROM mbs_core_app;
REVOKE ALL PRIVILEGES ON SEQUENCE public.mbs_fnb_sync_outbox_seq_seq FROM mbs_core_app;

-- D) GRANT DML ให้ mbs_fnb_app (ตามนโยบาย app role)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_idempotency_tracker TO mbs_fnb_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_anomalies      TO mbs_fnb_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_outbox          TO mbs_fnb_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_state           TO mbs_fnb_app;
GRANT USAGE, SELECT ON SEQUENCE public.mbs_fnb_sync_outbox_seq_seq TO mbs_fnb_app;

COMMIT;
```

> หมายเหตุ: ไม่ได้ revoke `authenticated` บน 4 ตารางนี้ (นอก scope คำสั่ง) — คงสถานะเดิมไว้และรายงานเป็น drift แยก. หากต้องการปิดด้วยให้เพิ่ม REVOKE ALL FROM authenticated ในรอบ TOTP เดียวกัน (ต้องยืนยันผลกระทบก่อน).

### Post-check SQL (DB-01)
```sql
-- owner ต้องเป็น mbs_fnb_migrator
SELECT tablename, tableowner
FROM pg_tables
WHERE schemaname='public'
  AND tablename IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
ORDER BY tablename;

SELECT n.nspname AS schema, c.relname AS sequence_name, pg_get_userbyid(c.relowner) AS owner
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE c.relkind='S' AND n.nspname='public' AND c.relname='mbs_fnb_sync_outbox_seq_seq';

-- mbs_fnb_app ต้องมี DML ครบ, mbs_core_app ต้องไม่มีสิทธิ์
SELECT t.table_name,
  has_table_privilege('mbs_fnb_app', t.table_name, 'SELECT') AS fnb_app_sel,
  has_table_privilege('mbs_fnb_app', t.table_name, 'INSERT') AS fnb_app_ins,
  has_table_privilege('mbs_fnb_app', t.table_name, 'UPDATE') AS fnb_app_upd,
  has_table_privilege('mbs_fnb_app', t.table_name, 'DELETE') AS fnb_app_del,
  has_table_privilege('mbs_core_app', t.table_name, 'SELECT') AS core_app_sel,
  has_table_privilege('mbs_core_app', t.table_name, 'INSERT') AS core_app_ins,
  has_table_privilege('mbs_core_app', t.table_name, 'UPDATE') AS core_app_upd,
  has_table_privilege('mbs_core_app', t.table_name, 'DELETE') AS core_app_del
FROM information_schema.tables t
WHERE t.table_schema='public'
  AND t.table_name IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
ORDER BY t.table_name;

-- ไม่มี grant เหลือให้ mbs_core_app บน 4 ตาราง/sequence
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public'
  AND table_name IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
  AND grantee='mbs_core_app'
ORDER BY 1,3;
```

**Expected หลังแก้:** owner ตาราง+sequence = `mbs_fnb_migrator`; `mbs_fnb_app` DML เต็ม; `mbs_core_app` ไม่มีแถว grant เหลือ.

### Rollback SQL (DB-01)
```sql
BEGIN;
-- คืน owner
ALTER TABLE public.mbs_fnb_idempotency_tracker OWNER TO neondb_owner;
ALTER TABLE public.mbs_fnb_sync_anomalies      OWNER TO neondb_owner;
ALTER TABLE public.mbs_fnb_sync_outbox          OWNER TO neondb_owner;
ALTER TABLE public.mbs_fnb_sync_state           OWNER TO neondb_owner;
ALTER SEQUENCE public.mbs_fnb_sync_outbox_seq_seq OWNER TO neondb_owner;

-- คืนสิทธิ์ mbs_core_app
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_idempotency_tracker TO mbs_core_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_anomalies      TO mbs_core_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_outbox          TO mbs_core_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_state           TO mbs_core_app;
GRANT ALL PRIVILEGES ON SEQUENCE public.mbs_fnb_sync_outbox_seq_seq TO mbs_core_app;

-- ถอน mbs_fnb_app (กลับสู่สถานะเดิม)
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_idempotency_tracker FROM mbs_fnb_app;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_anomalies      FROM mbs_fnb_app;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_outbox          FROM mbs_fnb_app;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_state           FROM mbs_fnb_app;
REVOKE ALL PRIVILEGES ON SEQUENCE public.mbs_fnb_sync_outbox_seq_seq FROM mbs_fnb_app;
COMMIT;
```

---

## DB-01b — REVOKE DML ของ `authenticated` บน 4 ตาราง FNB sync/idempotency (เพิ่มตามอนุมัติ 2026-12-27)

> แผนเท่านั้น (ยังไม่รัน prod). เหตุผล: จากหลักฐาน prod 4 ตารางนี้มี DML grant ให้ role `authenticated` ด้วย (นอกนโยบายแอป); พี่ฆังอนุมัติให้เพิ่มในแผนเพื่อรันพร้อมรอบ TOTP รวม.

### Pre-check SQL (อ่านอย่างเดียว)
```sql
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public'
  AND table_name IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
  AND grantee='authenticated'
ORDER BY table_name, privilege_type;
```

**Expected ก่อนแก้:** `authenticated` มี DELETE/INSERT/SELECT/UPDATE บนทั้ง 4 ตาราง.

### Fix SQL (DB-01b) — รันใน transaction เดียว
```sql
BEGIN;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_idempotency_tracker FROM authenticated;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_anomalies      FROM authenticated;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_outbox          FROM authenticated;
REVOKE ALL PRIVILEGES ON TABLE public.mbs_fnb_sync_state           FROM authenticated;
COMMIT;
```

### Post-check SQL (DB-01b)
```sql
-- ต้องไม่มี grant เหลือให้ authenticated
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public'
  AND table_name IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
  AND grantee='authenticated'
ORDER BY table_name, privilege_type;

-- ยืนยัน mbs_fnb_app ยังมี DML ครบ (ไม่กระทบ)
SELECT t.table_name,
  has_table_privilege('mbs_fnb_app', t.table_name, 'SELECT') AS fnb_app_sel,
  has_table_privilege('mbs_fnb_app', t.table_name, 'INSERT') AS fnb_app_ins,
  has_table_privilege('mbs_fnb_app', t.table_name, 'UPDATE') AS fnb_app_upd,
  has_table_privilege('mbs_fnb_app', t.table_name, 'DELETE') AS fnb_app_del
FROM information_schema.tables t
WHERE t.table_schema='public'
  AND t.table_name IN (
    'mbs_fnb_idempotency_tracker','mbs_fnb_sync_anomalies',
    'mbs_fnb_sync_outbox','mbs_fnb_sync_state'
  )
ORDER BY t.table_name;
```

**Expected หลังแก้:** ไม่มีแถว grant ของ `authenticated`; `mbs_fnb_app` ยังคง DML ครบ.

### Rollback SQL (DB-01b)
```sql
BEGIN;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_idempotency_tracker TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_anomalies      TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_outbox          TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mbs_fnb_sync_state           TO authenticated;
COMMIT;
```

---

## DB-02 — REVOKE DML ของ `authenticated` บน view `core_linked_shops`

### Pre-check SQL (อ่านอย่างเดียว)
```sql
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public' AND table_name='core_linked_shops'
ORDER BY grantee, privilege_type;

-- ยืนยัน object type
SELECT table_schema, table_name, table_type
FROM information_schema.tables
WHERE table_schema='public' AND table_name='core_linked_shops';
```

**Expected ก่อนแก้:** `authenticated` มี DELETE/INSERT/SELECT/UPDATE; `mbs_core_app` SELECT; `mbs_core_ro` SELECT; `neondb_owner` ALL.

### Fix SQL (DB-02) — รันใน transaction เดียว
```sql
BEGIN;
REVOKE ALL PRIVILEGES ON TABLE public.core_linked_shops FROM authenticated;
COMMIT;
```

> ใช้ `ON TABLE` ได้กับ view เช่นกันใน Postgres; ถ้าต้องการระบุชัดใช้ `ON public.core_linked_shops` (view) — ผลเท่ากัน.

### Post-check SQL (DB-02)
```sql
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public' AND table_name='core_linked_shops'
ORDER BY grantee, privilege_type;

-- สรุปแบบอ่านง่าย
SELECT
  has_table_privilege('mbs_core_ro',  'public.core_linked_shops', 'SELECT') AS core_ro_select,
  has_table_privilege('mbs_core_app', 'public.core_linked_shops', 'SELECT') AS core_app_select,
  has_table_privilege('authenticated','public.core_linked_shops', 'SELECT') AS authenticated_select,
  has_table_privilege('authenticated','public.core_linked_shops', 'INSERT') AS authenticated_insert,
  has_table_privilege('authenticated','public.core_linked_shops', 'UPDATE') AS authenticated_update,
  has_table_privilege('authenticated','public.core_linked_shops', 'DELETE') AS authenticated_delete;
```

**Expected หลังแก้:** ไม่มีแถว grant ของ `authenticated`; `mbs_core_ro` SELECT=true; `mbs_core_app` SELECT=true; `authenticated_*` ทุกตัว=false. (`neondb_owner` owner privileges จะยังเห็นใน grants view ได้ตามปกติของ owner — ไม่ใช่ role เกินจำเป็น)

### Rollback SQL (DB-02)
```sql
BEGIN;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.core_linked_shops TO authenticated;
COMMIT;
```

---

## ความเสี่ยง / ข้อควรระวังก่อนขอ TOTP

1. **DB-01 ถอนสิทธิ์ `mbs_core_app` จาก 4 ตาราง FNB sync:** ตรวจโค้ด Core แล้วไม่พบการอ้างอิงชื่อ 4 ตารางนี้ (`grep` ว่างใน `00-PRODUCTS/Micro-Business-Suite`) — ความเสี่ยงต่ำ แต่ควร smoke test Core + FNB sync flow หลัง apply.
2. **`authenticated` บน 4 ตาราง FNB sync**: เดิมนอก scope DB-01 แต่พี่ฆังอนุมัติให้เพิ่มเป็น **DB-01b** ในแผนนี้แล้ว (ยังไม่รัน prod) — ให้รันหลัง DB-01 และ post-check ก่อน DB-02.
3. **`neondb_owner` ยังเป็น owner/มี ALL บน view หลัง DB-02:** เป็น owner ปกติ ไม่ใช่ role แอป.
4. **ลำดับ:** ทำ DB-01 และ DB-02 ใน transaction แยกกัน (คนละ BEGIN/COMMIT) เพื่อให้ rollback เฉพาะส่วนได้.

## คำแนะนำเรื่องการรวมรอบ TOTP (ตอบคำถามท้ายงาน A)

- **แนะนำ: รวมรัน TOTP รอบเดียวกับ Track 2 ได้** ถ้า Track 2 พร้อมแล้ว (migration เพิ่ม `token_version` ให้ Retail+Service และการเคลียร์ dirty record `mbs_retail_tenant_isolation`) เพราะทุกอย่างเป็นการเปลี่ยนแปลง Neon prod ที่ต้อง TOTP เหมือนกัน และ DB-01/DB-01b/DB-02 เป็น grants/owner DDL ที่แยกโดเมนจาก schema migration ของ Retail/Service.
- **วิธีรวมที่ปลอดภัย:** รันเป็นลำดับขั้นย่อยในรอบ TOTP เดียวกัน แต่ **แยก transaction + post-check ทุกขั้น**: (1) DB-01 → post-check (2) DB-01b → post-check (3) DB-02 → post-check (4) resolve dirty `mbs_retail_tenant_isolation` record (ตามแผน Track 2) → post-check (5) migration token_version Retail/Service → post-check. หยุดทันทีถ้าขั้นใด post-check ไม่ผ่าน.
- **ถ้า Track 2 ยังไม่พร้อม:** DB-01/DB-01b/DB-02 รันก่อนได้เลยในการขอ TOTP รอบเดียว (งานเล็ก, isolated, reversible) ไม่ควรรอ Track 2 เพียงเพราะอยากรวม.
- **สถานะอนุมัติแผน:** DB-01b ถูกเพิ่มในแผนตามคำอนุมัติพี่ฆัง (2026-12-27) — ยังไม่รันบน prod; รอรวมรอบ TOTP เดียวกับ Track 2.

---

# งาน B — Sync Schema Local Docker `mbs_master_test` (D-09) — ทำแล้ว

- สภาพแวดล้อม: `mbs-integration-pg` (127.0.0.1:54329) / DB `mbs_master_test` / user `postgres`
- โหมด: **schema-only** (ไม่มีการดึงข้อมูลจาก Production; ใช้โครงสร้างจาก prod เฉพาะ metadata เพื่อเขียน DDL idempotent แล้ว apply บน local)
- เวลา: 2026-12-27

## สิ่งที่แก้ (schema-only)
1. `companies` — เพิ่มคอลัมน์ที่ขาดให้ตรง prod: `license_key`, `customer_name`, `customer_email`, `customer_phone`, `price_amount(12,2) DEFAULT 0`, `price_currency varchar(10) DEFAULT 'THB'`, `trial_end`, `last_renewed_at`, `notes`, `business_type varchar(30) DEFAULT 'general'` (ทั้งหมด `ADD COLUMN IF NOT EXISTS`)
2. สร้างตาราง `bridge_link_codes` (พร้อม sequence/index/PK/UNIQUE/FK → companies)
3. สร้างตาราง `module_links` (พร้อม sequence/index/PK/FK → companies/partial unique active shop)
4. สร้างตาราง `shops` (พร้อม sequence/index/PK/UNIQUE/check constraint status)
5. สร้างตาราง `subscription_events` (พร้อม sequence/index/PK/FK → companies, FK → users)

## หลักฐานหลังรัน (จริง)

### `\d companies` (mbs_master_test)
```
                                           Table "public.companies"
       Column        |           Type           | Collation | Nullable |                Default
---------------------+--------------------------+-----------+----------+---------------------------------------
 id                  | integer                  |           | not null | nextval('companies_id_seq'::regclass)
 name                | character varying(255)   |           | not null |
 plan_type           | character varying(50)    |           | not null | 'FREE'::character varying
 max_users           | integer                  |           | not null | 1
 subscription_status | character varying(50)    |           | not null | 'Active'::character varying
 expiry_date         | timestamp with time zone |           |          |
 created_at          | timestamp with time zone |           |          | CURRENT_TIMESTAMP
 updated_at          | timestamp with time zone |           |          | CURRENT_TIMESTAMP
 is_audit            | boolean                  |           | not null | false
 license_key         | text                     |           |          |
 customer_name       | character varying(255)   |           |          |
 customer_email      | character varying(255)   |           |          |
 customer_phone      | character varying(50)    |           |          |
 price_amount        | numeric(12,2)            |           |          | 0
 price_currency      | character varying(10)    |           |          | 'THB'::character varying
 trial_end           | timestamp with time zone |           |          |
 last_renewed_at     | timestamp with time zone |           |          |
 notes               | text                     |           |          |
 business_type       | character varying(30)    |           |          | 'general'::character varying
```
(มี `customer_name` แล้ว; FK ใหม่จาก bridge_link_codes/module_links/subscription_events อ้าง companies ปรากฏในตาราง references)

### ตารางเป้าหมายที่ต้องมี
```
     table_name
---------------------
 bridge_link_codes
 module_links
 shops
 subscription_events
(4 rows)
```

## ผลงาน B
- **ผ่าน (Schema sync ตามขอบเขตที่สั่ง):** `companies.customer_name` มีแล้ว + `bridge_link_codes`, `module_links`, `subscription_events`, `shops` มีแล้วบน `mbs_master_test` (schema-only, ไม่ดึงข้อมูล prod)
- ไม่ได้แก้ Neon Production / ไม่ได้ push / ไม่ได้แตะ Vercel / ไม่ได้แตะ root repo files ที่ไม่เกี่ยวข้อง / ไม่ได้แตะ Rental

## ไฟล์ที่เปลี่ยนในรอบนี้
- เพิ่ม: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/2026-12-27-db01-db02-isolation-fix-plan.md` (เอกสารแผน+ผลงาน B)
