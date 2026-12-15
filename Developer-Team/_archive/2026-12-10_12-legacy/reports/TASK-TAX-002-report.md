# TASK-TAX-002 Report — ถอดฮาร์ดโค้ดเลขใบแจ้งหนี้ออกจาก WHT 50 ทวิ

- ผู้ทำ: Iceman
- วันที่: 2026-12-11
- Repo: `00-PRODUCTS/Micro-Business-Suite` (branch `main`)
- Task card: `Developer-Team/tasks/TASK-TAX-002-remove-invoice-number-wht-hack.md`
- สถานะ: โค้ดผ่าน (typecheck/lint/test/grep checks ผ่าน) — local commit แล้ว, ไม่ push

## Commit

- `139ac35` — `fix(tax): remove invoice-number WHT hack and use profile rate`
- ไฟล์ (3): `app/invoices/wht50/[id]/page.tsx`, `lib/tax.ts`, `tests/taxProfile.test.ts`

## สิ่งที่เปลี่ยน (พร้อม path:line)

1. `app/invoices/wht50/[id]/page.tsx:49` (ก่อน) — ลบ branch ยกเว้นตามเลขเอกสาร + ฮาร์ดโค้ด 3%
   - ก่อน: `const whtAmount = data.invoice.invoice_number === "INV26-002" ? 0 : netAmount * 0.03;`
   - หลัง (`app/invoices/wht50/[id]/page.tsx:57-63`): ใช้ profile บริษัท
     - `const taxProfile = resolveTaxProfile({ vat_rate: company.vat_rate, withholding_tax_rate: company.withholding_tax_rate, is_vat_registered: company.is_vat_registered, currency: company.currency });`
     - `const whtAmount = calculateWithholdingAmount(netAmount, taxProfile);`

2. `app/invoices/wht50/[id]/page.tsx:37` — ขยาย query `company_settings` ให้ดึง `withholding_tax_rate, vat_rate, is_vat_registered, currency` (เดิมดึงแค่ name/tax_id/address)
   - `SELECT name, tax_id, address, vat_rate, withholding_tax_rate, is_vat_registered, currency FROM company_settings WHERE company_id = $1 LIMIT 1`

3. `app/invoices/wht50/[id]/page.tsx:10` — เพิ่ม import `calculateWithholdingAmount, resolveTaxProfile` จาก `@/lib/tax`

4. `lib/tax.ts:306-324` — เพิ่ม helper ใหม่
   - `export function calculateWithholdingAmount(netAmount: number, profile: ResolvedTaxProfile = resolveTaxProfile()): number`
   - อ่านอัตราจาก `profile.withholding.defaultRatePercent` (percent points)
   - ปัดสตางค์ด้วย `roundTaxAmount(..., profile)` (TH: half-up 2 ตำแหน่ง)
   - คืน 0 เมื่อ net ไม่ finite / withholding null หรือ disabled / rate null หรือ 0

5. `tests/taxProfile.test.ts:285-295` — เพิ่ม unit test `calculateWithholdingAmount uses profile rate and rounds to satang`
   - `1000 → 30` (TH default 3%)
   - `1234.56 → 37.04` (ปัดสตางค์)
   - `0 → 0`
   - อัตรา 0 จาก profile (`resolveTaxProfile({ withholding_tax_rate: 0 })`) → `0` สำหรับ 1000 และ 1234.56

## ก่อน/หลังของใบที่เคยเข้าเงื่อนไข (INV26-002) + ผลต่อใบอื่น

- **INV26-002** (ใบเดียวที่ถูก hardcode): ก่อน = WHT **0 บาทเสมอ** (ยกเว้นด้วยเลขเอกสาร) → หลัง = คิด WHT **3% ของ netAmount ปัดสตางค์** ตาม TH profile/default (เช่น net 1000.00 → 30.00, net 1234.56 → 37.04). ตรงตาม task card ที่ระบุว่าพี่ฆังยืนยันว่าไม่ได้สั่งยกเว้น.
- **ใบอื่นทั้งหมด**: ก่อน = `netAmount * 0.03` (ฮาร์ดโค้ด 3%, ไม่ปัดผ่าน helper กลาง) → หลัง = `calculateWithholdingAmount(netAmount, profile)` โดย TH default rate = 3% (`lib/tax.ts:86-106` TH_TAX_PROFILE.withholding.defaultRatePercent = 3; `lib/tax.ts:147-169` resolveTaxProfile ใช้ default เมื่อ withholding_tax_rate เป็น null). ผลตัวเลขเทียบเท่าเดิมในกรณี TH default แต่ปัดสตางค์อย่างสม่ำเสมอผ่าน `roundTaxAmount`.
- **กรณี company_settings.withholding_tax_rate เป็น null ทุกแถว**: ใช้ TH default 3% (ไม่เดาค่าอื่น) ตาม `resolveTaxProfile` (`lib/tax.ts:147-169`).

## ข้อจำกัด/หมายเหตุ

- ไม่ได้แตะ schema/DB และไม่มีสิทธิ์ตรวจข้อมูลจริงใน DB; จึงยืนยันสถานะธุรกิจจริงของ INV26-002 ไม่ได้จาก DB โดยตรง — รายงานอิงตาม task card ที่พี่ฆังยืนยันว่าไม่มีการยกเว้นที่ตั้งใจ และหลักฐานในโค้ดมีแค่ magic string เดิมจุดเดียว.
- ไม่ได้กวาด hardcode นอกขอบเขต (`vatRate: 7` ใน invoices/payments/fb ฯลฯ) ตาม task.
- `git status` หลัง commit ยังมี `M tests/migration-safety.test.mjs` (unstaged) ซึ่งไม่ได้แก้ในงานนี้และไม่ได้ stage/commit.

## ผลตรวจ (รันจริง)

- `pnpm typecheck` → EXIT 0
- `pnpm lint` → EXIT 0 (0 errors, 333 warnings เดิมทั้ง repo)
- `pnpm test` → EXIT 0
  - mjs: 67 pass / 0 fail / 20 skipped
  - ts: 50 pass / 0 fail (รวม test ใหม่ `calculateWithholdingAmount uses profile rate and rounds to satang`)

## Grep checks (ตามเกณฑ์รับงาน)

- `grep -rn "INV26-002" .` (exclude node_modules/.next/.git) → **0 hit**
- `grep -rn "0.03\|3 / 100" app/invoices/wht50/` → **0 hit**

## Rollback

`git revert 139ac35` (ไม่มี DB rollback เพราะไม่แตะ schema/ข้อมูล)
