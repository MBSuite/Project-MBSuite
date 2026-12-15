# TASK-TAX-001 — Tax Profile Abstraction (TH เป็นค่าเริ่มต้น) แบบไม่เปลี่ยนพฤติกรรม

- ออกโดย: ฌอน (PM)
- วันที่: 2026-12-10
- คำสั่งพี่ฆัง: *"วางแผนปรับปรุงได้เลย เดี๋ยวฉันจะสั่งให้ AI Dev ทำงานต่อ"*
- แผนต้นทาง: `Developer-Team/reports/TASK-EVAL-003-muse-ember.md` (Muse Ember 1.1 — ผ่านการตรวจ 25/25 path)
- repo: `00-PRODUCTS/Micro-Business-Suite`
- ระดับ: 🟠 กลาง · **เฟส 1 ห้ามแตะ DB schema**

---

## 1. จุดที่ต้องแก้ (ตรวจเองแล้ว 2026-12-10)

| # | ไฟล์:บรรทัด | ปัญหา |
|---|---|---|
| 1 | `lib/taxAutomator.ts:62` | `invoice.netAmount * 0.07` — hardcode 7% ทั้งที่อ่าน settings อยู่แล้ว |
| 2 | `lib/aiAudit.ts:117` | `const vatRate = 0.07` ใช้ทั้ง SQL และข้อความ |
| 3 | `lib/journaling.ts:386` | `vat_rate: 7` ตายตัว ทั้งที่ยอด VAT รับมาเป็น parameter |
| 4 | `app/quotations/new/page.tsx:136,391` | `subtotal * 0.07` ฝั่ง client |
| 5 | `app/quotations/edit/[id]/EditQuotationClient.tsx:99,307` | `subtotal * 0.07` ฝั่ง client |
| 6 | `app/expenses/page.tsx:371,480,502` | `* 7 / 107` (ราคารวมภาษี) |
| 7 | `app/system-audit/route.ts:94,198` | `vat_rate: 7` |
| 8 | `lib/tax.ts:2-4` | `roundThaiTaxAmount` ถูกต้อง แต่ผูกกับ TH อย่างเดียว |
| 9 | `components/SettingsClient.tsx:47` | ค่าเริ่มต้น 7 / 3 / THB ใน UI |

รวม **12 จุดใน 9 ไฟล์** (บางไฟล์มีหลายจุด)

---

## 2. แผน 3 เฟส (ทำตามลำดับ ห้ามข้าม)

### เฟส 1a — เพิ่มของใหม่แบบ additive (ไม่แตะ DB, ไม่เปลี่ยนพฤติกรรม)

1. `lib/tax.ts` เพิ่ม:
   - `type TaxProfile` (vatRate, inclusiveFormula, whtBrackets, rounding, currency, countryCode, taxIdLabel, invoiceLabel)
   - `TH_TAX_PROFILE` ค่าตรงกับพฤติกรรมปัจจุบันเป๊ะ (VAT 7, WHT 1/3/5 ตาม threshold, ปัด 2 ตำแหน่ง)
   - `resolveTaxProfile(settings)` — อ่านจาก settings ถ้ามี ไม่มี → TH
   - `calculateVatExclusive`, `extractVatInclusive`, `roundTaxAmount`, `validateVatAmount`
   - `roundThaiTaxAmount` **คงไว้** เป็น wrapper (call site เดิมไม่ต้องแก้)
2. Unit test: `tests/taxProfile.test.ts` — ตารางเทียบ **old vs new** อย่างน้อย 30 เคส (0.01 / 0.5 / 99.99 / 1,000,000 / ค่าที่ปัดขึ้น-ลงกึ่งกลาง) ต้องเท่ากันถึงสตางค์ 100%
3. **ยังไม่ผูก call site** — merge ได้แม้ไม่แตะ UI

### เฟส 1b — ผูก call site ทีละจุด + test

