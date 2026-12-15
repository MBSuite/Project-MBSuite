# PLAN-TAX-001-1b-review

## Status

**อนุมัติให้ทำ 1b — รอ Iceman ลงมือหลัง DB-001**

- Task: `TASK-TAX-001` เฟส 1b
- Repo scope: `00-PRODUCTS/Micro-Business-Suite`
- Baseline ที่ตรวจ: `0f38fe9`; phase 1a = `dbf20fd`; repo clean ก่อนเขียนรายงาน
- รายงานนี้คือ corrected plan; **ไม่ได้แก้ code/config/test ใน `00-PRODUCTS/`**
- ตามเงื่อนไข owner: no DB/schema/env changes, no push/deploy, no hardcoded VAT rate left in logic, no output change **นอกเหนือจากที่ระบุใน Owner Decisions**
- Gate ขั้น 7 recheck แผนแล้ว; verdict สำหรับ Iceman คือ `อนุมัติให้ทำ 1b`

## Owner Decisions (บังคับ)

1. **Printed/satang rounding**
   - rendered money ที่แก้ใน phase1b ใช้ `minimumFractionDigits: 2` + `maximumFractionDigits: 2`
   - numeric VAT/total outputs ปัดเป็น **2 ตำแหน่ง / สตางค์**
   - ตัวอย่าง `subtotal=1234.56`, TH VAT 7%:
     - VAT = `86.42`
     - grand total = `1,320.98`
   - intentional output delta ที่ยอมรับแล้ว: rendered `86.419 → 86.42`, `1,320.979 → 1,320.98`; numeric raw `86.4192 → 86.42`, `1320.9792 → 1320.98`
   - นอกจาก delta นี้ และ helper fixes ในข้อ 3 ห้ามมี output เปลี่ยน

2. **Scope เฟส 1b**
   - แก้เฉพาะ original **9 files** และ occurrences ใน TASK-TAX-001 §1
   - inventory เดิมระบุ **12 จุดใน 9 ไฟล์**; expand references หลายบรรทัด เช่น `136,391`, `99,307`, `371,480,502`; อย่าตกหล่นเพราะเลขรวมใน prose
   - additions ที่จำเป็นภายใน 9 files เพื่อผูก phase1b + test + helper fixes อนุญาต; **ไม่แตะ production file อื่น**
   - จุด extra ที่ scan เจอนอก original scope = **Out-of-Scope**, ไปทำต่อหลัง **17/12/2026**
   - test file registration + test additions อนุญาตแยกจาก production scope

3. **Helper & bug fixes included in 1b**
   - `extractVatInclusive()` ตรวจ `isTaxRegistered === false`
     - `vatAmount = 0`
     - `netAmount = roundTaxAmount(gross, profile)`
     - `vatAmount = 0` + `netAmount = gross rounded`, **ไม่ดึง VAT ออก**
     - `profile.isTaxRegistered` missing หมายถึง registered (`true`); ตรวจ `=== false`, ไม่ใช่ `!profile.isTaxRegistered`
     - preserve invalid `gross` return `{ netAmount: 0, vatAmount: 0 }`; preserve invalid-rate fallback unless test proves conflict
   - `resolveTaxProfile()` map `withholding_tax_rate`
     - numeric/string finite value accepted
     - `withholding_tax_rate=0` ใช้ `??`, **ห้าม `||`**
     - `withholding_tax_rate` missing/null/non-finite → base value
     - `withholding.defaultRatePercent` = override ?? base `3`
     - **ไม่ overwrite** `withholding.rules` (Rent 5 / Service-Professional 3 / Advertisement 2 / Transport 1), `thresholdAmount`, `thresholdExemptIfContinuous`, `formByPayeeType`
     - `WithholdingTaxEngine` reads `withholding.rules`, `thresholdAmount`, `thresholdExemptIfContinuous`, `formByPayeeType`; `defaultRatePercent` mapping does not silently replace rule-specific rates
     - If owner meant `withholding_tax_rate` to replace 5/3/2/1 table, stop; separate contract required
   - `SettingsClient`: `||` → `??`
     - `initialData?.vat_rate ?? TH_TAX_PROFILE.vat.ratePercent`; explicit `vat_rate=0` **ไม่เด้งกลับเป็น 7**
     - `withholding_tax_rate ?? TH_TAX_PROFILE.withholding?.defaultRatePercent ...`; verify `TH_TAX_PROFILE.withholding` non-null before access
     - `currency ?? TH_TAX_PROFILE.currency.code`
     - test `initialData` null + `vat_rate=0`, `vat_rate=10`, `withholding_tax_rate=0`, `currency`, `is_vat_registered=false`
   - Use actual `lib/tax.ts` names only:
     - `ResolvedTaxProfile`, `TaxProfile`, `CompanyTaxSettingsInput`
     - `TH_TAX_PROFILE`, `resolveTaxProfile`, `roundTaxAmount`, `roundThaiTaxAmount`
     - `calculateVatExclusive`, `extractVatInclusive`, `validateVatAmount`
     - `vat.ratePercent`, `vat.inclusiveFormula`, `withholding`, `countryCode`, `currency`, `rounding`, `overseasReverseCharge`
     - **Not** `vatRate`, `whtBrackets`, top-level `inclusiveFormula`, invented fields
   - `rendered` output formatting + `calculateVatExclusive` satang must agree

4. **Test & Rollback**
   - Full test plan + complete old-vs-new evidence required before merge
   - rollback = `git revert <phase1b-commit>`
   - No DB rollback; no push; no reset/rebase force

## Original scope inventory — 9 files

| # | File | Required original references / change |
|---:|---|---|
| 1 | `lib/taxAutomator.ts` | line 62 `invoice.netAmount * 0.07`; plus phase1b `InputTaxValidator`, `WithholdingTaxEngine`, `OverseasServiceTrigger` |
| 2 | `lib/aiAudit.ts` | line 117 `vatRate=0.07`; replace query + in-memory VAT with profile; no hardcoded `7%` for TH-only output |
| 3 | `lib/journaling.ts` | line 386 `vat_rate:7`; `createSalesJournalEntry vatRate`; verified app-system-audit expense gap |
| 4 | `app/quotations/new/page.tsx` | `136 subtotal * 0.07`; `391 printed VAT`; replace `1.07`, `VAT 7%`, `maximumFractionDigits`, profile source, `calculateVatExclusive` |
| 5 | `app/quotations/edit/[id]/EditQuotationClient.tsx` | `99 subtotal * 0.07`; `307 printed VAT`; replace `1.07`, `VAT 7%`, `maximumFractionDigits`, profile source, `calculateVatExclusive` |
| 6 | `app/expenses/page.tsx` | `371`, `480`, `502` `* 7 / 107`; replace with `extractVatInclusive`; preserve `.toFixed(2)`, FX + fallbacks |
| 7 | `app/system-audit/route.ts` | `94`, `198` `vat_rate:7`; record `vat_rate` from profile; invoice + expense actual `journal_entries.vat_rate` |
| 8 | `lib/tax.ts` | `roundThaiTaxAmount` already phase1a; keep wrapper; `roundTaxAmount`, `TH_TAX_PROFILE`, `resolveTaxProfile`, VAT helpers; helper fixes in Owner Decisions |
| 9 | `components/SettingsClient.tsx` | replace hardcoded `7`, `3`, `THB`; `TH_TAX_PROFILE`; `||`→`??`; no hardcoded `3/7/THB` left |

