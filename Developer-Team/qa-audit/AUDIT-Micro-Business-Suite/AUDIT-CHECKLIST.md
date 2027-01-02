# AUDIT CHECKLIST — Micro-Business-Suite

> Historical audit (2026-10-23). Any Neon `production` labels in this report are
> superseded by the live verification in Gate 3 that Neon is the deployed Production target.
> Do not use this historical report to identify the current Production database.

> **อัปเดต 2026-12-25 (DEV+retest ปิดงาน):** Contacts new redirect, edit redirect, delete ใช้งานได้บน deployed; Promotions create แสดง notice+รายการบน deployed; Branches 409 แสดง error ชัดเจนบน deployed. ไม่มีค้างในรายการนี้. ดู `AUDIT-CONTEXT.md` / `Core-SITEMAP.md`.
>
> **อัปเดต 2026-12-31 (ตรวจ drift โค้ด vs เอกสาร + แก้โค้ด):** ตรวจซ้ำ code จริงที่ `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite` (git log ล่าสุด `55abc46`) — พบรันไทม์ DDL drift ใน `app/api/intl-sync/push/route.ts` (CREATE TABLE IF NOT EXISTS 3 จุด) และแก้แล้วโดยย้ายไป `migrations/add_intl_sync_tables.sql` + ลงทะเบียน bootstrap + route ใช้ read-only schema check (503 เมื่อขาด). ยังไม่ commit/push/ยังไม่รัน migration บน DB. Typecheck ผ่าน, `tests/intl-sync-gateway-auth.test.ts` 2/2 ผ่าน. Route pages (`page.tsx`) = 80 ไฟล์ ตรงกับ `Core-SITEMAP.md`.
>
> **อัปเดต 2027-01-03 (UAT financial E2E — มติพี่ฆัง, ทาง A):** นำเข้า FIN-01..FIN-04 จาก UAT staging financial E2E (2027-01-02) ลง 4 ไฟล์หลักแล้ว. มติพี่ฆัง: ไม่ถูก logic ต้องแก้; DEV แก้โค้ด + เก็บกวาดรายการทดสอบค้างบน staging แบบมีร่องรอย; UAT retest หลังแจ้ง build. ใบส่ง DEV: `REPORTS/2027-01-03-DEV-HANDOFF-FINANCIAL-PAYMENT-VALIDATION.md`. **สถานะรวม: เปิด (รอ DEV แก้ + retest)**.

**วันที่ตรวจซ้ำ/แก้ไข:** 2026-10-23
**วิธีตรวจ:** อ่านไฟล์จริงใน repository + `git diff` (ไม่เชื่อรายงาน `docs/AUDIT.md` เพียงอย่างเดียว) แล้วรัน typecheck/test
**ขอบเขต:** `docs/AUDIT.md` Findings AUD-01 ถึง AUD-04

---

## สรุปสถานะ

| ID | รายการ | ตรวจซ้ำแล้ว | แก้ไขแล้ว | หมายเหตุ |
|---|---|---|---|---|
| AUD-01 | Footer ไม่มีข้อความ/ลิงก์ Microtronic | ✅ ยืนยันว่ายังไม่แก้ | ✅ แก้แล้ว 7 ไฟล์ | LandingPage มีทั้งข้อความและลิงก์ |
| AUD-02 | Runtime code ทำ schema changes | ✅ ยืนยันครบ 5 จุด | ✅ แก้ครบ 5 จุด + 6 จุดนอกขอบเขต (รอบ 2) + แก้ drift intl-sync 2026-12-31 | เดิมไม่เหลือ DDL ในจุด AUD-02; ตรวจซ้ำ 2026-12-31 พบ drift ใน `app/api/intl-sync/push/route.ts` แล้วแก้โค้ดแล้ว (ย้ายไป migration + read-only schema check). ยังไม่ commit/ยังไม่รัน migration บน DB (ดูข้อ 112) |
| AUD-03 | Migration เปลี่ยนชนิดคอลัมน์ใน bootstrap runner | ✅ ยืนยัน | ✅ แก้แล้ว | ถอดออกจาก runner + เพิ่มสคริปต์ตรวจแบบอ่านอย่างเดียว |
| AUD-04 | เอกสารบทบาทไม่ตรงกัน | ✅ ยืนยัน | ✅ แก้แล้ว | `CORE_RULES.md` ตรงกับ `docs/RBAC_STANDARD.md` |

