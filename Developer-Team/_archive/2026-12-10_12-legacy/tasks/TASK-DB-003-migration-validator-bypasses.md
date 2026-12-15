# TASK-DB-003 — ปิดช่อง bypass ของ migration-safety validator

**ที่มา:** Seaglass รายงาน (11 ธ.ค.) → **ฌอนพิสูจน์ซ้ำเองด้วย fixture 3 เคส** ว่าจับไม่ได้จริง
**ผู้รับผิดชอบ:** Flint (งานเดิมอยู่มือ Flint) · **ผู้ตรวจ:** ฌอน
**Repo:** `00-PRODUCTS/Micro-Business-Suite` — แก้ `tests/migration-safety.test.mjs` เท่านั้น
**สถานะ:** **DONE (local, ไม่ push)** — commit `4996590` · ฌอนตรวจซ้ำ 2026-12-12: `node --test tests/migration-safety.test.mjs` = 12/12 pass (B1–B4 เป็น NEGATIVE ครบ, มี fail-closed `unparsed ALTER`, rollback ต้องมี DDL จริง)

---

## 1. ช่องที่พิสูจน์แล้วว่าจับไม่ได้ (ผลรันจริงของฌอน)

validator `efbbe4c` ทำงานถูกกับเคสปกติ แต่ 3 เคสนี้ **violations = 0 ทั้งที่ผิด**:

| # | เคส | สิ่งที่ใส่ | ผลจริง |
|---|---|---|---|
| B1 | backup ถูกคอมเมนต์ไว้ | `-- EXECUTE 'CREATE TABLE expenses_bak AS TABLE expenses';` แล้ว `ALTER ... TYPE DATE` | ❌ ผ่าน (MISSED) |
| B2 | ALTER แบบมี schema | `EXECUTE 'ALTER TABLE public.expenses ALTER COLUMN expense_date TYPE DATE';` ไม่มี backup | ❌ ผ่าน (MISSED) |
| B3 | ใช้ `SET DATA TYPE` | `ALTER TABLE expenses ALTER COLUMN expense_date SET DATA TYPE DATE;` | ❌ ผ่าน (MISSED) |
| B4 | rollback ปลอม | rollback เป็น `SELECT 'expenses_bak expenses expense_date';` (ไม่มีคำสั่ง SQL จริง) | ❌ ผ่าน (MISSED) |

> B1–B3 = validator มองไม่เห็น ALTER/backup ที่มีจริง → **migration อันตรายหลุดได้**
> B4 = ตรวจ "rollback มีอยู่" ด้วยการหา string เท่านั้น → ใส่ SELECT ปลอมก็ผ่าน

## 2. สิ่งที่ต้องทำ

1. **ตัด comment ออกก่อนวิเคราะห์** — ลบ `--...` (ถึงท้ายบรรทัด) และ `/* ... */` ออกจาก source ก่อน regex ทุกตัว
   - ⚠️ ห้ามลบ `--` ที่อยู่ใน string literal (`'...'`) — เขียนตัวตัดแบบง่ายที่รู้จัก quote เดี่ยว/คู่ และ dollar-quote `$$ ... $$`
2. **รับ ALTER ทุก syntactic form**
   - `ALTER TABLE [ONLY] [schema.]<table> ALTER [COLUMN] <col> TYPE <type>`
   - `... SET DATA TYPE <type>`
   - ทั้งแบบ literal และแบบ `EXECUTE format('ALTER TABLE %I ...', ...)`
   - ถ้า parse ชื่อตารางไม่ได้ → **violation "unparsed ALTER"** (fail closed ไม่ใช่ปล่อยผ่าน)
3. **backup ต้องเป็นคำสั่งจริง** — `CREATE TABLE ... AS TABLE` ที่ไม่ถูกคอมเมนต์ และอยู่ก่อน ALTER ในไฟล์เดียวกัน
4. **rollback ต้องมีคำสั่ง `ALTER ... TYPE`/`SET DATA TYPE` ของ table.column เดียวกันจริง** — ไม่ใช่แค่ข้อความอ้างถึง
   - ถ้า rollback ยังเขียนไม่ละเอียด → violation "rollback has no actual DDL"

## 3. ห้ามทำ

- ห้ามแก้ `migrations/manual/*.sql` (ของจริงผ่านอยู่แล้ว)
- ห้ามผ่อนกฎเดิม (guard / per-table backup / position rule) เพื่อให้ test เก่าผ่าน
- ห้ามแตะ DB / `.env*` / secret / ห้าม push

## 4. เกณฑ์ตรวจรับ

1. เพิ่ม negative test 4 เคส (B1–B4) — **ต้อง fail บน validator เก่า และผ่าน (จับได้) บน validator ใหม่**
2. positive test เดิมทั้งหมดยังผ่าน: `node --test tests/migration-safety.test.mjs` = 12/12 (8 เดิม + 4 ใหม่)
3. `migrations/manual/fix_column_types.sql` + `_rollback.sql` ยังผ่าน (0 violations)
4. fixture ที่ใช้ `EXECUTE format(...)` แบบ dynamic ยังถูกจับ (ของจริงเป็น dynamic)
5. `pnpm typecheck` · `pnpm lint` (0 errors) · `pnpm test` ผ่าน · worktree clean หลัง commit

## 5. Rollback

`git revert <commit>` — ไม่กระทบ runtime (test-only)

## 6. หมายเหตุ

- validator นี้เป็น **เครื่องมือกันความผิดพลาด ไม่ใช่ด่านความปลอดภัย** — ยังต้องมีคนอ่าน SQL ก่อนรัน prod เสมอ
- งานนี้ไม่ปิดช่อง "source order ≠ runtime order" (backup อยู่ใน `IF EXISTS` คนละบล็อกกับ ALTER) — ยอมรับเป็นข้อจำกัดและเขียนไว้ในหัวไฟล์ test