## Required implementation checklist

### `lib/taxAutomator.ts`

- [ ] `InputTaxValidator.validate(invoice, profile?)`
  - optional `profile?: ResolvedTaxProfile`; don't break existing callers
  - if profile omitted, read existing `getCompanySettings()` result and call `resolveTaxProfile(company.data ?? null)`
  - actual `getCompanySettings` runtime already queries `vat_rate`, `withholding_tax_rate`, `is_vat_registered`, `currency`; extend TS `CompanySettings` type, don't hardcode
  - replace `expectedVat = Math.round(invoice.netAmount * 0.07 * 100) / 100`
  - calculate `expectedVat = calculateVatExclusive(invoice.netAmount, profile)`
  - validate `invoice.vatAmount` with `validateVatAmount(invoice.netAmount, invoice.vatAmount, profile)`
    - use returned `expectedVat`, `isValid`, `diff`
    - preserve tolerance `profile.rounding.toleranceMinorUnits`, default TH `0.01`
    - preserve error text shape + `isValid`, `isForbiddenTax`, `capitalizedExpense`, `errors`
    - `actualVat = roundTaxAmount(invoice.vatAmount, profile)`
    - `capitalizedExpense`, forbidden tax, tax ID/address, `invoice.category`, `hasRequiredFields`, `netAmount`, `vatAmount`, `isForeigner` unchanged
    - preserve existing tests incl. `net=1000,vat=70`, `vat=140`, forbidden `ค่ารับรอง`, `รถยนต์นั่งส่วนบุคคลไม่เกิน 10 ที่นั่ง`
- [ ] `WithholdingTaxEngine.calculate(serviceType, amount, isJuristicPerson, hasContinuousContract=false, profile?)`
  - append optional `profile: ResolvedTaxProfile` at end; default `resolveTaxProfile()`
  - source `withholding = profile.withholding`
  - `thresholdAmount`, `thresholdExemptIfContinuous`, `rules`, `formByPayeeType`, `defaultRatePercent`
  - currently `amount < 1000 && !hasContinuousContract`; replace hardcoded `1000` with `thresholdAmount` (non-null profile value; TH=`1000`)
  - `amount < thresholdAmount && !(hasContinuousContract && thresholdExemptIfContinuous)` → no WHT
  - verify no output change requires `thresholdAmount=1000`, `thresholdExemptIfContinuous=true`, `hasContinuousContract` passthrough
  - `thresholdAmount=null` requires explicit contract; don't invent fallback `1000` or `0`
    - preserve current unknown-service no-WHT
    - match `serviceType` to `rules[].serviceType`; rate `rules[].ratePercent`
    - `form = isJuristicPerson ? formByPayeeType.juristic : formByPayeeType.natural`
    - `whtAmount = roundTaxAmount(amount * ratePercent / 100, profile)`
    - return `{ requiresWht, rate, whtAmount, form }`; `rate` = percent points e.g. `3`, not `0.03`
    - preserve TH tests `Rent=5`, `Service/Professional=3`, `Advertisement=2`, `Transport=1`, `999.99 no`, `1000 yes`
    - `withholding=null` → explicitly preserve current no-WHT fallback, not accidental throw
- [ ] `OverseasServiceTrigger.check(vendorCountry, category, profile?)`
  - optional `profile`; source `overseas = profile.overseasReverseCharge`
  - `serviceCategories = overseas?.serviceCategories ?? []`; `TH_TAX_PROFILE.overseasReverseCharge` supplies current list; no retained hardcoded list unless verified profile absent fallback
  - home country `overseas?.domesticCountryCode ?? profile?.countryCode ?? TH_TAX_PROFILE.countryCode`
  - resolve current `vendorCountry='Thailand'` vs `domesticCountryCode='TH'` contradiction:
    - normalize `TH` + `Thailand` to `TH`, case-insensitive, trim; don't invent broader aliases
    - `vendorCountry='Thailand'`, `vendorCountry='TH'`, `vendorCountry='USA'`, `vendorCountry='US'`, category case tests
  - `requiresPP36` only when vendor not home + `serviceCategories.includes(category)`; `overseas?.enabled` applies only if contract says so; no invented field removal
  - `message` uses `overseas?.formCode`, `overseas?.ratePercent`, no hardcoded `VAT 7%`
  - preserve current `requiresPP36`, `message`, TH no-WHT outputs; no production caller currently, test unit

### `lib/aiAudit.ts::checkVatMismatch`

- [ ] profile per `invoice.company_id`, not one global `vat_rate`
- [ ] query `company_settings` for current per-company settings:
  - known `vat_rate`, `is_vat_registered`, `currency`, `withholding_tax_rate`
  - `tax_country_code` only after read-only schema check confirms column; otherwise omit (`resolveTaxProfile` uses TH)
  - don't require schema changes
- [ ] source `profile = resolveTaxProfile(companySettingsForRow ?? null)`
- [ ] `vatRateFraction = profile.vat.ratePercent / 100` replaces `0.07`
- [ ] `expected = calculateVatExclusive(Number(r.net_amount), profile)` replaces `roundThaiTaxAmount(Number(r.net_amount) * vatRate)`
- [ ] mismatch check uses `profile.rounding.toleranceMinorUnits` + `profile.rounding.decimalPlaces`, not hardcoded `0.01` unless verify equivalence
  - currently SQL prefilter uses `$1` + `ROUND(...,2)` + `0.01`
  - per-company rates can't share one `$1`
  - **Recommended minimal query change:** return `vat_amount > 0`, then filter mismatch per row after profile resolution; don't add repo-wide scaling
  - preserve `vat_amount::numeric`, `net_amount::numeric`, `ROUND` vs `roundTaxAmount` compatibility for TH tests
  - preserve `id`, `invoice_number`, `net_amount`, `vat_amount`, `invoice_number`, `reference_id`, `reference_label`, `dedup_key`, `severity`, `category`