## UAT Financial E2E 2027-01-02 (เปิด — รอ DEV แก้ + retest)

| ID | รายการ | ตรวจพบแล้ว | แก้ไขแล้ว | หมายเหตุ |
|---|---|---|---|---|
| FIN-01 | รับเงิน 0 บาทแล้วใบแจ้งหนี้ถูกปิดเป็น "ชำระแล้ว" + ออกใบเสร็จ 0 บาท (Critical) | ✅ UAT staging จริง (invoice 21 / payment 15) | 🟡 แก้โค้ด local แล้ว (Suite commit `e765ffc`, typecheck ผ่าน) — ยังไม่ deploy/UAT retest | บล็อกยอด <= 0 ทั้งหน้าจอ/ระบบ; ไม่ปิดบิลถ้าเงินไม่ครบ; ไม่สร้างใบเสร็จเมื่อไม่ผ่านเงื่อนไข |
| FIN-02 | กรอกยอดติดลบได้ (-500) คำนวณ VAT/ยอดสุทธิติดลบ; มี payment 16,17 เกิดขึ้น (Major) | ✅ UAT staging จริง | 🟡 แก้โค้ด local แล้ว (`e765ffc`) — ยังไม่ deploy/UAT retest | กันค่าติดลบทั้งหน้าจอ/ระบบ; ยังต้องตรวจ/กลับรายการ payment 16,17 บน staging แบบมีร่องรอย |
| FIN-03 | กดบันทึกซ้ำแล้วเห็น error ดิบฐานข้อมูล `payments_payment_no_key` (Major) | ✅ UAT staging จริง | 🟡 แก้โค้ด local แล้ว (`e765ffc`) — ยังไม่ deploy/UAT retest | กันกดซ้ำปุ่ม + map error เป็นข้อความไทยปลอดภัย; ต้อง UAT retest |
| FIN-04 | คำว่า "ยอดสุทธิ" คนละความหมาย (รายการ/ใบเสร็จก่อน VAT vs หน้าชำระ/พรีวิวรวม VAT) (Major) | ✅ UAT staging จริง | 🟡 แก้โค้ด local แล้ว (`e765ffc`) — ยังไม่ deploy/UAT retest | รายการใบแจ้งหนี้แสดง “ยอดรวมทั้งสิ้น”; ใบเสร็จแสดง “ยอดรับสุทธิ” (รวม VAT หัก WHT) ให้ตรงกัน |

---

## AUD-01 — Footer Microtronic

**ตรวจซ้ำ:** ก่อนแก้ `components/LandingPage.tsx` แสดง `© 2026 Micro-Business-Suite. สงวนลิขสิทธิ์` ไม่มีข้อความหรือลิงก์ตามข้อกำหนด

**แก้ไขแล้ว**

- `components/LandingPage.tsx` — เปลี่ยนข้อความเป็น `Powered by Microtronic © 2026 Microtronic Co., Ltd.` และเพิ่มลิงก์ `https://microtronic.biz/` (`target="_blank"` + `rel="noopener noreferrer"`)
- เปลี่ยนข้อความ footer ให้ตรงกันอีก 6 ไฟล์:
  - `app/login/page.tsx`
  - `app/settings/page.tsx`
  - `app/vouchers/page.tsx`
  - `app/inventory/new/page.tsx`
  - `app/inventory/edit/[id]/EditProductClient.tsx`
  - `app/admin/members/new/page.tsx`

