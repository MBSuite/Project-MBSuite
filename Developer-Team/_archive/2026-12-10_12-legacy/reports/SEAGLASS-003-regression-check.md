# SEAGLASS-003 regression check

Commits reviewed: `139ac35`, `efbbe4c`  
Repo: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite`  
Read-only code review; this report is the only repository write.

## No finding — WHT50 with missing `company_settings` row or null fields

- `app/invoices/wht50/[id]/page.tsx:30-34`
  ```ts
  const companyRes = await query(
    `SELECT name, tax_id, address, vat_rate, withholding_tax_rate, is_vat_registered, currency FROM company_settings WHERE company_id = $1 LIMIT 1`,
    [companyId]
  ).catch(() => ({ rows: [] as any[] }));
  const company = companyRes.rows[0] || {};
  ```
- `app/invoices/wht50/[id]/page.tsx:50-56`  
  `withholding_tax_rate: company.withholding_tax_rate,`  
  `const whtAmount = calculateWithholdingAmount(netAmount, taxProfile);`
- `lib/tax.ts:114-118`  
  `if (value === null || value === undefined || value === '') return null;`  
  `return Number.isFinite(n) ? n : null;`
- `lib/tax.ts:146-168`  
  `const withholdingRateOverride = toFiniteNumber(settings?.withholding_tax_rate);`  
  `defaultRatePercent: withholdingRateOverride ?? base.withholding.defaultRatePercent,`
- `lib/tax.ts:86-97`, `defaultRatePercent: 3,`; `app/invoices/wht50/[id]/page.tsx:87-89`, `company.name || "YOUR COMPANY CO., LTD."`, `company.tax_id || "-"`, `company.address || "-"`.

Missing row becomes `{}`; `.catch` covers `company_settings` query failure; read nulls are safe. Null `withholding_tax_rate` uses base rate **3%**, explicit `0` uses **0%**; null `vat_rate`, `is_vat_registered`, `currency`, `name`, `tax_id`, `address` do not crash. Null `is_vat_registered` is not `=== false`; WHT does not depend on VAT registration. Actual `renderToStaticMarkup` checks passed for missing row, all queried fields null, explicit zero rate; invoice existence is separate (`app/invoices/wht50/[id]/page.tsx:18-28`, `45-46`).

## Findings — other pages/routes with hardcoded 3%

### F1. Expenses form still defaults to 3%, not company WHT profile
- `app/expenses/page.tsx:111`, `app/expenses/page.tsx:196`, `wht_rate: "3",`; `app/expenses/page.tsx:576`, `<option value="3">3%</option>`.
- `app/expenses/page.tsx:220-221`, `const whtRate = parseFloat(form.wht_rate) || 0;` / `const whtAmount = form.is_service ? (netAmount * whtRate / 100) : 0;`
- `app/expenses/page.tsx:593`, `parseFloat(form.wht_rate || '3') / 100`; `app/expenses/page.tsx:149-164`, `setTaxProfile(resolveTaxProfile((res.data ?? null) as CompanyTaxSettingsInput | null))`, but no `form.wht_rate` hydration from `taxProfile`.
Conditional default, not unconditional; user can edit `wht_rate`. Hardcoded `WHT หัก (3%)` label at `app/expenses/page.tsx:590`.

### F2. WHT53 uses expense 3% fallback; company WHT profile is not read
- `app/expenses/[id]/wht53/page.tsx:100-102`, `const whtRate = Number(expense.wht_rate || 3);` / `const whtAmount = Number(expense.wht_amount || (netAmount * whtRate / 100));`
- `app/expenses/[id]/wht53/page.tsx:29-33`, `SELECT name, tax_id, address FROM company_settings WHERE company_id = $1 LIMIT 1`; no `withholding_tax_rate`.
Rate comes from `expense.wht_rate`; `expense.wht_amount`, when truthy, takes precedence. `||`, not `??`, treats raw numeric `0`, `''`, null, undefined as missing.

### F3. Recurring generate hardcodes 3% fallback and 3% messaging
- `app/api/recurring/generate/route.ts:133-135`, `const whtRate = Number(row.wht_rate || 3) / 100;` / `const wht = roundThaiTaxAmount(gross * whtRate);`
- `migrations/add_recurring_billing_schema.sql:8`, `wht_rate DECIMAL(5, 2) DEFAULT 3.00,`.
- `app/api/recurring/generate/route.ts:145`, `wht_amount: wht,`; but `app/actions/invoices.ts:132-146`, `172-183` contain no `wht_amount`; `createSalesJournalEntry` receives no WHT. `amountDue` is used in reminder output at `app/api/recurring/generate/route.ts:172`; `wht_amount` in `created` at `:194`; WHT is not persisted/journaled by `createInvoiceRecord`.
- `app/api/recurring/generate/route.ts:153-160`, `SET description = CONCAT(COALESCE(description, ''), ' | Auto: Recurring WHT 3%')`; `app/journals/JournalEntryRow.tsx:27`, `181`. Label/fallback is hardcoded **3%**, not actual `whtRate`.
- `app/api/recurring/generate/route.ts:90-104`, `app/actions/invoices.ts:17-23`: `company_settings.withholding_tax_rate` is not used for recurring WHT. `app/recurring/page.tsx:98-99`, `plus WHT receivable 3% through the invoice journal pipeline.`

### F4. AI accounting route injects hardcoded 3% instructions
- `app/api/ai/accounting/route.ts:66-71`, WHT Cushion says **3%**; `2. ภาษีหัก ณ ที่จ่าย (WHT) สำหรับ License/บริการ ให้ใช้ **3%** เสมอ`.
- No `company_settings` query or `withholding_tax_rate` profile injection in this route; output is AI-generated from this instruction, not server-computed here.

### F5. Settings prefill uses profile default 3%
- `app/settings/page.tsx:15-28`, `res.rows[0] ?? null`; `app/settings/page.tsx:50`, `<SettingsClient initialData={company} />`.
- `components/SettingsClient.tsx:49`, `withholding_tax_rate: initialData?.withholding_tax_rate ?? TH_TAX_PROFILE.withholding?.defaultRatePercent ?? '',`.
- `lib/tax.ts:96`, `defaultRatePercent: 3,`. Missing row or null `withholding_tax_rate` prefills **3**; saving can persist it. Source `TH_TAX_PROFILE`, not `company_settings` override.

Other hardcoded `3%` matches are optional choices/labels, not unconditional dependencies: `app/vouchers/new/NewVoucherClient.tsx:33-36` `{ value: 3, label: 'หัก 3%', description: 'ค่าบริการ/ค่าจ้างเหมา' }`; `app/payments/new/page.tsx:181` `<option value="3">หัก 3% (บริการ)</option>`. No `0.03`, `3 / 100`, `3 * 100`, or WHT `* 3` numeric calculation remains in `app/invoices/wht50`; `INV26-002` special case removed by `139ac35`. No finding for any additional hardcoded-3% calculation in `app/invoices/wht50`.

## Validator finding — `efbbe4c` position rule is bypassable

- `tests/migration-safety.test.mjs:12`, `ALTER_RE` scans raw `src`; `tests/migration-safety.test.mjs:29-36`, `re.exec(src)`.
- `tests/migration-safety.test.mjs:60-74`, `findBackupCreateMatches` regex-scans raw SQL; no comment/string stripping. Pattern A `CREATE TABLE [IF NOT EXISTS] <bak> AS TABLE <table>`; Pattern B `format('CREATE TABLE ... %I AS TABLE %I', '<bak>', '<table>')`.
- `tests/migration-safety.test.mjs:132-146`, `backups`; `backupOk = backups.length > 0`; `backupBeforeAlter = backups.some((b) => b.index < a.index);`; `if (backupOk && !backupBeforeAlter) ...`; `rollbackOk` checks `backups[0].name`, not necessarily a pre-ALTER backup.
- Existing negative/positive tests `tests/migration-safety.test.mjs:244-292` cover only real backup after/before ALTER.

Verified custom `validateMigrationSafety` fixtures return `violations=[]` for: line-comment `-- CREATE TABLE expenses_bak AS TABLE expenses` before ALTER; block-comment `/* CREATE TABLE ... AS TABLE expenses */`; `ALTER TABLE public.expenses ALTER COLUMN expense_date TYPE ...`; `ALTER TABLE expenses ALTER COLUMN expense_date SET DATA TYPE ...`. Comment backup needs matching rollback references, but no real `CREATE TABLE` runs. Schema-qualified and `SET DATA TYPE` ALTERs are not scanned at all. Source order alone does not prove runtime backup; `backupBeforeAlter` checks `m.index`, not executed DDL.

## Verification

- `node --test tests/migration-safety.test.mjs`: **8/8 pass** (does not include adversarial cases above).
- `tests/taxProfile.test.ts` + `tests/taxPhase1b.test.ts`: **21/21 pass**; `migration-safety` separately **8/8**.
- Temporary render test, no repo changes: WHT50 missing/null/zero scenarios passed; temporary validator tests confirmed bypasses; no typecheck/build (read-only review).