- [ ] rendered `title` + `detail`: no hardcoded `VAT ไม่ตรงกับ 7%`; TH snapshot unchanged when `profile.vat.ratePercent=7`; dynamic `${profile.vat.ratePercent}%`
- [ ] `isTaxRegistered=false`, `vat_rate=0`, `vat_rate=10`, `vat_rate` numeric/string, `is_vat_registered`, `vat_amount=0`, `vat_amount>0`, `cancelled`, per-company `7` + `10`, TH snapshot tests
- [ ] export/test `checkVatMismatch` with mocked `query`, no DB

### `lib/journaling.ts`

- [ ] `createSalesJournalEntry`
  - append **at end** `vatRate: number = TH_TAX_PROFILE.vat.ratePercent`, after `companyId`; don't insert before `isService`, `companyId`, `db`
  - existing callers remain unchanged on TH
  - caller profile source `resolveTaxProfile(companySettings).vat.ratePercent`
  - replace VAT `vat_rate: 7` with `vat_rate: vatRate`
  - `vat_amount`, `amount`, `netAmount`, `vatAmount`, `totalAmount`, accounts, `isService`, `companyId`, `document_number`, references unchanged
  - replace hardcoded `notes: 'VAT 7% - ...'` with `VAT ${vatRate}%`; TH note unchanged at `7`
  - `createJournalEntry` uses `entry.vat_rate || 0`; test explicit `vatRate=0`; preserve existing `vatRate` semantic percent points
  - if `vatAmount=0`, no VAT `createJournalEntry` row; test
- [ ] `createExpenseJournalEntry`
  - **required by app-system-audit + condition 4**, inside allowed file
  - append optional `vatRate: number = TH_TAX_PROFILE.vat.ratePercent` at end, after `companyId`; don't break existing callers
  - on VAT `createJournalEntry`, set `vat_rate: vatRate`, `vat_amount: vatAmount`
  - preserve `amount - vatAmount`, `amount`, `vatAmount`, `category`, `withholdingAmount`, `withholding`, `companyId`, references
  - currently `createJournalEntry` receives no `vat_rate`, so `entry.vat_rate || 0` inserts `0`; verify fix with mocked query
  - if phase scope cannot include this, stop/report; can't merely replace `app-system-audit expected_entries`

### `app/quotations/new/page.tsx`

- [ ] `taxProfile: ResolvedTaxProfile`
  - server wrapper + client child **or** existing server action `getCompanySettings` + `resolveTaxProfile`
  - source `companyId`; query current per-company `company_settings`
  - `vat_rate`, `is_vat_registered`, `currency`, `withholding_tax_rate`, optional `tax_country_code` only if schema check confirms
  - explicit `resolveTaxProfile(companySettings ?? null)`, not `resolveTaxProfile()` global default if per-company is required
  - fetch failure policy explicit; don't silently reset existing company to TH while claiming no output change
- [ ] `subtotal = calculateTotal()`; `profile = taxProfile`
- [ ] `vatAmount = includeVat ? calculateVatExclusive(subtotal, profile) : 0`
- [ ] `netAmount = subtotal + vatAmount`; verify original `subtotal + vatAmount` rendered/saved old-vs-new **at satang**; don't add `roundTaxAmount` on totals unless separately proven no conflict
- [ ] `total_amount`, `vat_amount`, `net_amount`, `items`, `contact`, `docNo`, `notes`, `isRecurring`, `recurringInterval`, `isSaving`, `createQuotation` unchanged
- [ ] replace printed VAT `calculateTotal() * 0.07`
  - `renderedVat = includeVat ? calculateVatExclusive(subtotal, profile) : 0`
  - print `renderedVat` `toLocaleString(..., min2 + max2)`
- [ ] replace grand total `calculateTotal() * (includeVat ? 1.07 : 1)`
  - `renderedTotal = subtotal + renderedVat`, print max2 + min2
  - rendered VAT + grand + subtotal `maximumFractionDigits=2`, `minimumFractionDigits=2`
- [ ] replace printed label `ภาษีมูลค่าเพิ่ม 7%` with `ภาษีมูลค่าเพิ่ม ${profile.vat.ratePercent}%`; TH output `7%`
- [ ] printed preview reads saved `vat_amount` + `net_amount`; test `subtotal`, `vat`, `total`, `net_amount`, rendered output, saved output; **don't edit `app/quotations/[id]/preview` in phase1b** unless test finds in-scope conflict; its `VAT (7%)` label extra is out-of-scope
- [ ] `rendered` actual test `1234.56 → VAT 86.42 / total 1,320.98`; `maximumFractionDigits=2`

### `app/quotations/edit/[id]/EditQuotationClient.tsx`

- [ ] `taxProfile` prop `ResolvedTaxProfile`
- [ ] `app/quotations/edit/[id]/page.tsx` server:
  - session `companyId`
  - query current `company_settings` fields `vat_rate`, `is_vat_registered`, `currency`, `withholding_tax_rate`, optional `tax_country_code` only if verified
  - `resolveTaxProfile(companySettings ?? null)`, `taxProfile`
  - query/scope `company_settings.company_id = $companyId`
- [ ] `subtotal`, `vatAmount`, `netAmount`, `includeVat`, `quotation`, `items`, `contact_id`, `status`, `notes`, `isRecurring`, `recurringInterval`, `updateQuotation`, `getProducts`, `quotation.id` unchanged
- [ ] `vatAmount = includeVat ? calculateVatExclusive(subtotal, profile) : 0`
- [ ] `netAmount = subtotal + vatAmount`; verify rendered/saved output at satang; don't invent extra total rounding
- [ ] replace printed VAT `calculateTotal() * 0.07` with `renderedVat = includeVat ? calculateVatExclusive(...) : 0`
- [ ] replace grand total `calculateTotal() * 1.07` with `renderedTotal = subtotal + renderedVat`
- [ ] `rendered` max2 + min2; replace `VAT 7%` with `VAT ${profile.vat.ratePercent}%`; keep `Subtotal`
- [ ] **printed-vs-saved `includeVat=false`**:
  - original printed VAT + grand don't check `includeVat`, saved output does
  - `setIncludeVat` isn't called; only `includeVat=true` currently reachable in UI
  - corrected rendering uses `includeVat` + `renderedVat` for printed outputs
  - phase1b test `includeVat=true` currently printed baseline + `includeVat=false` synthetic saved/printed; no output change claim except accepted rounding
  - don't silently fix unrelated `includeVat` UI beyond replacing hardcodes if test proves conflict; report