**ยืนยัน:** `grep "Powered by Microtronic"` พบครบ 7 ไฟล์
**ไม่ได้แก้:** `app/admin/members/page.tsx:297` (`© 2026 Control Panel v1.0`) — เป็นป้ายชื่อ Control Panel ไม่ใช่ copyright footer ของผลิตภัณฑ์

---

## AUD-02 — ย้าย schema changes ออกจาก runtime

**ตรวจซ้ำ:** พบครบตามรายงานทั้ง 5 จุด

**แก้ไขแล้ว — runtime ไม่สร้าง/แก้ schema อีกต่อไป**

| ไฟล์ | เดิม | ใหม่ |
|---|---|---|
| `lib/auth.ts` | `CREATE TABLE companies` + `ALTER TABLE users ADD COLUMN company_id` | ตรวจ `information_schema` ว่ามีตาราง/คอลัมน์ ถ้าไม่มี throw error พร้อมบอกให้รัน bootstrap (ตรรกะสร้างบริษัทเริ่มต้นยังอยู่) |
| `lib/settings.ts` | `CREATE TABLE company_settings` + seed row | ตรวจว่ามีตาราง คืน `boolean`; `getCompanySettings`/`updateCompanySettings` คืน error message ถ้า schema ขาด |
| `lib/payroll.ts` | `CREATE TABLE payroll_entries` + index | ตรวจว่ามีตาราง คืน `boolean` |
| `lib/module-config.ts` | `CREATE TABLE company_module_settings` | ตรวจว่ามีตาราง คืน `boolean`; ตัวอ่าน/เขียน overrides throw error ถ้า schema ขาด |
| `lib/actions-helpers.ts` | `ALTER TABLE contacts ADD contact_type` + backfill | ตรวจว่ามีคอลัมน์ คืน `boolean` |

**Callers ที่ปรับให้จัดการ schema ที่ขาด**

- `app/actions/contacts.ts` — คืน `{ success:false, error }`
- `app/api/contacts/route.ts` — ลบฟังก์ชัน DDL ที่ประกาศซ้ำในไฟล์ และคืน 500 พร้อมข้อความ
- `app/api/payroll/route.ts` (GET + POST) — คืน 500 พร้อมข้อความ
- `app/api/payroll/[id]/route.ts` — คืน 500 พร้อมข้อความ

**Migration ที่เพิ่ม (รันผ่าน bootstrap ตามลำดับ)**

1. `migrations/add_companies_table.sql`
2. `migrations/add_users_company_id_column.sql`
3. `migrations/add_company_settings_table.sql` (รวม seed row แบบ idempotent)
4. `migrations/add_company_module_settings_table.sql`
5. `migrations/add_contacts_contact_type_column.sql` (รวม backfill แบบ idempotent)
6. `migrations/add_expenses_columns.sql` (รอบ 2)
7. `migrations/add_payments_invoices_columns.sql` (รอบ 2)
8. `migrations/add_recurring_billing_schema.sql` (รอบ 2)
9. `migrations/add_payroll_entries_table.sql` — มีอยู่เดิมแล้ว ใช้ไฟล์เดิม ไม่สร้างซ้ำ

**Bootstrap runner:** เพิ่ม 8 ไฟล์ใหม่ใน `scripts/bootstrap-init-db.mjs` โดยวาง `add_companies_table.sql` และ `add_users_company_id_column.sql` ก่อน `add_company_tenant_scope.sql`

**ยืนยัน:** `grep "CREATE TABLE|ALTER TABLE|ADD COLUMN"` ใน `lib/` ไม่พบ DDL เหลืออยู่

### แก้เพิ่มเติม — runtime DDL นอกขอบเขต AUD-02 (6 จุด)

การค้นซ้ำพบ schema change ใน runtime อีก 6 จุดที่รายงานตรวจครั้งแรกไม่ได้ระบุ — **แก้ครบทั้ง 6 จุดแล้ว** (รอบที่ 2, 2026-10-23)

