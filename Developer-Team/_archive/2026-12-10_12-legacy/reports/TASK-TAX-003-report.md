# TASK-TAX-003 Report — เก็บ hardcoded WHT 3% ที่เหลือ

- ผู้ทำ: Iceman
- วันที่: 2026-12-11
- Repo: `00-PRODUCTS/Micro-Business-Suite` (branch `main`)
- Task card: `Developer-Team/tasks/TASK-TAX-003-remaining-wht-hardcodes.md`
- สถานะ: โค้ดผ่าน (typecheck/lint/test/grep checks ผ่าน) — local commit แล้ว, ไม่ push

## Commit

- `52e2558` — `fix(tax): remove remaining WHT hardcodes and honor company profile`
- ไฟล์ (5): `app/expenses/[id]/wht53/page.tsx`, `app/api/recurring/generate/route.ts`, `app/expenses/page.tsx`, `app/api/ai/accounting/route.ts`, `tests/taxProfile.test.ts`

## Before / After (พร้อม path:line)

### P1-a — `app/expenses/[id]/wht53/page.tsx` (F2)

- Before (`app/expenses/[id]/wht53/page.tsx:101-102` เดิม):
  - `const whtRate = Number(expense.wht_rate || 3);`
  - `const whtAmount = Number(expense.wht_amount || (netAmount * whtRate / 100));`
  - ปัญหา: `|| 3` ทำให้ `wht_rate = 0` กลายเป็น 3% และไม่อ่าน `company_settings.withholding_tax_rate`
- After:
  - `app/expenses/[id]/wht53/page.tsx:9` import `calculateWithholdingAmount, resolveTaxProfile` จาก `@/lib/tax`
  - `app/expenses/[id]/wht53/page.tsx:32` ขยาย query company_settings เป็น `SELECT name, tax_id, address, vat_rate, withholding_tax_rate, is_vat_registered, currency ...`
  - `app/expenses/[id]/wht53/page.tsx:101-118`: ใช้ `resolveTaxProfile(company settings)` → `profileWhtRate` default, `const whtRate = Number(expense.wht_rate ?? profileWhtRate);` (`??` รักษา 0), และคำนวณ fallback ด้วย `calculateWithholdingAmount(netAmount, resolveTaxProfile({... withholding_tax_rate: whtRate ...}))` (ปัดสตางค์ตาม profile); `wht_amount` ที่เก็บไว้ใช้ `expense.wht_amount != null ? Number(expense.wht_amount) : ...` (ไม่กิน 0)

### P1-b — `app/api/recurring/generate/route.ts` (F3)

- Before (`app/api/recurring/generate/route.ts:134` เดิม): `const whtRate = Number(row.wht_rate || 3) / 100;` (0 → 3%, ไม่ใช้ profile)
- Before (`app/api/recurring/generate/route.ts:156` เดิม): `SET description = CONCAT(COALESCE(description, ''), ' | Auto: Recurring WHT 3%')` (label ตายตัว)
- After:
  - `app/api/recurring/generate/route.ts:5` import `resolveTaxProfile`
  - `app/api/recurring/generate/route.ts:94-95` สร้าง `companyTaxProfile = resolveTaxProfile(companyRes.success ? (companyRes.data ?? null) : null)` และ `profileWhtRatePercent = companyTaxProfile.withholding?.defaultRatePercent ?? 3`
  - `app/api/recurring/generate/route.ts:136-139`: `const whtRatePercent = Number(row.wht_rate ?? profileWhtRatePercent); const whtRate = whtRatePercent / 100;` (0 ถูกเก็บไว้)
  - `app/api/recurring/generate/route.ts:159-166`: label ใช้ค่า rate จริง `` ` | Auto: Recurring WHT ${whtRatePercent}%` `` (ไม่ฮาร์ดโค้ด 3%)

### P2 — `app/expenses/page.tsx` (F1/F1b)

- Before: `wht_rate: "3"` ค่าเริ่มต้น (`:111` เดิม) และ reset (`:196` เดิม); label `เป็นงานบริการ (ต้องหัก ณ ที่จ่าย 3%)` และ `WHT หัก (3%)` (`:566/:590` เดิม); คำนวณ fallback `parseFloat(form.wht_rate || '3')`
- After:
  - `app/expenses/page.tsx:112` ค่าเริ่มต้นฟอร์ม: `wht_rate: String(resolveTaxProfile(null).withholding?.defaultRatePercent ?? 3)` (มาจาก profile default)
  - `app/expenses/page.tsx:197` resetForm: `wht_rate: String(taxProfile.withholding?.defaultRatePercent ?? 3)` (มาจาก taxProfile ที่โหลดจาก company settings)
  - `app/expenses/page.tsx:562-563` label checkbox: `{`เป็นงานบริการ (ต้องหัก ณ ที่จ่าย ${form.wht_rate}%)`}` (ตามค่าที่เลือก/ค่า profile)
  - `app/expenses/page.tsx:591-596` label ผลคำนวณ: `{`WHT หัก (${form.wht_rate}%)`}` และ fallback คำนวณใช้ `String(taxProfile.withholding?.defaultRatePercent ?? 3)` (ไม่ hardcode '3')