- [ ] `rendered` actual test `1234.56 → VAT 86.42 / total 1,320.98`

### `app/expenses/page.tsx`

- [ ] `taxProfile: ResolvedTaxProfile`
  - source per-company `company_settings`, `resolveTaxProfile`, `rendered` not global hardcoded
  - verify `companyId`; query known `vat_rate`, `is_vat_registered`, `currency`, `withholding_tax_rate`, optional `tax_country_code`
  - preserve `form`, `original_currency`, `original_amount`, `exchange_rate`, `amount`, `vat_amount`, `net_amount`, `wht_*`
- [ ] replace `amount * 7 / 107`
  - `gross = amount`
  - `vatAmount = extractVatInclusive(gross, profile).vatAmount`
  - `.toFixed(2)`, `vat_amount`, `form`, `amount`, `form.vat_amount`, `form.amount` unchanged
  - `extractVatInclusive(gross, profile).netAmount` test `gross - vat + vat = gross`, `netAmount`, `vatAmount`
- [ ] replace `(origAmt * rate) * 7 / 107` occurrences **both**
  - `origAmt`, `rate`, `form.exchange_rate`, `form.original_amount`, `form.original_currency`
  - `gross = origAmt * rate` (THB after FX)
  - `vat = extractVatInclusive(gross, profile).vatAmount.toFixed(2)`
  - preserve `form.vat_amount` fallback when `rate <= 0` / `origAmt <= 0`
  - preserve `form.amount` `thbAmount`, `origAmt * rate`, `.toFixed(2)`, `rate > 0`, `origAmt > 0`, `form.vat_amount`, `form.original_amount`, `form.original_currency`, `SUPPORTED_CURRENCIES`
  - second `original_amount` handler + `exchange_rate` handler both tested; don't replace only one
  - `extractVatInclusive`, not `calculateVatExclusive`
- [ ] `isTaxRegistered=false` now returns `vatAmount=0`, `netAmount=gross`; test actual app output against accepted helper fix
- [ ] `rendered` printed + numeric outputs test; `.toFixed(2)`, `minimumFractionDigits`, `maximumFractionDigits`, `toLocaleString`, `formatDate` no change
- [ ] profile `currency` vs `original_currency`: no FX conversion changes; VAT profile applies after `origAmt * rate`; no original-currency VAT mixing

### `app/system-audit/route.ts`

- [ ] query `company_settings` for `companyId`; `resolveTaxProfile(companySettings ?? null)`
- [ ] `vatRate = profile.vat.ratePercent`; `vatRateFraction = vatRate / 100` if needed
- [ ] `testInvoiceJournal`
  - replace `expected_entries.vat_rate=7` with `vat_rate=vatRate`
  - `createSalesJournalEntry(..., vatRate)` appended at end, after `companyId`, don't shift `isService`
  - actual `journal_entries.vat_rate`, `vat_amount`, `amount`, `vat_amount`, `net_amount`, `total_amount`, `company_id`, `reference_type`, `reference_id`, `reference_no`, `document_number`, `description`, accounts tested
  - `rendered` response `vat_amount` + `vat_rate`, not only `vat_amount`
  - preserve `testInvoice`, `testExpense`, `testInvoice.invoiceId`, `testInvoice.invoiceNumber`, `testInvoice.customerId`, `testInvoice.netAmount`, `testInvoice.vatAmount`, `testInvoice.totalAmount`, `testInvoice.invoiceDate`, cleanup
  - no test data rewrite; separately verify test invoice amounts match profile before claiming output unchanged
- [ ] `testExpenseJournal`
  - replace `expected_entries.vat_rate=7` with `vat_rate=vatRate`
  - `createExpenseJournalEntry(..., vatRate)` appended at end, after `companyId`; don't shift `withholdingAmount`, `db`
  - actual `journal_entries.vat_rate`, `vat_amount`, `amount`, `vat_amount`, `company_id`, `reference_type`, `reference_id`, `description`, accounts tested
  - `rendered` response `vat_amount` + `vat_rate`
  - `testExpense`, `testExpense.amount`, `testExpense.vatAmount`, `testExpense.category`, `testExpense.expenseDate`, `testExpense.vendorId`, `testExpense.expenseId`, `withholdingAmount`, cleanup preserved
  - currently actual expense `vat_rate` inserted as `0`; test must fail until `createExpenseJournalEntry` writes it
  - verify `createExpenseJournalEntry` semantic `amount - vatAmount` vs inclusive total before claiming no money change
- [ ] no DB writes in this planning step; implementation test must clean test data + mocked query test; don't run app-system-audit against real DB without explicit owner approval

### `components/SettingsClient.tsx`

- [ ] `import { TH_TAX_PROFILE } from '@/lib/tax'`
- [ ] `vat_rate: initialData?.vat_rate ?? TH_TAX_PROFILE.vat.ratePercent` replaces hardcoded `7`
- [ ] `withholding_tax_rate: initialData?.withholding_tax_rate ?? <TH_TAX_PROFILE.withholding.defaultRatePercent verified non-null>` replaces hardcoded `3`
- [ ] `currency: initialData?.currency ?? TH_TAX_PROFILE.currency.code` replaces `"THB"`
- [ ] `is_vat_registered: initialData?.is_vat_registered ?? true`; not source from `TH_TAX_PROFILE`, which has no `isTaxRegistered`
- [ ] `||`→`??`; explicit `vat_rate=0`, `withholding_tax_rate=0`, `currency`, `is_vat_registered=false`, `initialData=null`, `initialData={}` tested
- [ ] `vat_rate`, `withholding_tax_rate`, `is_vat_registered`, `currency`, invoice/quotation prefixes, `handleSave`, `updateCompanySettings`, `router.refresh` unchanged
- [ ] `rendered` printed + numeric + saved outputs test; no new schema
- [ ] printed `rendered` default output for missing `initialData` uses `TH_TAX_PROFILE`
- [ ] do not retain hardcoded `7`, `3`, `THB`; `rendered` scan `value`, `checked`, `label`, `formData`
- [ ] malformed `<option value="THB text-gray-700 font-bold">`, `<option value="USD text-gray-700 font-bold">` discovered in original source = out-of-scope; don't claim currency selection fixed in 1b

## `company_settings` + `resolveTaxProfile` contract

