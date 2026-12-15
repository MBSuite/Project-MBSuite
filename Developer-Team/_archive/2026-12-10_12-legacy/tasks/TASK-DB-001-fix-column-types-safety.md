# TASK-DB-001 — แก้ `fix_column_types.sql` ให้ปลอดภัย + คืนความน่าเชื่อถือของเอกสาร

- ออกโดย: ฌอน (PM)
- วันที่: 2026-12-10
- คำสั่งพี่ฆัง: **"ขอบคุณที่ตรวจเจอ มีแนวทางแก้ไขอย่างไร เพราะเรื่องนี้กระทบเรื่องความน่าเชื่อถือ"**
- repo: `00-PRODUCTS/Micro-Business-Suite`
- ระดับ: 🟠 กลาง-สูง (แตะ schema) · **งานนี้แก้ "ไฟล์/สคริปต์" เท่านั้น — ห้ามรันกับ DB ใด ๆ**

---

## 1. ข้อเท็จจริงที่ตรวจแล้ว — หนักกว่าที่รายงานรอบแรก

| # | ข้อ | หลักฐาน |
|---|---|---|
| 1 | ไฟล์นี้อ้างว่าสร้าง backup table ให้เอง | `migrations/fix_column_types.sql:4` → `-- Safety: Creates backup tables before altering columns` |
| 2 | แต่**ไม่มี** SQL สร้าง backup table เลย — มีแค่คอมเมนต์บอกให้คนไป `pg_dump` เอง | `:7-11` (คอมเมนต์), ทั้งไฟล์ไม่มี `CREATE TABLE` |
| 3 | มี `ALTER COLUMN ... TYPE` 3 คำสั่ง (เปลี่ยนชนิดคอลัมน์จริง) | `:18-19`, `:22-23`, `:26-27` |
| 4 | **ไฟล์นี้ถูกรันอัตโนมัติ** โดย bootstrap runner | `scripts/bootstrap-init-db.mjs:27` อยู่ใน `FILES` |
| 5 | ไฟล์ที่ "ถูกถอดออกอย่างปลอดภัย" เป็น**อีกไฟล์** (`_date_timestamp`) ไม่ใช่ไฟล์นี้ | `scripts/bootstrap-init-db.mjs:58-60` |
| 6 | ไม่มี rollback SQL จริง (บอกให้ restore ทั้ง DB) | `:38-43` |
| 7 | ขัดกฎองค์กร: ห้ามแก้ชนิดคอลัมน์ใน production | `CORE_RULES.md:22` |
| 8 | มีเครื่องมือตรวจอยู่แล้วแต่ไม่ถูกใช้กั้น | `scripts/check-column-types.mjs` (exit 0/1/2, read-only) |
| 9 | ทีมรู้เรื่องนี้บางส่วนแล้ว แต่ยังไม่แก้ | `docs/AUDIT.md:40`, `docs/AUDIT-CHECKLIST.md:116-120, 168-169` |

**ต้นเหตุของปัญหา "ความน่าเชื่อถือ":** ไม่ใช่ SQL ผิด — แต่คือ **คอมเมนต์สัญญาว่ามี safety ที่ไม่มีอยู่จริง** และ **ไฟล์อันตรายถูกจัดเข้า pipeline อัตโนมัติ** ขณะที่อีกไฟล์ถูกถอดออกด้วยเหตุผลเดียวกัน

---

## 2. แนวทางแก้ 3 ชั้น (ทำครบทั้ง 3)

### ชั้น 1 — ตัดออกจาก pipeline อัตโนมัติ (สำคัญที่สุด)

1. ลบ `"migrations/fix_column_types.sql"` ออกจาก `FILES` ใน `scripts/bootstrap-init-db.mjs:27`
   - ใส่คอมเมนต์แบบเดียวกับบรรทัด 58-60 ว่าถูกถอดเพราะเปลี่ยนชนิดคอลัมน์ และต้องอนุมัติรายครั้ง
2. ย้ายไฟล์ไป `migrations/manual/fix_column_types.sql` และคู่แฝด `fix_column_types_date_timestamp.sql` ก็ควรย้ายไปด้วยเพื่อไม่ให้สับสน
3. อัปเดตเอกสารที่อ้าง path เดิม: `docs/AUDIT.md:40`, `docs/AUDIT-CHECKLIST.md:116-120,168-169`, `scripts/check-column-types.mjs:5`

### ชั้น 2 — ทำให้ SQL "พูดความจริง" และรันซ้ำได้