| ลำดับ | ไฟล์ | สิ่งที่ทำ | Test |
|---|---|---|---|
| 1 | `lib/journaling.ts` | รับ `vatRate` จาก profile ที่ caller ส่งมา (default TH) | journal test: `vat_rate` ต้องเท่า profile |
| 2 | `lib/taxAutomator.ts` | `InputTaxValidator` รับ profile (optional), `WithholdingTaxEngine` อ่านตารางจาก profile, `OverseasServiceTrigger` เทียบ `countryCode` | taxAutomator.test.ts เดิมต้องผ่านทั้งหมด |
| 3 | `lib/aiAudit.ts` | ใช้ `vatRate` จาก profile แทน 0.07 | snapshot ข้อความไม่เปลี่ยนเมื่อ TH |
| 4 | `app/system-audit/route.ts` | บันทึก `vat_rate` จาก profile | — |
| 5 | หน้า quotation (new/edit) | ใช้ profile จาก settings ที่ส่งมาจาก server | ตัวเลขในหน้าจอไม่เปลี่ยน |
| 6 | `app/expenses/page.tsx` | ใช้ `extractVatInclusive` | ยอด 107 → VAT 7.00 เท่าเดิม |
| 7 | `components/SettingsClient.tsx` | ค่าเริ่มต้นมาจาก `TH_TAX_PROFILE` (ไม่ hardcode 7/3) | — |

**หลักฐานบังคับของเฟส 1b:** ตารางเทียบ before/after ของยอดจริง 5 ชุด (เช่น 100 / 107 / 1,234.56 / 99,999.99 / 0.01) แนบใน report

### เฟส 2 — ประเทศที่สอง (ยังไม่ทำจนพี่ฆังสั่ง)

- เพิ่มคอลัมน์ `company_settings.tax_profile` (JSONB) — **ต้องมี migration + backup + rollback** ตาม `TASK-DB-001`
- หน้า settings เลือกประเทศ → preview ภาษี
- **ห้ามทำพร้อมเฟส 1** เพราะแตะ schema

---

## 3. เกณฑ์ตรวจรับ

```bash
pnpm test          # taxAutomator + taxProfile + quotation + expense
pnpm typecheck
pnpm lint
grep -rn "0\.07\|\* 7 / 107" lib app components services --include=*.ts --include=*.tsx
# คาดหวัง: เหลือเฉพาะใน lib/tax.ts (TH_TAX_PROFILE) และ tests/
```

- [ ] `git diff` แตะเฉพาะไฟล์ในตาราง — ไม่มี migration ในเฟส 1
- [ ] ตัวเลขทุกหน้าจอเหมือนเดิมทุกสตางค์ (แนบตารางเทียบ)
- [ ] ไม่มี `0.07` / `7 / 107` หลงเหลือใน logic
- [ ] เพิ่มประเทศใหม่ได้โดยไม่แก้ call site (พิสูจน์ด้วย test ปลอม profile 10%)

## 4. ห้ามทำ

- ห้ามแก้ `company_settings` / DB ในเฟส 1
- ห้ามเปลี่ยนยอดเงินที่ผู้ใช้เห็น (นี่คืองาน refactor ไม่ใช่เปลี่ยนธุรกิจ)
- ห้ามแตะหน้าใบกำกับภาษี/รายงานภาษีที่ส่งราชการ โดยไม่มีการอนุมัติแยก
- ห้าม push/deploy

---

## 5. รอบ 2 — gate ตรวจแผน 1b (2026-12-10)

**สถานะ:** เฟส 1a ผ่าน (commit `dbf20fd`, `lib/tax.ts` + `tests/taxProfile.test.ts`, 37 tests ผ่าน, ยอด 60 เคสตรงถึงสตางค์, ไม่มี DB/env/network ในไฟล์)

**ก่อนเริ่ม 1b ต้องมีคนตรวจ "แผน" ก่อน** (ไม่ใช่ตรวจโค้ด) — เพราะ 1b จะแตะ call site จริง 9 ไฟล์:

1. เลือกใช้ `Seaglass` (auditor) แทน `Muse Ember` ที่ติด 402
2. สิ่งที่ต้องตรวจในแผน 1b:
   - ลำดับการแก้ 9 call site ที่ระบุใน §1 — ครบหรือไม่ ขาดไฟล์ไหน
   - แต่ละจุด map ไปใช้ฟังก์ชันไหนของ `lib/tax.ts` (ระบุชื่อฟังก์ชัน)
   - จุดที่ค่ามาจาก `company_settings` ต้องอ่านผ่าน `resolveTaxProfile()` ไม่ใช่ hardcode
   - แผน rollback ถ้าตัวเลขเพี้ยน (ต้องเทียบ old-vs-new ก่อน merge)
   - test ที่จะเพิ่มต้องครอบทั้ง 9 จุด ไม่ใช่แค่ 2-3 จุด
3. ผลลัพธ์: `Developer-Team/reports/PLAN-TAX-001-1b-review.md` → สรุป "อนุมัติให้ทำ 1b" หรือ "แก้แผนก่อน"

**ห้ามเริ่ม 1b ก่อนมีรายงานนี้** — 1b คือจุดที่ตัวเลขเงินจริงเปลี่ยนได้