| Field | Required use |
|---|---|
| `vat_rate` | `profile.vat.ratePercent`; number/string finite; `0`, `7`, `10`, missing/null, invalid tests; no `0.07`, `* 0.07`, `* 7`, `vat_rate=7`; TH no-change baseline requires `7` |
| `is_vat_registered` | `profile.isTaxRegistered`; `false` → `calculateVatExclusive=0`, `extractVatInclusive.vatAmount=0`, `validateVatAmount.expectedVat=0`; `rendered` output changes only as accepted helper fix; no confusion with `includeVat`, `isVatRegistered`, `formData.is_vat_registered` |
| `withholding_tax_rate` | `profile.withholding.defaultRatePercent`; no confusion with `vat_rate`; preserve `withholding.rules`, `thresholdAmount`, `thresholdExemptIfContinuous`, `formByPayeeType`; no invented scaling |
| `currency` | `profile.currency.code`; profile read, don't infer from `original_currency`, `countryCode`, hardcoded `฿`, `THB`; no printed FX change in 1b |
| `tax_country_code` | `profile.countryCode`, only if actual schema/source confirms; missing/empty `''`/`null` → `TH`; `TH` only registered profile; unknown country **throws**; don't silently fallback; no schema |
| `tax_id`, `address`, `name`, `invoice_prefix`, `quotation_prefix`, `receipt_prefix`, `journal_prefix` | preserve; not VAT profile fields |
| `original_currency`, `original_amount`, `exchange_rate`, `expense.amount`, `expense.vat_amount`, `expense.net_amount`, `quotation.total_amount`, `quotation.vat_amount`, `quotation.net_amount` | preserve source data; profile supplies rule only |

**Settings source:** `app/settings/page.tsx`, `app/actions/settings.ts`, `app/actions/invoices.ts::getCompanySettings`, `lib/settings.ts::getCompanySettings`. Verify actual DB columns read-only. Fields already queried where noted; don't query `tax_country_code` unless confirmed. `rendered` Settings output test no DB.

**Profile shape:** `ResolvedTaxProfile extends TaxProfile`; serializable plain object; clone `withholding`, `formByPayeeType`, `serviceCategories`, `pricingModes`, `filingForms`, `overseasReverseCharge`, `currency`, `rounding`; no class.

**TH baseline for no unapproved output change:** `countryCode=TH`, `currency.code=THB`, `vat.ratePercent=7`, `isTaxRegistered=true`, `withholding` TH, `overseasReverseCharge` TH, `rounding.mode=half-up`, `rounding.decimalPlaces=2`, `rounding.toleranceMinorUnits=1`, no rendered formatting change other than Owner Decisions.

**Accepted deltas:** printed/satang `maximumFractionDigits=2`, printed `86.419→86.42`, `1,320.979→1,320.98`, numeric `86.4192→86.42`, `1320.9792→1320.98`, `vat_rate=0` not reset by SettingsClient, `extractVatInclusive` `isTaxRegistered=false`, `resolveTaxProfile` `withholding_tax_rate` mapping. No other difference = **stop & ask owner**.

## Numeric verification already run

- Phase1a focused baseline `tests/taxProfile.test.ts` + `tests/taxAutomator.test.ts`: **21 passed / 0 failed**, no DB writes.
- `calculateVatExclusive`, `extractVatInclusive`, `resolveTaxProfile`, `roundTaxAmount`, `rendered` output checks run in-memory.
- verified currently printed output can have 3 fraction digits because only `minimumFractionDigits=2` is set.
- verified `createExpenseJournalEntry` currently leaves `vat_rate` unset; `createJournalEntry` inserts `entry.vat_rate || 0` = `0`.
- verified `createSalesJournalEntry` currently hardcodes `vat_rate=7`, `VAT 7%`.
- verified `app/system-audit` `expected_entries` isn't proof actual `journal_entries.vat_rate`.
- verified `extractVatInclusive(107, profile)= {netAmount=100,vatAmount=7}` TH; `extractVatInclusive` currently returns VAT when `isTaxRegistered=false`; phase1b changes per Owner.
- verified currently no phase1b test; package `pnpm test` doesn't automatically run all `tests/**/*.test.ts`, no quotation/expense test at baseline.

## Test plan — original 9 files + all original references + phase1b additions

### Global verification

```bash
pnpm test
pnpm typecheck
pnpm lint
```

- `git diff` production scope = original 9 files + required tests + test registration only; **no `00-PRODUCTS/` changes by this corrected-plan task**
- no DB query writes, no `.env*`, no schema/migration, no push/deploy
- generated old-vs-new artifact, not hand-edited expectations
- compare integer satang `Math.round((n + Number.EPSILON) * 100)`, no `assert.almostEqual`
- test rendered string + numeric + saved + journal outputs
- `rendered` formatting min2/max2; `.toFixed(2)`; `toLocaleString`; `rendered` numeric + string + printed outputs
- test failure cases, not only passes; test actual rendered output `1234.56`
- test `pnpm test` actually includes phase1b test; register test in `package.json` if new test file
- run original acceptance + stronger scan

### Mandatory datasets

For VAT-exclusive + inclusive + printed + saved + journal comparisons use:

| Amount | Required check |
|---:|---|
| `100` | TH `calculateVatExclusive(100)=7`, total `107`; inclusive `extractVatInclusive(100)={93.46,6.54}` |
| `107` | TH inclusive `extractVatInclusive(107)={100,7}`; exclusive total `114.49`, VAT `7.49` |
| `1,234.56` | `subtotal=1234.56`, VAT `86.42`, total `1320.98`, rendered `86.42 / 1,320.98`; inclusive `extractVatInclusive(1234.56)={1153.79,80.77}` |
| `99,999.99` | exclusive VAT `7000`, total `106999.99`; inclusive `{93457.93,6542.06}`; rendered satang |
| `0.01` | exclusive VAT `0`, total `0.01`; inclusive `{0.01,0}`; no `0.001`, `0.011`, `0.00` false positive except actual rounded `0.00` output with numeric VAT `0` |

Add `0.5`, `99.99`, `1,000,000`, `1`, `7`, `10.7`, `214`, `50,000`, half-cent, rounding `half-up`, `Number.EPSILON`, `NaN`, `Infinity`, negative, empty, null only where preserve existing behavior. `rendered` test `maximumFractionDigits=2` output `86.42`, `1,320.98`.

### Per original point test matrix