| ไฟล์ | เดิม | ใหม่ |
|---|---|---|
| `app/expense-actions.ts` | `CREATE TABLE expenses` + `ALTER TABLE ... ADD COLUMN` 17 คอลัมน์ | `ensureExpensesSchema()` ตรวจ 5 คอลัมน์สำคัญ; ทั้ง 5 callers คืน `{ success:false, error }` ถ้า schema ขาด |
| `app/register/db-init.ts` | `CREATE TABLE users` + `ALTER TABLE users ADD COLUMN` | ตรวจตาราง/คอลัมน์แบบอ่านอย่างเดียว คืน error บอกให้รัน bootstrap (ไม่สร้าง/แก้ตาราง) |
| `app/recurring/page.tsx` | `ALTER TABLE recurring_invoices` + backfill `billing_day` | เรียก `ensureRecurringBillingSchema()` แล้ว `console.warn` ถ้า schema ไม่ครบ (ไม่บล็อกหน้า) |
| `app/api/recurring/generate/route.ts` | `ALTER TABLE recurring_invoices` + `CREATE TABLE subscription_invoices` + index | เรียก helper เดียวกัน และคืน 500 พร้อมข้อความถ้า schema ขาด |
| `app/api/migrate/route.ts` | `ALTER TABLE quotations ADD COLUMN` (2 คอลัมน์) | เปลี่ยนเป็น endpoint **read-only** รายงานสถานะคอลัมน์ (200 = ครบ, 409 = ขาด พร้อมบอกให้รัน bootstrap) |
| `app/actions/vouchers.ts` | `ALTER TABLE payments` 10 คอลัมน์ + `ALTER TABLE invoices ADD is_service` | ตรวจ 11 คอลัมน์ก่อน `BEGIN`; คืน error ถ้า schema ขาด |

**ไฟล์/สคริปต์ที่เพิ่มในรอบนี้**

- `lib/recurring-schema.ts` — helper ตรวจ schema ของ recurring billing ใช้ร่วมกัน 2 จุด
- `migrations/add_expenses_columns.sql`
- `migrations/add_payments_invoices_columns.sql`
- `migrations/add_recurring_billing_schema.sql` (รวม backfill + `subscription_invoices` + unique index)

**ปรับ bootstrap runner เพิ่ม**

- เพิ่ม migration ใหม่ 3 ไฟล์ข้างต้นใน `FILES`
- เพิ่ม migration ที่มีอยู่แล้วแต่ยังไม่ถูกเรียก: `add_company_tenant_scope_quotations_expenses.sql`, `add_company_tenant_scope_payment_vouchers.sql`, `add_company_tenant_scope_master_tables.sql` (ตัวสุดท้ายวางหลัง `add_services_table.sql` เพราะอ้างตาราง `services`)

**ปรับ UI ให้ตรงพฤติกรรมใหม่**

- `app/register/page.tsx` — เปลี่ยนข้อความปุ่มจาก "ซ่อมแซม/แก้ตารางใน Neon" เป็น "ตรวจสอบโครงสร้างตาราง users" พร้อมข้อความผลลัพธ์ที่ตรงกับสิ่งที่ทำจริง

**ยืนยัน (ผลตรวจ 2026-10-23):** `grep -rn "CREATE TABLE|ALTER TABLE|ADD COLUMN" app lib --include=*.ts --include=*.tsx` → ไม่พบ DDL ในจุดที่ AUD-02 ตรวจ · **อัปเดต 2026-12-31:** พบ drift ภายหลังใน `app/api/intl-sync/push/route.ts` (CREATE TABLE IF NOT EXISTS 3 ตาราง `intl_sync_inbox`, `intl_sync_applied`, `intl_sync_projection`) และได้แก้โค้ดแล้วในรอบนี้: เพิ่ม `migrations/add_intl_sync_tables.sql`, ลงทะเบียนใน `scripts/bootstrap-init-db.mjs`, เปลี่ยน route เป็น read-only schema check (`to_regclass`) คืน 503 เมื่อ schema ขาด. **ยังไม่ commit/ยังไม่ push/ยังไม่ได้รัน migration บน DB**. ตรวจขั้นต่ำ: `npm run typecheck` ผ่าน + `tests/intl-sync-gateway-auth.test.ts` ผ่าน 2/2.

