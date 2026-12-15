# TASK-TAX-001 phase 1b report

- Date: 2026-12-11
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Baseline: `0f38fe9`; phase1a `dbf20fd`
- Corrected plan: `Developer-Team/reports/PLAN-TAX-001-1b-review.md`
- Status: implemented locally; checks passed; no DB/schema/env change; no commit/push/deploy

## Changes

1. **`lib/tax.ts`**
   - `extractVatInclusive` checks `isTaxRegistered===false`: `vatAmount=0`, `netAmount=roundTaxAmount(gross)`.
   - `resolveTaxProfile` maps `withholding_tax_rate` to `withholding.defaultRatePercent`; accepts finite number/string; preserves explicit `0`; leaves `withholding.rules`, thresholds, `formByPayeeType`, VAT `vat_rate`, `is_vat_registered`, `currency`, `countryCode` semantics intact.
2. **`lib/taxAutomator.ts`**
   - `InputTaxValidator(invoice, profile?)` uses `resolveTaxProfile`, `validateVatAmount`, `roundTaxAmount`; removes `invoice.netAmount * 0.07`. `validateVatAmount` uses `calculateVatExclusive`. Preserves invoice fields, `hasRequiredFields`, `invoice.taxId`, `invoice.address`, `invoice.category`, `invoice.isForeigner`, `errors`, `isValid`, `isForbiddenTax`, `capitalizedExpense`, tax ID/address + forbidden logic.
   - `WithholdingTaxEngine(..., profile?)` reads `withholding`, `rules`, `thresholdAmount`, `thresholdExemptIfContinuous`, `formByPayeeType`, `serviceType`, `isJuristicPerson`, `hasContinuousContract`. Removes hardcoded `1000`, `5`, `3`, `2`, `1`, `ภ.ง.ด. 53`, `ภ.ง.ด. 3`. Preserves original WHT satang rounding order, unknown service, `withholding=null`, `amount`, `rate`, `whtAmount`, `form`, `requiresWht`, TH results.
   - `OverseasServiceTrigger(vendorCountry, category, profile?)` reads `overseasReverseCharge`, `serviceCategories`, `domesticCountryCode`, `countryCode`, `formCode`, `ratePercent`. Replaces hardcoded list + `vendorCountry !== 'Thailand'` + `VAT 7%`. Supports `TH`/`Thailand`, `USA`, `US`, relevant service categories; preserves current tests + overseas + unknown outputs.

3. **`lib/aiAudit.ts::checkVatMismatch`**
   - Replaces `vatRate=0.07`, hardcoded `VAT ไม่ตรงกับ 7%`, hardcoded `0.01`, hardcoded `ROUND(...,2)`.
   - Uses `validateVatAmount`, `resolveTaxProfile`, `profile.vat.ratePercent`, `tolerance`, per-company profile.
   - Per-invoice `company_id`; per-company `company_settings` `vat_rate`, `withholding_tax_rate`, `is_vat_registered`, `currency`.
   - Query returns `vat_amount > 0`; filters `vatCheck.isValid`; `net_amount`, `vat_amount`, `invoice_number`, `reference_id`, `reference_label`, `dedup_key`, `cancelled`, `severity`, `category`, `title`, `detail`; output cap `10`.
4. **`lib/journaling.ts`**
   - `createSalesJournalEntry` appends `vatRate` at end; default `TH_TAX_PROFILE.vat.ratePercent`; `vat_rate=vatRate`; `vat_amount`; replaces `vat_rate=7`, `VAT 7%`.
   - Preserves `amount`, `netAmount`, `vatAmount`, `totalAmount`, `invoiceNumber`, `customerId`, `isService`, `companyId`, `document_number`.
   - `createExpenseJournalEntry` appends `vatRate` at end; writes `vat_rate`, `vat_amount`; preserves `amount`, `amount - vatAmount`, `vatAmount`, `category`, `withholding`, `withholdingAmount`, `companyId`, `db`, `expense`, `reference`.