เขียน `migrations/manual/fix_column_types.sql` ใหม่เป็นแบบนี้ (โครง):

```sql
-- ไม่มีการรันอัตโนมัติ — ต้องรันมือหลังอนุมัติและ pg_dump แล้วเท่านั้น
SET lock_timeout = '5s';
SET statement_timeout = '120s';

DO $$
BEGIN
  -- 1) backup จริง ก่อนแตะอะไร
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_name='expenses' AND column_name='expense_date'
               AND data_type IN ('character varying','text')) THEN

    EXECUTE format('CREATE TABLE IF NOT EXISTS %I AS TABLE %I',
                   'expenses_bak_20261210', 'expenses');

    EXECUTE 'ALTER TABLE expenses ALTER COLUMN expense_date TYPE DATE USING expense_date::date';
    RAISE NOTICE 'expenses.expense_date -> DATE (backup: expenses_bak_20261210)';
  ELSE
    RAISE NOTICE 'skip: expenses.expense_date ไม่ใช่ varchar แล้ว';
  END IF;
END $$;
-- ทำแบบเดียวกันกับ invoices.created_at และ payment_vouchers.issue_date
```

- ทุก `ALTER` ต้องมี: guard ชนิดคอลัมน์ → `CREATE TABLE ... AS TABLE` (backup จริง) → `ALTER`
- **ห้ามใช้ `USING x::date` แบบไม่มี guard** เพราะถ้ามีค่าแปลกปลอมจะล้มกลางทางและเหลือสภาพครึ่ง ๆ
- เพิ่ม `migrations/manual/fix_column_types_rollback.sql` ที่กู้จาก backup table จริง (ไม่ใช่ "restore ทั้ง DB")

### ชั้น 3 — กันคนพลาดซ้ำ (ถาวร)

4. `scripts/apply-column-type-fix.mjs` (ใหม่) — ตัวรันเดียวที่แตะไฟล์นี้ได้ ต้องมี env `MBS_ALLOW_COLUMN_TYPE_CHANGE=1` + พิมพ์ชื่อ DB ให้ยืนยัน + รัน `check-column-types` ก่อน/หลัง
5. เพิ่ม `tests/migration-safety.test.mjs` — สแกนทุกไฟล์ใน `migrations/` แล้ว **fail** ถ้าเจอ `ALTER COLUMN ... TYPE` ที่ไม่มีทั้ง `CREATE TABLE` และ `IF EXISTS` อยู่ในไฟล์เดียวกัน
   - ผูกเข้า `pnpm test` → ดักได้ทุกครั้งที่ Dev เพิ่ม migration ใหม่
6. `scripts/bootstrap-init-db.mjs` — เพิ่มการเตือนตอน start: ถ้าเจอไฟล์ใน `migrations/manual/` ให้พิมพ์ว่า "มี migration ที่ต้องรันมือ N ไฟล์" (ไม่รันให้)

### ชั้น 4 — เอกสาร + กติกา

7. สร้าง `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md`: ขั้นตอน 9 ข้อ (อนุมัติ → pg_dump → backup table → lock_timeout → รัน → verify → rollback plan → บันทึกผล → แจ้งพี่ฆัง)
8. `docs/DECISIONS.md` — ADR: "ห้าม migration อ้าง safety ที่ไม่มีโค้ดรองรับ"
9. เสนอเพิ่มกฎใน `CORE_RULES.md`: **"คอมเมนต์ใน migration ต้องอธิบายสิ่งที่โค้ดทำจริงเท่านั้น — ถ้าต้องพึ่งคนทำ ให้เขียนว่า 'ต้องรันมือ'"**

---

## 3. เกณฑ์ตรวจรับ

```bash
grep -n "fix_column_types" scripts/bootstrap-init-db.mjs     # ต้องไม่เหลือใน FILES
grep -rn "ALTER COLUMN .* TYPE" migrations/                    # ต้องเหลือแค่ใน migrations/manual/ และมี guard
pnpm test                                                      # migration-safety test ต้องผ่าน
pnpm typecheck && pnpm lint
```

- [ ] bootstrap รันบน DB เปล่าได้โดย **ไม่แตะชนิดคอลัมน์ใด ๆ**
- [ ] รัน `node scripts/check-column-types.mjs` แล้วรายงานผลได้ตามจริง
- [ ] ไฟล์ใน `migrations/manual/` ทุกไฟล์มี backup + guard + rollback คู่กัน
- [ ] ไม่มีคอมเมนต์ไหนอ้าง safety ที่ไม่มีโค้ดรองรับ (ตรวจด้วยตา + test)