---

## AUD-03 — Migration เปลี่ยนชนิดคอลัมน์

**ตรวจซ้ำ:** `migrations/manual/fix_column_types.sql` และ `migrations/manual/fix_column_types_date_timestamp.sql` มี `ALTER COLUMN ... TYPE` 3 คำสั่ง (`expenses.expense_date`, `invoices.created_at`, `payment_vouchers.issue_date`) พร้อม guard + backup table ในไฟล์เดียวกัน; ไม่ถูกระบุใน `FILES` ของ `scripts/bootstrap-init-db.mjs`

**แก้ไขแล้ว**

- ย้าย `migrations/fix_column_types.sql` และ `migrations/fix_column_types_date_timestamp.sql` ไป `migrations/manual/` (ห้ามลบไฟล์ประวัติ) พร้อมคอมเมนต์อธิบายเหตุผล
- เขียน `migrations/manual/fix_column_types.sql` ใหม่ให้ "พูดความจริง": ทุก `ALTER COLUMN ... TYPE` ต้องมี guard (`IF EXISTS` บน `information_schema.columns`) -> `CREATE TABLE ... AS TABLE` (backup จริง) -> `ALTER`; ไม่มี `USING` cast ที่ไม่มี guard; แก้ path ไป `migrations/manual/`; เพิ่ม rollback `migrations/manual/fix_column_types_rollback.sql` (กู้จาก backup table จริง)
- เพิ่ม `scripts/check-column-types.mjs` — สคริปต์ **อ่านอย่างเดียว** ตรวจ `information_schema` ของ 3 คอลัมน์ target, exit code 0 = ตรงแล้ว, 1 = ต้องตรวจ, 2 = เชื่อมต่อไม่ได้
- เพิ่ม npm script: `check:column-types` (เดิม)
- เพิ่ม `scripts/apply-column-type-fix.mjs` — ตัวรันเดียวที่แตะไฟล์ใน `migrations/manual/` ได้; gate: env `MBS_ALLOW_COLUMN_TYPE_CHANGE=1` + พิมพ์ชื่อ DB ยืนยัน + รัน `check-column-types` ก่อน/หลัง
- เพิ่ม `tests/migration-safety.test.mjs` — สแกนทุกไฟล์ใน `migrations/` และ fail ถ้าเจอ `ALTER COLUMN ... TYPE` (รวม `SET DATA TYPE`, schema/ONLY qualification, literal และ dynamic `format()`) ที่ไม่มีทั้ง `CREATE TABLE` และ `IF EXISTS`, หรือ backup อยู่หลัง `ALTER` ในไฟล์เดียวกัน; ยัง fail ถ้า comment ทำให้ backup/ALTER หาย (strip comment ก่อนวิเคราะห์) หรือ rollback เป็น mock (ไม่มี DDL จริง ของ table.column)

**ยังไม่ได้ทำ:** ยังไม่ได้เชื่อมต่อฐานข้อมูลใด ๆ เพื่อยืนยันชนิดคอลัมน์จริง (ไม่มี/env ไม่ได้เปิดเผย `DATABASE_URL`) — ต้องรัน `npm run check:column-types` บนฐานข้อมูลเป้าหมายก่อนตัดสินใจ

---

## AUD-04 — เอกสารบทบาท

**ตรวจซ้ำ:** `CORE_RULES.md` เดิมระบุ users อนุญาตเฉพาะ `superadmin`, `admin` แต่ค่า default เป็น `user` ขัดกับ `docs/RBAC_STANDARD.md`

**แก้ไขแล้ว**

- `CORE_RULES.md:90` → `**Purpose:** System users with role-based access control. Allowed roles: superadmin, admin, and user.`
- `CORE_RULES.md:97` (คอมเมนต์ใน DDL) ระบุ `(superadmin, admin, user)` ตรงกับ canonical roles แล้ว