| Original # | Tests |
|---:|---|
| 1 `taxAutomator.62` | `calculateVatExclusive`, `validateVatAmount`, `expectedVat`, `actualVat`, `toleranceMinorUnits`, `net=1000,vat=70`, `vat=140`, `net=1000,vat=69.99`, `vat=70.01`, `net=1234.56,vat=86.42`, `net=99999.99,vat=7000`, `net=0.01`, `isTaxRegistered`, `vat_rate`, `withholding_tax_rate`, `currency`, `countryCode`, `rendered`, old-vs-new satang |
| 2 `aiAudit.117` | SQL `$1`, query `vat_rate`, `vat_rateFraction`, `net_amount`, `vat_amount`, `company_id`, `is_vat_registered`, `currency`, `withholding_tax_rate`, per-company `7`,`10`, `cancelled`, `vat_amount=0`, `net=1000,vat=70 match`, `vat=71 mismatch`, `net=1234.56`, `numeric`, `ROUND`, `roundTaxAmount`, rendered `title`, `detail`, `dedup_key`, TH snapshot |
| 3 `journaling.386` | `vatRate`, `vat_rate`, `vat_amount`, `amount`, `notes`, `vatRate=0`, `vatRate=7`, `vatRate=10`, `vatAmount=0`, `vatAmount>0`, `isService`, `companyId`, `document_number`, `invoiceNumber`, `netAmount`, `totalAmount`, `invoiceDate`, `debit`, `credit`, `COA`, mocked `createJournalEntry`, `rendered`, `VAT 7%`, `VAT ${vatRate}%`, printed + journal + saved outputs |
| 4 `quotation new.136` | `calculateVatExclusive`, `subtotal`, `calculateTotal`, `vatAmount`, `netAmount`, `includeVat=true`, `includeVat=false`, `subtotal=0`, `createQuotation`, `total_amount`, `vat_amount`, `net_amount`, `items`, `contact`, `docNo`, `notes`, `isRecurring`, `recurringInterval`, mandatory 5, `rendered`, `printed`, `saved`, `journal`, printed preview, TH + synthetic `10%`, `isTaxRegistered`, `vat_rate=0`, `renderedVat`, `renderedTotal`, `1.07`, `maximumFractionDigits` |
| 5 `quotation new.391` | printed VAT `renderedVat`, `subtotal`, `includeVat`, `profile.vat.ratePercent`, `toLocaleString`, max2 + min2, `VAT ${rate}%`, `1.07`, `0.07`, printed + numeric + saved + journal, mandatory 5, `rendered` `1234.56→86.42`, printed `Grand Total→1320.98`, TH + synthetic `10%` |
| 6 `quotation edit.99` | `taxProfile`, `subtotal`, `calculateTotal`, `vatAmount`, `netAmount`, `includeVat`, `updateQuotation`, `quotation`, `items`, `contact_id`, `status`, `notes`, `isRecurring`, `recurringInterval`, `quotation.id`, mandatory 5, `rendered`, saved + printed + journal, `includeVat=false`, no schema |
| 7 `quotation edit.307` | printed VAT `renderedVat`, max2 + min2, `VAT ${rate}%`, `0.07`, printed + numeric + saved + journal, mandatory 5, `rendered`, `includeVat` |
| 8 `quotation edit.99+307 grand total references` | replace `1.07`, `renderedTotal = subtotal + renderedVat`, max2, `includeVat`, `rendered`, saved `net_amount`, printed preview; original checklist expands `99,307`, `1.07`; test no leftover `1.07`; `includeVat=true/false`, currently reachable `true`, `setIncludeVat`, `rendered` output + `renderedTotal`, `Grand Total→1320.98`, TH + synthetic `10%` |
| `expenses.371` | `extractVatInclusive(amount, profile).vatAmount`, `.toFixed(2)`, `amount`, `form.vat_amount`, `isTaxRegistered`, `netAmount`, `vatAmount`, mandatory 5, `107→VAT 7.00`, `1234.56`, `99999.99`, `0.01`, user override `form.vat_amount`, printed + numeric + saved + journal |
| `expenses.480` | `origAmt`, `rate`, `form.exchange_rate`, `form.original_amount`, `form.original_currency`, `form.amount`, `form.vat_amount`, `origAmt * rate`, `gross`, `.toFixed(2)`, `origAmt>0`, `rate>0`, `origAmt=0`, `rate=0`, `origAmt=""`, `rate=""`, `origAmt<0`, `rate<0`, `form.amount`, `thbAmount`, FX samples, printed + numeric + saved + journal |
| `expenses.502` | repeat `expenses.480` when `form.exchange_rate` changes; test `form.original_amount`, `origAmt`, `rate`, `form.vat_amount`, `form.amount`, `origAmt * rate`, `thbAmount`, `origAmt>0`, `rate>0`, `origAmt=0`, `rate=0`, `origAmt=""`, `rate=""`, `form.vat_amount`, `form.amount`, `rendered`, mandatory 5 + FX, `exchange_rate=0`, `1`, `35.50`, `1234.56`, `""`, `form.original_currency`, saved + printed + journal |
| 12 `system-audit.94` | `vat_rate`, `vatAmount`, `testInvoice`, `amount`, `total`, `net`, `rendered`, `journal`, `company_id`, `reference`, `description`, `cleanup`, `SYSTEM_AUDIT_ENABLED`, `auth`, `companyId`, `profile`, `TH`, synthetic `10%`, printed + numeric + saved + journal outputs |
| 13 `system-audit.198` | `vat_rate`, `vatAmount`, `testExpense`, `amount`, `net`, `rendered`, `journal`, `company_id`, `reference`, `description`, `cleanup`, `createExpenseJournalEntry`, `vatRate`, `profile`, `TH`, synthetic `10%`, printed + numeric + saved + journal outputs |
| Original 8 `lib/tax` | full phase1a tests; `roundThaiTaxAmount`, `roundTaxAmount`, `calculateVatExclusive`, `extractVatInclusive`, `validateVatAmount`, `resolveTaxProfile`, `TH_TAX_PROFILE`, `isTaxRegistered`, `withholding`, `withholding_tax_rate`, `vat_rate`, `currency`, `countryCode`, `rendered`, `renderedVat`, `renderedTotal`, printed + numeric + saved + journal + rendered |
| Original 9 `SettingsClient` | `TH_TAX_PROFILE`, `vat_rate`, `withholding_tax_rate`, `currency`, `is_vat_registered`, `initialData`, `formData`, `rendered`, `vat_rate=0`, `vat_rate=10`, `withholding_tax_rate=0`, `currency`, `is_vat_registered=false`, `||`→`??`, no hardcoded `7`,`3`,`THB`, saved + printed + numeric + rendered outputs, `updateCompanySettings`, `<option value>`, `<label>`, `<input value>`, `<input checked>` |

