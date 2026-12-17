# NEMOTRON-001 — Tax Hardcode Digest (EN)

Repo: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite`
Scope: whole repo excluding `node_modules`, `.next`, `.git`, `_archives`.
Patterns grepped: `0.07`, `1.07`, `7 / 107`, `vat_rate=7`, `vatRate: 7`, `VAT 7%`, `VAT (7%)`, `1.03`, `0.03`, `0.05`, `THB`.
Result: no `1.07`, `1.03`, `0.05`, or `VAT (7%)` hits found. `0.07` / `7 / 107` appear only in test fixtures (class b).

Classes:
- (a) legitimate TH default constant — canonical TH_TAX_PROFILE / THB currency default / docs reference
- (b) test fixture — test-only value, not production runtime
- (c) leftover risk — hardcoded tax rate at a call site / UI label / calculation, should read from `ResolvedTaxProfile`

| path:line | snippet (1 line) | class | why |
|---|---|---|---|
| lib/tax.ts:77 | `currency: { code: 'THB', ... }` | (a) | TH_TAX_PROFILE canonical TH default (phase 1b) |
| lib/tax.ts:81 | `ratePercent: 7,` | (a) | VAT rate inside TH_TAX_PROFILE (legitimate default) |
| lib/tax.ts:91-95 | WHT rule `ratePercent: 5 / 3 / 2 / 1` | (a) | WHT rules inside TH_TAX_PROFILE (legitimate default) |
| lib/tax.ts:96 | `defaultRatePercent: 3,` | (a) | WHT default inside TH_TAX_PROFILE (legitimate default) |
| lib/tax.ts:103 | `ratePercent: 7,` (overseasReverseCharge) | (a) | Reverse-charge rate inside TH_TAX_PROFILE (legitimate default) |
| migrations/*.sql (multiple) | `DEFAULT 'THB'` | (a) | Schema-level THB currency default |
| app/expenses/page.tsx:30,118,203 | `"THB"` | (a) | THB currency default constant |
| app/expenses/page.tsx:223,485,517,540,730,798,810,815 | `"THB"` / fx display | (a) | THB currency default / THB display |
| app/expense-actions.ts:219,321 | `"THB"` | (a) | THB fallback currency |
| app/api/admin/customers/route.ts:101 | `|| "THB"` | (a) | THB price_currency fallback |
| app/payroll-validation.mjs:49 | `"THB"` | (a) | THB payroll currency default |
| app/actions/tax-reports.ts:129 | `<> 'THB'` | (a) | SQL filter excluding THB (reference) |
| components/SettingsClient.tsx:437 | `THB - {'บาทไทย'}` | (a) | Currency option label (reference) |
| docs/* | `VAT 7%` / `THB` (multiple) | (a) | Documentation reference only, not executable |
| tests/taxPhase1b.test.ts:15 | `vat_rate: 7` | (b) | Test fixture input |
| tests/taxPhase1b.test.ts:60 | `'THB'` | (b) | Test fixture |
| tests/taxPhase1b.test.ts:84 | `amount * 0.07` | (b) | Legacy comparison in test |
| tests/taxPhase1b.test.ts:101 | `amount * 7 / 107` | (b) | Legacy comparison in test |
| tests/taxPhase1b.test.ts:113 | `gross * 7 / 107` | (b) | Legacy comparison in test |
| tests/taxProfile.test.ts:21 | `netAmount * 0.07` | (b) | Test fixture |
| tests/taxProfile.test.ts:36 | `grossAmount * 7 / 107` | (b) | Test fixture |
| tests/taxProfile.test.ts:43 | `netAmount * 0.07` | (b) | Test fixture |
| tests/taxProfile.test.ts:59,86 | `'THB'` | (b) | Test fixture assertion |
| tests/taxProfile.test.ts:174,177,188 | `vat_rate: 7` / comments | (b) | Test fixture / comment |
| tests/taxProfile.test.ts:201 | `0.07` | (b) | Test fixture expectation |
| app/payments/new/page.tsx:59 | `vatRate: 7` | (c) | **Leftover risk** — hardcoded VAT at call site, not read from profile |
| app/invoices/new/page.tsx:87 | `vatRate: 7` | (c) | **Leftover risk** — hardcoded VAT at call site |
| app/invoices/edit/[id]/EditInvoiceClient.tsx:47 | `vatRate: 7` | (c) | **Leftover risk** — hardcoded VAT at call site |
| app/fb/page.tsx:197 | `VAT 7%` | (c) | **Leftover risk** — static VAT label, not derived from profile |
| app/invoices/wht50/[id]/page.tsx:49 | `netAmount * 0.03` | (c) | **Leftover risk** — hardcoded 3% WHT calc, not read from profile |

Summary: production runtime still carries 5 class-(c) leftover risks (4 `vatRate: 7` call sites + 1 `VAT 7%` UI label + 1 `* 0.03` WHT calculation). All other hits are class (a) TH defaults or class (b) test fixtures. No fix applied — read-only task.