- หมายเหตุ: ยังมี `<option value="3">3%</option>` เป็นตัวเลือก UI ใน dropdown (ไม่ใช่ default/hardcode ของอัตราบังคับ) — เหลือไว้ตามขอบเขต P2 (task ระบุ 111,196,590)

### P3 — `app/api/ai/accounting/route.ts` (F4)

- Before (`app/api/ai/accounting/route.ts:66-71` เดิม): prompt บังคับ `ให้ใช้ **3%** เสมอ (ตาม BUSINESS_RULES.md)` และมีตัวอย่าง WHT cushion `หักภาษี ณ ที่จ่ายไป 3%`
- After:
  - `app/api/ai/accounting/route.ts:5-6` import `getCompanySettings`, `resolveTaxProfile`
  - `app/api/ai/accounting/route.ts:28-30` โหลด company settings + `resolveTaxProfile` → `whtDefaultRate`
  - `app/api/ai/accounting/route.ts:75-76` prompt ใช้อัตราจริง: `ให้ใช้อัตราตามโปรไฟล์บริษัทปัจจุบัน = **${whtDefaultRate}%** (อ้างอิง company_settings.withholding_tax_rate; ถ้าไม่ตั้งใช้ TH default จาก TaxProfile)` และตัวอย่าง cushion ใช้ `${whtDefaultRate}%` (ตามโปรไฟล์บริษัท)

## Unit test (เพิ่มใน `tests/taxProfile.test.ts`)

- `tests/taxProfile.test.ts:297-319` — `wht_rate = 0 is preserved (not treated as missing) for WHT53/recurring`
  - ยืนยัน profile default (TH) = 3
  - explicit 0 (`number | null | undefined = 0`) ผ่าน `?? profileRate` → ได้ 0 (ไม่ใช่ 3) — จำลอง logic ที่ใช้ใน WHT53/recurring
  - `calculateWithholdingAmount(5000, zeroProfile)=0`, `calculateWithholdingAmount(1234.56, zeroProfile)=0`
  - missing/undefined ผ่าน `?? profileRate` → fallback 3% และคำนวณ 1000 → 30

## บริษัทที่ไม่ได้ตั้งอัตรา (null) ยังได้ 3%

- ยืนยัน: `resolveTaxProfile(null|{}|missing withholding_tax_rate)` ให้ `withholding.defaultRatePercent = 3` (TH_TAX_PROFILE default, `lib/tax.ts:86-106,147-169`) และ `calculateWithholdingAmount(1000, resolveTaxProfile()) = 30` (test เดิม + test ใหม่ผ่าน)
- WHT53/recurring/expenses/AI prompt ทุกจุด fallback ไปที่ profile default เดียวกันนี้เมื่อค่าไม่ถูกตั้ง

## Grep checks (ตามเกณฑ์)

- `grep -rn "wht_rate || 3\|withholding.*|| 3" app/` → **(none)**
- `grep -n "3%" app/expenses/page.tsx app/api/recurring/generate/route.ts app/api/ai/accounting/route.ts` → เหลือ `app/expenses/page.tsx:576: <option value="3">3%</option>` (ตัวเลือก UI dropdown เท่านั้น ไม่ใช่ default/hardcode ทาง logic)

## ผลตรวจ (รันจริง)

- `pnpm typecheck` → EXIT 0
- `pnpm lint` → EXIT 0 (0 errors, 333 warnings เดิมทั้ง repo)
- `pnpm test` → EXIT 0
  - mjs: 73 pass / 0 fail / 20 skipped
  - ts: 51 pass / 0 fail (รวม test ใหม่ `wht_rate = 0 is preserved ...`)

## ข้อจำกัด/ไม่แตะ

- ไม่แก้ schema/migration/DB, ไม่เปลี่ยนรูปแบบเอกสาร/ยอด VAT
- ไม่แตะ `invoices/new`, `payments/new`, `vouchers/new` (ตัวเลือกผู้ใช้ ไม่ใช่ hardcode)
- ไม่ push / ไม่แตะ `.env*` / secret

## Rollback

`git revert 52e2558` (ไม่มี DB rollback เพราะไม่แตะ schema/ข้อมูล)