### Phase1b additions not to miss

- `InputTaxValidator` `profile`, `calculateVatExclusive`, `validateVatAmount`, `rendered`, `errors`, `capitalizedExpense`, `isForbiddenTax`, `hasRequiredFields`, `invoice.taxId`, `invoice.address`, `invoice.category`, `invoice.netAmount`, `invoice.vatAmount`, `company_tax_id`, `company_address`
- `WithholdingTaxEngine` full WHT test incl. `Rent`, `Service/Professional`, `Advertisement`, `Transport`, `unknown`, `amount`, `isJuristicPerson`, `hasContinuousContract`, `rendered`, `form`, `whtAmount`, `rate`, `requiresWht`, satang old-vs-new, `withholding`
- `OverseasServiceTrigger` `vendorCountry`, `category`, `rendered`, `message`, `formCode`, `ratePercent`, `serviceCategories`, `domesticCountryCode`, `countryCode`, `Thailand`, `TH`, `USA`, `US`, `Software`, `Service`, `ค่าบริการ`, `ค่า License/Software`, `Service/Professional`, `form`, `profile`
- `createExpenseJournalEntry` actual `vat_rate`, append-at-end `vatRate`, preserve callers, `rendered`, `journal`, `vat_amount`, `amount`, `withholding`, `companyId`
- `rendered` + numeric + saved + printed + journal + printed preview outputs
- `rendered` output is **not** replaced by numeric test
- no test edits expected outputs to force pass

## Final scan

Original narrow acceptance:

```bash
grep -rnE "0\.07|\* 7 / 107" lib app components services \
  --include='*.ts' --include='*.tsx' || true
```

Required stronger scan:

```bash
grep -rnE \
  "0\.07|1\.07|\*[[:space:]]*0\.07|\*[[:space:]]*7[[:space:]]*/[[:space:]]*107|\*[[:space:]]*7[[:space:]]*/|\*[[:space:]]*7|vat_rate[[:space:]]*[:=][[:space:]]*7|vatRate[[:space:]]*[:=][[:space:]]*(7|0\.07)|vatRate[[:space:]]*[:=][[:space:]]*7|ratePercent[[:space:]]*[:=][[:space:]]*7" \
  lib app components services --include='*.ts' --include='*.tsx' || true
```

Separate rendered scan:

```text
VAT 7%
VAT (7%)
VAT ไม่ตรงกับ 7%
ภาษีมูลค่าเพิ่ม 7%
VAT 7
VAT 7%
VAT (7%)
VAT ${...} verify profile, not hardcoded 7
hardcoded 7 / 3 / THB
hardcoded 1.07 / 1.03
0.07 / 7 / 107 / 1.07 in production logic
```

**Allowed numeric rate sources:** `lib/tax.ts::TH_TAX_PROFILE` + tests only. `0.07`, `1.07`, `7 / 107`, `vatRate=7`, `vat_rate=7`, `vat_rate:7`, `VAT 7%`, `1.07`, `1.03`, `0.03`, `0.05` remaining in production logic = fail. Printed `VAT 7%` in listed pages = fail; out-of-scope extra label cannot justify claiming repo-wide clean.

`grep` output baseline currently has original hardcodes; final scan must prove removal in original scope, while out-of-scope findings remain explicitly recorded, not claimed fixed.

## Rollback

Conditions:
- any numeric / rendered / saved / printed / journal output differs old-vs-new **except Owner Decisions accepted deltas**
- any test expectation would need editing to force pass
- DB/schema/env/push/deploy required
- any production file outside original scope required
- contradiction with actual source/card discovered

Action:

```bash
git revert <phase1b-commit>
pnpm test
pnpm typecheck
pnpm lint
```

Requirements:
1. phase1b = separate local commit; phase1a `dbf20fd` remains intact
2. `BASELINE_COMMIT` + generated baseline rendered + numeric + saved + printed + journal outputs captured before merge
3. generated old-vs-new artifact for mandatory datasets + all original references + tests `includeVat`, FX, WHT, overseas, `isTaxRegistered`, `vat_rate`, `rendered`
4. **don't `reset --hard`, don't rebase/force push, don't rewrite shared history, don't checkout old snapshot**
5. repo already has `f3f447e`, `0f38fe9`; revert only phase1b commit
6. `git revert` local; **no push**; if production already deployed require separate explicit owner approval for revert/deploy
7. re-run baseline old-vs-new + full tests + scans + `git diff <BASELINE_COMMIT>...HEAD`
8. no DB rollback because no DB writes/schema changes
9. rollback has not been tested by this read-only planning task; **must prove revert test before merge if owner requires**

## Out-of-Scope after 17/12/2026

Schedule separate task; don't smuggle into phase1b. Already verified in repo but not included in original 9 files:

- `app/api/bridge/sync/route.ts` `vatRate=7`, `vat=subtotal*vatRate/100`, `vat_rate`, `vat_amount`, `total`, `subtotal`, `company_id`, printed `VAT 7%`
- `app/invoices/new/page.tsx` `invoiceData.vatRate=7`, `isVatRegistered=true`, `companyRes`, `subtotal`, `vatAmount`, `totalAmount`, `vat_rate`, `rendered` `VAT ${rate}%`, company settings not applied
- `app/invoices/edit/[id]/EditInvoiceClient.tsx` `vatRate=7`, `isVatRegistered=true`, `subtotal`, `vatAmount`, `vat_rate`, `updateInvoice`, `rendered`
- `app/payments/new/page.tsx` `vatRate=7`, `isVatRegistered=true`, `vatAmount`, `amountNum`, `whtRate`, `isService`, `rendered`
- `app/api/recurring/generate/route.ts` reads `vat_rate`, `is_vat_registered` individually; `roundThaiTaxAmount(net * vatRate /100)`; not `resolveTaxProfile`; not hardcoded 7 but inside checklist literal
- `app/quotations/[id]/preview/page.tsx` `VAT (7%)` rendered label; no new calculation; no phase1b file addition
- `app/invoices/preview/[id]/page.tsx`, `app/payments/print/[id]/page.tsx`, `app/fb/page.tsx`, `app/recurring/page.tsx`, `app/tax-reports/page.tsx`, `components/AiAccountingHelper.tsx`, `app/invoices/new`, `app/payments/new`, etc. rendered `VAT 7%` / `VAT (7%)`
- `app/expenses/page.tsx` `wht_rate` hardcoded `"3"`, `VAT 7%` help, printed expense labels if not part of accepted rendered formatting; don't call WHT fixed by VAT work
- `components/SettingsClient.tsx` malformed `<option value="THB text-gray-700 font-bold">`, `<option value="USD text-gray-700 font-bold">`; no silent fix
- other repo-wide hardcoded `7%`, `VAT`, `vat_rate`, `vatRate`, `ratePercent` found by scan; owner must classify