## 4. ห้ามทำ

- **ห้ามรัน SQL กับ DB ใด ๆ** (รวม Neon/prod/local) ในงานนี้
- ห้ามใช้ `DROP`/`TRUNCATE`/`DELETE` ในไฟล์ที่แก้
- ห้ามลบไฟล์ประวัติ — ย้ายไป `migrations/manual/` เท่านั้น
- ห้าม push/deploy

## 5. ผลลัพธ์ที่พี่ฆังจะได้ (ตอบเรื่องความน่าเชื่อถือ)

| ก่อน | หลัง |
|---|---|
| คอมเมนต์บอกมี backup แต่ไม่มี | มี `CREATE TABLE ... AS TABLE` จริง + ชื่อ backup table ชัดเจน |
| ไฟล์อันตรายถูกรันอัตโนมัติ | ถูกถอดออก + มี gate ที่ต้องยืนยันตัวตน |
| ไม่มี rollback | มี rollback script ที่กู้จาก backup จริง |
| ความรู้เรื่องนี้อยู่ในหัวคน | กลายเป็น test ที่ดักอัตโนมัติทุก PR |

---

## 6. รอบ 2 (2026-12-10) — หลังธารรีวิว FAIL 1 ข้อ

**ที่ยังไม่ผ่าน (ยืนยันด้วยการอ่าน `tests/migration-safety.test.mjs` จริง):**

| # | ปัญหา | รายละเอียด |
|---|---|---|
| 1 | test เป็น false-positive | ตรวจแบบ "ไฟล์ไหนมี guard/backup บ้าง" แยกอิสระจาก "ไฟล์ไหนมี `ALTER COLUMN ... TYPE`" → ไฟล์ที่มี backup อย่างเดียวก็ผ่าน; ไฟล์ที่มี ALTER แต่ไม่มี backup อาจหลุดถ้ามีไฟล์อื่นมี backup |
| 2 | rollback คืน typmod ไม่ได้ | `migrations/manual/fix_column_types_rollback.sql` คืนแค่ `data_type` จาก `information_schema.columns` → `varchar(50)` กลายเป็น `varchar` (length หาย) |

**ต้องทำ:**

1. **ผูกกันแบบ per-ALTER ไม่ใช่ per-file** — ใน `tests/migration-safety.test.mjs`:
   - parse ทุก `ALTER TABLE <t> ALTER COLUMN <c> TYPE ...` (นับเป็นรายการ)
   - สำหรับ **แต่ละรายการ** ต้องพบหลักฐาน 3 อย่างในไฟล์เดียวกัน: (ก) guard `IF EXISTS` / `information_schema.columns` ที่อ้าง `<t>` + `<c>` (ข) `CREATE TABLE ... AS TABLE <t>` ชื่อ backup (ค) คู่ rollback ที่อ้าง backup ชื่อเดียวกัน
   - ถ้าจำนวน ALTER ≠ จำนวนชุดหลักฐาน → **fail พร้อมบอกว่าขาดตัวไหน**
2. **Negative fixture test** — เขียน SQL ปลอมลง `os.tmpdir()` 2 แบบ แล้ว assert ว่า validator **จับได้**:
   - (ก) มี `ALTER ... TYPE` แต่ไม่มี backup → ต้อง fail
   - (ข) มี backup แต่ `ALTER` คนละคอลัมน์ → ต้อง fail
3. **rollback คืน typmod** — ใช้ `format_type(a.atttypid, a.atttypmod)` จาก `pg_attribute` แทน `information_schema.columns.data_type` และคืน `USING col::<full_type>`
4. อัปเดต `docs/RUNBOOK_COLUMN_TYPE_CHANGE.md` ให้ตรงกับพฤติกรรมใหม่

**เกณฑ์ผ่านรอบ 2:**

```bash
node --test tests/migration-safety.test.mjs        # ผ่าน + มีเคส negative ทำงานจริง
# พิสูจน์ว่า test จับได้จริง: ใส่ fixture ผิดชั่วคราว → ต้อง fail แล้วลบออก
grep -n "format_type" migrations/manual/fix_column_types_rollback.sql   # ต้องมี
pnpm typecheck && pnpm lint
```

- ห้ามรัน SQL กับ DB ใด ๆ (รวม Neon) — งานนี้เป็น test/code ล้วน
- รายงานที่ `Developer-Team/reports/TASK-DB-001-report-round2.md` + commit hash