**ยืนยัน:** canonical roles ทั้งสามตรงกับ `docs/RBAC_STANDARD.md:5-9`

---

## ผลการตรวจอัตโนมัติหลังแก้ไข

| คำสั่ง | ผล |
|---|---|
| `./node_modules/.bin/tsc --noEmit` | ✅ ผ่าน ไม่มี error |
| `node --test tests/**/*.test.mjs` | ✅ ผ่าน 8, ไม่ผ่าน 0, ข้าม 6 (เท่า baseline เดิม) |
| `pnpm lint` | ⚠️ ไม่ได้รัน — `pnpm` ไม่มีใน environment นี้ และ baseline เดิมล้มอยู่แล้ว (331 errors / 152 warnings) · หมายเหตุ: คนละรอบ/คนละ environment กับ `AUDIT.md` ที่รัน `pnpm` ได้ |

---

## ผลการรัน bootstrap กับ Neon `neondb` (ฐาน Dev ตามการยืนยันล่าสุด) — 2026-10-23 · HISTORICAL (บันทึกผลรัน ณ วันนั้น ไม่ใช่สถานะปัจจุบัน)

- คำสั่ง: `node scripts/bootstrap-init-db.mjs` (เวอร์ชันที่ปรับให้เหมาะกับ DB ที่มีอยู่แล้ว)
- ผล: **25 ok, 1 skipped (backup.sql), 0 failed / 26 total**
- ข้าม: `scripts/backup.sql` (existing database detected)
- migration ที่ล้มก่อนหน้า (`add_company_settings_table.sql`) แก้แล้วและรันผ่านในรอบนี้

## ผล `npm run check:column-types` กับ Neon `neondb`

- `expenses.expense_date` = date ✅
- `invoices.created_at` = timestamp without time zone ✅ (แปลงแล้วจาก timestamptz โดย `migrations/manual/fix_column_types.sql`)
- `payment_vouchers.issue_date` = date ✅
- สรุป: 3/3 คอลัมน์ตรงทั้งหมด, 0 ต้องตรวจ, 0 ไม่พบ

## AUD-03 — สถานะหลังรันจริง

- `migrations/fix_column_types.sql` และ `migrations/fix_column_types_date_timestamp.sql` ยัง **ไม่ถูกเรียก** โดย bootstrap (ย้ายไป `migrations/manual/` เป็น manual only)
- ทั้งคู่ ถูกถอดออกจาก `FILES` ของ `scripts/bootstrap-init-db.mjs` (มี gate `scripts/apply-column-type-fix.mjs` ที่ต้องรันมือ)
- ชนิดคอลัมน์ทั้ง 3 ตัวตรงกับที่ `check-column-types.mjs` คาดไว้แล้ว

## สิ่งที่ต้องทำต่อ (อัปเดต)

1. ✅ รัน `node scripts/bootstrap-init-db.mjs` กับ Neon `neondb` — ผ่าน (25 ok / 0 failed)
2. ✅ รัน `npm run check:column-types` — 3/3 ตรง
3. ทดสอบ manual: settings, payroll (GET/POST), contacts, module overrides, expenses (list/create/edit/delete), payments, recurring billing, quotation recurring columns, register page
4. ตรวจสอบผลกระทบจากการแปลง `invoices.created_at` จาก `timestamptz` → `timestamp` (โค้ดที่คาดหวัง timezone อาจต้องปรับ)
5. ยังไม่ commit / ยังไม่ push — รอคำสั่ง (สถานะ ณ 2026-10-23; ไม่ใช่สถานะปัจจุบัน)

## ประวัติการแก้ไข

- รอบที่ 1 (2026-10-23): AUD-01, AUD-04 + AUD-02 5 จุดตามรายงาน + AUD-03
- รอบที่ 2 (2026-10-23): runtime DDL นอกขอบเขต AUD-02 อีก 6 จุด (expenses, register/users, recurring ×2, quotations migrate endpoint, payments/invoices) + เชื่อม tenant-scope migrations ที่ค้างอยู่เข้า bootstrap runner