5. **`app/quotations/new/page.tsx`**
   - `ResolvedTaxProfile`; `getCompanySettings` + `resolveTaxProfile` per company.
   - `calculateVatExclusive`, `vatAmount`, `netAmount`, `subtotal`, `includeVat`, `renderedVat`, `renderedTotal`, `renderedSubtotal`, `satangFormat`.
   - `minimumFractionDigits=2`, `maximumFractionDigits=2`; printed VAT + grand + subtotal.
   - Replaces `subtotal * 0.07`, `1.07`, `VAT 7%`, printed `0.07`.
   - Preserves `createQuotation`, `items`, `contact`, `docNo`, `notes`, `isRecurring`, `recurringInterval`.
6. **`app/quotations/edit/[id]/EditQuotationClient.tsx` + `page.tsx`**
   - `taxProfile`; `calculateVatExclusive`; `vatAmount`, `netAmount`, `renderedVat`, `renderedTotal`, `renderedSubtotal`, `satangFormat`; `includeVat`.
   - Replaces `subtotal * 0.07`, `1.07`, `VAT 7%`, printed `0.07`, `1.07`.
   - Server per-`companyId` `company_settings`; `resolveTaxProfile`; `taxProfile`.
   - Preserves `quotation`, `items`, `contact_id`, `status`, `notes`, recurring + `updateQuotation`. No schema.
7. **`app/expenses/page.tsx`**
   - `ResolvedTaxProfile`; `getCompanySettings` + `resolveTaxProfile`.
   - `extractVatInclusive(amount, profile).vatAmount.toFixed(2)`.
   - `extractVatInclusive(origAmt * rate, profile).vatAmount.toFixed(2)` in both `form.original_amount` + `form.exchange_rate`.
   - Replaces `amount * 7 / 107`, `(origAmt * rate) * 7 / 107`, `* 7 / 107`, `VAT 7%`.
   - Preserves `origAmt`, `rate`, `form`, `form.amount`, `form.vat_amount`, `form.original_amount`, `form.original_currency`, `form.exchange_rate`, `thbAmount`. `.toFixed(2)`. No FX conversion change.
8. **`app/system-audit/route.ts`**
   - `getTaxProfile(companyId)`; `resolveTaxProfile`; `vatRate=profile.vat.ratePercent`.
   - invoice + expense `vat_rate`, `vat_amount`, `amount`, rendered response `vat_rate`, `vat_amount`.
   - invoice + expense calls pass `vatRate`; actual `journal_entries.vat_rate`, `vat_amount`.
   - Preserves test invoice/expense amounts, category, cleanup, references. No test DB run.
9. **`components/SettingsClient.tsx`**
   - `TH_TAX_PROFILE`.
   - `initialData?.vat_rate ?? TH_TAX_PROFILE.vat.ratePercent`.
   - `initialData?.withholding_tax_rate ?? TH_TAX_PROFILE.withholding?.defaultRatePercent`.
   - `initialData?.currency ?? TH_TAX_PROFILE.currency.code`.
   - `initialData?.is_vat_registered ?? true`.
   - Replaces hardcoded `7`, `3`, `THB`, `VAT 7%`, `1.07`, `||`→`??`. `vat_rate=0`, `withholding_tax_rate=0`, `vat_rate=10`, `currency`, `is_vat_registered=false`, `initialData`, `formData`. No invented fields.

## Output policy

- printed outputs `minimumFractionDigits=2`, `maximumFractionDigits=2`, numeric VAT/total at satang.
- `1234.56`, TH VAT 7%: VAT `86.42`, total `1,320.98`; before printed `86.419`, `1,320.979`; numeric `86.4192→86.42`, `1320.9792→1320.98`.
- accepted changes only; stop & ask owner if rendered/numeric/printed/saved/journal output differs otherwise.

### Generated test checks

- `tests/taxPhase1b.test.ts`, registered in `package.json`.
- Original 9 files + references; no forbidden hardcodes in original scope; `TH_TAX_PROFILE` + tests allowed.
- `renderedSatang`, `renderedVat`, `renderedTotal`, `renderedSubtotal`, `satangFormat`.