## Conditions to stop & report, not guess

- actual source/card contradiction; repo has changed; actual `lib/tax` shape differs; test baseline contradicts
- `pnpm test`, `pnpm typecheck`, `pnpm lint` can't run; test failure can't be diagnosed; don't fake outputs
- can't capture baseline old-vs-new rendered + numeric + saved + printed + journal outputs
- numeric output differs to satang; rendered output differs; printed output differs; saved output differs; journal output differs
- per-company `vat_rate != 7`, `vat_rate=0`, `vat_rate=10`, `is_vat_registered=false`, `currency!=THB`, `countryCode!=TH`, `tax_country_code` unknown/non-TH, custom `withholding`, custom `overseas`, `vat_rate` invalid, `isTaxRegistered=false`
- output formatting / `maximumFractionDigits`, `minimumFractionDigits`, `.toFixed`, locale, rendered numeric change not accepted
- printed output differs beyond printed satang rounding + explicitly approved helper fixes
- `includeVat`, `isVatRegistered`, `is_tax_registered`, `is_vat_registered`, `includeVat=false`, `includeVat=true`, `rendered`, `printed`, `saved`, `journal` mismatch
- `original_currency`, `original_amount`, `exchange_rate`, `origAmt`, `rate`, `form.amount`, `form.vat_amount`, `thbAmount`, `rendered`, FX output differs
- `vatAmount`, `netAmount`, `totalAmount`, `amount`, `net_amount`, `vat_amount`, `total_amount`, `subtotal`, `rendered`, `printed`, `saved`, `journal`, `wht`, `formByPayeeType`, `serviceType`, `hasContinuousContract`, `isJuristicPerson`, `serviceCategories`, `formCode`, `ratePercent`, `vendorCountry`, `category`, `countryCode`, `domesticCountryCode`, `profile`, `company_settings`, `companyId` conflict
- no explicit owner approval for output change, scope expansion, schema change, production query, DB write, `git push`, deploy
- requirement says match currently printed output but baseline actual rendered differs; only printed satang rounding accepted

## Iceman immediate checklist

1. Confirm **DB-001** complete; confirm current repo clean + phase1a `dbf20fd`; confirm no `.env*`, secret, DB, schema, push/deploy; confirm current `AUDIT-SAFETY-DB-review2` status if step6 gate required. Current repo report says FAIL; don't overwrite it. Stop/report contradiction.
2. `git status`, `git diff`, `git log`, current commit; re-scan original hardcodes with commands above; don't trust this plan's line numbers if source changed.
3. Re-read `lib/tax.ts`, original 9 files, `app/quotations/edit/[id]/page.tsx`, `app/actions` quotation/settings, `lib/settings`, `app/settings`, `package.json`, existing `tests/taxProfile`, `tests/taxAutomator`; verify actual DB `company_settings` columns read-only if allowed.
4. Implement profile `ResolvedTaxProfile` source per `companyId`, `resolveTaxProfile`, no hardcoded `7`, `0.07`, `1.07`, `* 7 / 107`, `vat_rate=7`, `vatRate=7`, `7`, `3`, `THB` in original logic except `TH_TAX_PROFILE` + tests.
5. Replace original references:
   - `lib/taxAutomator.62`
   - `lib/aiAudit.117`
   - `lib/journaling.386`
   - `quotation new.136`, `quotation new.391`, `quotation new.1.07`, `quotation new.VAT 7%`, `quotation new.maximumFractionDigits`
   - `quotation edit.99`, `quotation edit.307`, `quotation edit.1.07`, `quotation edit.VAT 7%`, `quotation edit.maximumFractionDigits`, `quotation edit.includeVat`
   - `expenses.371`, `expenses.480`, `expenses.502`, `.toFixed(2)`, FX + fallbacks
   - `system-audit.94`, `system-audit.198`, actual `journal_entries.vat_rate`
   - `lib/tax` phase1a preserve + `extractVatInclusive.isTaxRegistered`, `resolveTaxProfile.withholding_tax_rate`, `rendered`
   - `SettingsClient` `7`,`3`,`THB`, `||`→`??`, `??`
6. Apply phase1b requirements in `lib/taxAutomator`, `lib/aiAudit`, `lib/journaling`, quotations, expenses, `app/system-audit`, `lib/tax`, Settings. `createExpenseJournalEntry` `vat_rate`; `createSalesJournalEntry vatRate`; `app-system-audit` calls.
7. `rendered` output max2 + min2; `renderedVat`, `renderedTotal`, `vatAmount`, `netAmount`, printed/saved `vat_amount`, `net_amount`, `total_amount`, journal `vat_rate`, `vat_amount`; no rendered `86.419`, `1,320.979`, `VAT 7%` hardcoded in original scope.
8. Add tests + register; run generated old-vs-new mandatory datasets; test original points + phase1b additions + printed + numeric + saved + journal + rollback artifact; test TH no-change + accepted deltas + synthetic `10%`; test fake `10%` profile; test `vat_rate=0`, `isTaxRegistered=false`, `withholding_tax_rate`, `rendered`, `renderedTotal`, `renderedVat`, `form`, `formData`, `form.vat_amount`, `form.amount`, `form.original_amount`, `form.exchange_rate`, `form.original_currency`, `includeVat`, `isRecurring`, `recurringInterval`, `contact`, `docNo`, `quotation`, `items`, `status`, `notes`, `companyId`, `rendered`, `printed`, `saved`, `journal`.
9. `pnpm test`, `pnpm typecheck`, `pnpm lint`, scans; update relevant docs if implementation structure/docs changed; no schema. Re-run rollback revert test if required.
10. `git diff`, `git diff --check`, `git status`, list changed files; verify no output change beyond accepted; **local commit if owner instructed; no push**; commit hash + commands + generated tables + failures + skipped checks + out-of-scope + rollback instructions; stop if anything contradicts this corrected plan.

## Final verdict

**อนุมัติให้ทำ 1b — รอ Iceman ลงมือหลัง DB-001**  
Corrected plan approved under Owner Decisions above; implementation must stop/report if actual repo/source contradicts it; **no extra scope, no output change, no DB/schema/env changes, no push/deploy** except printed satang rounding + included helper fixes.