Mandatory `100`, `107`, `1234.56`, `99999.99`, `0.01`; numeric + rendered + printed + saved + journal outputs; inclusive expense; `gross=origAmt * rate`; `.toFixed(2)`; FX + `form.amount`, `form.vat_amount`, `form.original_amount`, `form.original_currency`, `form.exchange_rate`, `thbAmount`.

### Numeric outputs

VAT-exclusive at satang:

| amount | VAT | total |
|---:|---:|---:|
| 100 | 7.00 | 107.00 |
| 107 | 7.49 | 114.49 |
| 1234.56 | 86.42 | 1,320.98 |
| 99999.99 | 7,000.00 | 106,999.99 |
| 0.01 | 0.00 | 0.01 |

Inclusive: `100→6.54/93.46`, `107→7/100`, `1234.56→80.77/1153.79`, `99999.99→6542.06/93457.93`, `0.01→0/0.01`. Synthetic `vat_rate=10`, `isTaxRegistered=false`, `vat_rate=0`, `includeVat`, WHT + overseas tested.

## Pending SAFETY / DB gate fixes also completed locally

- `scripts/_lib/db-target-guard.mjs` `assertSafeWriteTarget` checks actual `POSTGRES_URL || DATABASE_URL`, matching `lib/db`; optional explicit `databaseUrl`.
- `apply-column-type-fix`, `bootstrap-init-db` pass `databaseUrl: process.env.DATABASE_URL`; `bootstrap-seed-admin` uses `lib/db`.
- `print-db-target` checks `POSTGRES_URL` first, `DATABASE_URL` fallback; masked output only.
- Production + dev + `ALLOW_PROD_WRITE` + `CONFIRM_DB` + `NODE_ENV=production` + `POSTGRES_URL` + `DATABASE_URL` + print + secret scans + migration + rollback tests run.
- Original `AUDIT-SAFETY-DB-review2` remains historical FAIL; current recheck does not rewrite it; needs re-review by ธาร on current tree.

## Verification

```text
pnpm test                         # exit 0
mjs: 87 tests; 67 passed; 20 skipped; 0 failed
registered TS: 49 passed; 0 failed
pnpm typecheck                    # pass
pnpm lint                         # 0 errors; 333 pre-existing warnings; exit 0
pnpm check:license-authority      # OK
git diff / git status             # reviewed
git -c core.whitespace=cr-at-eol diff --check  # pass
```

`pnpm test` prints a negative-fixture `check:license-authority FAILED` log; overall test passes.

## Limits

- No production DB query/write, no disposable DB test, no schema/env change, no `.env*`, no secret read, no production output check, no actual browser/Playwright.
- No query for production per-company `vat_rate`, `is_vat_registered`, `currency`, `withholding_tax_rate`, optional `tax_country_code`, `countryCode`.
- TH no-change tests + accepted outputs + numeric + rendered + printed + saved + journal + old-vs-new + FX. Non-TH profiles need read-only check + old-vs-new run. **Stop if output differs.**
- Out-of-scope scheduled after 17/12/2026: `app/api/bridge/sync`, invoices new/edit, payments, recurring, printed/rendered extras `VAT (7%)`, `VAT 7%`, `VAT ไม่ตรงกับ 7%`, `1.07`, `1.03`, `0.03`, `0.05`, `3`, `THB`, `7`, `0.07`, `vatRate`, `vat_rate`, printed preview `VAT (7%)`, SettingsClient malformed `<option value="THB text-gray-700 font-bold">`, `<option value="USD text-gray-700 font-bold">`, `app/expenses` `wht_rate="3"`. **Not silently fixed.**
- No invented fields.

## Rollback + commit

- `git revert <phase1b-commit>`; no DB rollback; no push; no reset/rebase force; revert pending SAFETY/DB commits separately if needed.
- No rollback revert test.
- No commit created; no `git push`, no deploy. Commit hash: none. Local changes uncommitted.






