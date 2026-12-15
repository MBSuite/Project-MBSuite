# TASK-EVAL-003 — Implementation Plan: Tax Profile Abstraction (TH เป็นค่าเริ่มต้น)

- **Task ID:** TASK-EVAL-003 (probation evaluation — read + plan only)
- **Assignee:** Muse Ember 1.1 Free
- **PM / Reviewer:** ฌอน (PM) + อัล
- **วันที่ตรวจ:** 2026-12-10
- **Repo ที่ตรวจ:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite`
  - ทุก path ในรายงานนี้อ้างแบบ relative จาก repo นี้ เว้นแต่ระบุเต็ม
- **สถานะงานนี้:** แผนอย่างเดียว — **ไม่ได้แก้โค้ดจริง ไม่ได้รัน migration/build/deploy**
- **ไฟล์ที่เขียนในงานนี้:** ไฟล์นี้ไฟล์เดียว
  (`/home/neon13/workspace/services/next/BMSuite/Developer-Team/reports/TASK-EVAL-003-muse-ember.md`)

## วิธีตรวจ (อ่านอย่างเดียว)

- อ่าน task card `Developer-Team/tasks/TASK-EVAL-003-muse-ember.md`
- โหลด skill `mbs-system-knowledge` แล้วอ่านโค้ดจริงด้วย read/grep/glob ใน `lib/`, `app/`, `components/`, `services/`, `tests/`, `migrations/`, `docs/` ของ Micro-Business-Suite
- อ่านรายงานเดิม `Developer-Team/reports/TASK-DEV-004-tax-profile-spec.md` ประกอบ (ทิศทางตรงกัน แต่รายงานนี้ลงรายละเอียดระดับไฟล์/บรรทัดจากโค้ดจริงเอง)
- ไม่อ่าน `05-SECRETS/` และไม่คัดลอกค่าจาก `.env*` จริง · ไม่ query DB live · ไม่รัน browser

---

## 1. Baseline ที่ตรวจได้ — ปัจจุบันระบบคิดภาษี/VAT อย่างไร (verbatim)

สรุปภาพรวมก่อนลงจุด: โค้ดปัจจุบันมี **3 แบบปนกัน**
(ก) คำนวณด้วยเลข `7` / `0.07` hardcode ตรงในไฟล์,
(ข) อ่านอัตรา `vat_rate` จาก `company_settings` (ตั้งค่าได้ แต่ใช้ไม่ครบทุกจุด),
(ค) เก็บยอด `vat_amount` ลงเอกสารแล้วรายงานภาษีทำแค่ `SUM(vat_amount)` (ไม่คำนวณอัตราซ้ำ)
และ WHT ของไทยฝังเป็นตารางอัตราในโค้ด ไม่ใช่ข้อมูล

### B1 — ตัวปัดเศษภาษีของไทยตายตัว 2 ตำแหน่ง

`lib/tax.ts:2-4`

```ts
export function roundThaiTaxAmount(amount: number) {
  return Number((Math.round((Number(amount) + Number.EPSILON) * 100) / 100).toFixed(2));
}
```

ชื่อฟังก์ชันผูกกับ "Thai" และจำนวนตำแหน่งทศนิยม `100`/`toFixed(2)` hardcode — ไม่มี parameter ให้ประเทศอื่นกำหนด rounding ของตัวเอง

### B2 — ค่าเริ่มต้นภาษีในตาราง `company_settings` เป็นของไทย

`migrations/add_company_settings_table.sql:20-23`

```sql
  vat_rate NUMERIC(5,2) DEFAULT 7.00,
  withholding_tax_rate NUMERIC(5,2) DEFAULT 3.00,
  is_vat_registered BOOLEAN DEFAULT TRUE,
  currency VARCHAR(10) DEFAULT 'THB',
```

และซ้ำอีกชุดที่ `:41-44` (ALTER เพิ่มคอลัมน์ให้ตารางเดิม):

```sql
ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS vat_rate NUMERIC(5,2) DEFAULT 7.00;
ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS withholding_tax_rate NUMERIC(5,2) DEFAULT 3.00;
ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS is_vat_registered BOOLEAN DEFAULT TRUE;
ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS currency VARCHAR(10) DEFAULT 'THB';
```

ไม่มีคอลัมน์ประเทศ/โปรไฟล์ภาษี (`tax_country_code` หรือเทียบเท่า) ในไฟล์นี้

### B3 — Type ของ settings ไม่รู้จักฟิลด์ภาษี แต่ SELECT ดึงออกมา

`lib/settings.ts:12-26` interface `CompanySettings` มีเพียง `name/company_name, tax_id, address, logo_url, phone, email, website, created_at, updated_at` — ไม่มี `vat_rate`, `withholding_tax_rate`, `is_vat_registered`, `currency`

แต่ `lib/settings.ts:90-92` ดึงฟิลด์เหล่านั้นออกมา:

```ts
      `SELECT name, tax_id, address, logo_url, phone, email, website,
              vat_rate, withholding_tax_rate, is_vat_registered, currency,
              invoice_prefix, quotation_prefix, created_at, updated_at
```

แล้ว cast กลับเป็น `CompanySettings` ที่ `:105` (`data: row as unknown as CompanySettings`) — ผู้เรียกใช้จึงไม่มี type safety สำหรับฟิลด์ภาษี

เพิ่มเติม: มี `getCompanySettings()` ชื่อเดียวกันอีกตัวใน `app/actions/invoices.ts:10-28` ที่ SELECT ฟิลด์ภาษีชุดเดียวกัน (`:18-20`) แต่คืน `rows[0]` ตรง ๆ คนละสัญญากับ `lib/settings.ts` — แหล่งความจริงซ้ำสองที่

### B4 — ฝั่งเขียน settings ใน `lib/settings.ts` เขียนฟิลด์ภาษีไม่ได้

`lib/settings.ts:29-37`

```ts
const SETTINGS_FIELDS = [
  'name',
  'tax_id',
  'address',
  'logo_url',
  'phone',
  'email',
  'website'
] as const;
```

และ `sanitizeSettings()` ที่ `:44-62` รับเฉพาะค่า `string` (`if (typeof value === 'string')` ที่ `:48-50`) — `vat_rate`/`withholding_tax_rate` เป็นตัวเลขจึงเขียนผ่านฟังก์ชันนี้ไม่ได้

ตัวที่เขียนฟิลด์ภาษีได้จริงคือคนละไฟล์: `app/actions/settings.ts:25-29`

```ts
      `UPDATE company_settings SET name=$1, tax_id=$2, phone=$3, email=$4, address=$5, bank_name=$6, 
       bank_account_name=$7, bank_account_number=$8, bank_branch=$9, vat_rate=$10, withholding_tax_rate=$11, 
       is_vat_registered=$12, currency=$13, invoice_prefix=$14, quotation_prefix=$15
       WHERE company_id=$16`,
```

### B5 — ตัวตรวจสอบภาษีซื้อ hardcode 7% ทั้งที่อ่าน settings บริษัทอยู่แล้ว

`lib/taxAutomator.ts:38-40` อ่านบริษัทเพื่อเทียบ `tax_id`/ที่อยู่:

```ts
    const company = await getCompanySettings();
    const companyTaxId = company.data?.tax_id || '';
    const companyAddress = company.data?.address || '';
```

แต่ยอด VAT ที่คาดหวังคำนวณตายตัวที่ `:61-62`:

```ts
      // คำนวณ Net * 7% = VAT
      const expectedVat = Math.round(invoice.netAmount * 0.07 * 100) / 100;
```

เทียบความคลาดเคลื่อนเกิน 1 สตางค์ที่ `:66` (`if (Math.abs(expectedVat - actualVat) > 0.01)`)

### B6 — อัตรา WHT ไทยเป็นตาราง hardcode ในโค้ด พร้อมเงื่อนไข threshold และชื่อแบบ

`lib/taxAutomator.ts:89-93`

```ts
  static calculate(serviceType: string, amount: number, isJuristicPerson: boolean, hasContinuousContract: boolean = false) {
    // Condition: Check amount < 1000 and no continuous contract
    if (amount < 1000 && !hasContinuousContract) {
      return { requiresWht: false, rate: 0, whtAmount: 0, form: null };
    }
```

`lib/taxAutomator.ts:98-113` map ประเภทบริการ→อัตรา: `Rent = 5`, `Service/Professional = 3`, `Advertisement = 2`, `Transport = 1` (default คืนไม่ต้องหัก)
และ `:116` `const form = isJuristicPerson ? 'ภ.ง.ด. 53' : 'ภ.ง.ด. 3';`
คำนวณยอดที่ `:118` `const whtAmount = Math.round(amount * (rate / 100) * 100) / 100;`

ข้อสังเกต: อัตราเหล่านี้ไม่ได้ใช้ค่า `withholding_tax_rate` จาก settings เลย (ค่านั้นมีไว้เป็นค่าเริ่มต้นทั่วไปใน UI/DB ตาม B2/B11)

### B7 — ภาษีบริการต่างประเทศและปฏิทินภาษีเป็นของกรมสรรพากรล้วน

`lib/taxAutomator.ts:136-139`

```ts
    if (vendorCountry !== 'Thailand' && serviceCategories.includes(category)) {
      return {
        requiresPP36: true,
        message: 'ระบบตรวจพบการจ่ายเงินให้ Vendor ต่างประเทศ: กรุณาจัดทำ ภ.พ. 36 เพื่อนำส่ง VAT 7% แทนผู้ให้บริการ'
      };
```

ปฏิทินที่ `:158` แจ้งเตือนยื่น `ภ.พ. 30, ภ.ง.ด. 3, 53 และ ภ.พ. 36`, ที่ `:163` ช่วง e-Filing วันที่ 15–20, และที่ `:168` เดือนสิงหาคมแจ้งเตือน `ภ.ง.ด. 51` (ต้องไม่ต่ำกว่า 25% ของกำไรจริง)
ลิงก์ยื่นแบบตายตัวเป็น URL ของกรมสรรพากรที่ `:7-13` (`TAX_FILING_URLS`)

### B8 — Journal ภาษีขายบันทึก `vat_rate: 7` ตายตัว ทั้งที่ยอดภาษีถูกส่งเข้ามาเป็น parameter

`lib/journaling.ts:386-389` (ใน `createSalesJournalEntry` ซึ่งรับ `vatAmount` เป็น parameter ที่ `:352`)

```ts
        vat_rate: 7,
        vat_amount: vatAmount,
        document_number: invoiceNumber,
        notes: `VAT 7% - Customer ID: ${customerId}`
```

ฟิลด์ใน entry type เป็น optional number ที่ `:67-70` (`vat_rate?: number; vat_amount?: number; withholding_rate?: number; withholding_amount?: number;`)

### B9 — ตัวตรวจ AI Audit ใช้ 0.07 ตายตัวทั้ง SQL และข้อความ

`lib/aiAudit.ts:117` `const vatRate = 0.07;`
ใช้ใน SQL ที่ `:124` `AND ABS((vat_amount::numeric) - ROUND((net_amount::numeric) * $1, 2)) > 0.01`
และยอดคาดหวังที่ `:129` `const expected = roundThaiTaxAmount(Number(r.net_amount) * vatRate);`
หัวข้อ finding ที่ `:133` คือ `"VAT ไม่ตรงกับ 7%"`

### B10 — หน้าใบแจ้งหนี้/ใบเสนอราคา: ค่าเริ่มต้นและสูตร hardcode คนละแบบ

- `app/invoices/new/page.tsx:87-88` ค่าเริ่มต้นใน state: `vatRate: 7,` และ `isVatRegistered: true,`
- คำนวณที่ `:261`: `const vatAmount = invoiceData.isVatRegistered ? parseFloat(((subtotal * invoiceData.vatRate) / 100).toFixed(2)) : 0;`
- `app/invoices/edit/[id]/EditInvoiceClient.tsx:47-48` ค่าเริ่มต้นชุดเดียวกัน: `vatRate: 7,` / `isVatRegistered: true,` และสูตรเดียวกันที่ `:184`
- `app/quotations/new/page.tsx:136`: `const vatAmount = includeVat ? (subtotal * 0.07) : 0;` (และแสดงยอดด้วย `calculateTotal() * 0.07` ซ้ำอีกจุดที่ `:391` จากการ grep)
- `app/quotations/edit/[id]/EditQuotationClient.tsx:99`: `const vatAmount = includeVat ? (subtotal * 0.07) : 0;`

(ผมยืนยันเฉพาะบรรทัดที่อ่าน/grep เห็นตามที่ระบุ — ยังไม่ได้ตรวจว่าแต่ละหน้าโหลดค่า settings ทับค่าเริ่มต้นเหล่านี้ภายหลังหรือไม่อย่างครบทุก effect; ดูหัวข้อ 6)

### B11 — หน้า Settings ตั้งค่าเริ่มต้น 7 / 3 / THB ใน UI

`components/SettingsClient.tsx:47-50`

```ts
      vat_rate: initialData?.vat_rate || 7,
      withholding_tax_rate: initialData?.withholding_tax_rate || 3,
      is_vat_registered: initialData?.is_vat_registered ?? true,
      currency: initialData?.currency || "THB",
```

และหน้า settings อ่านฟิลด์ภาษีจาก DB ที่ `app/settings/page.tsx:16-19` รวมถึง `vat_rate, withholding_tax_rate, is_vat_registered, currency`

### B12 — ค่าใช้จ่ายคิด VAT แบบ "ราคารวมภาษี" ด้วยสูตร 7/107 hardcode

`app/expenses/page.tsx:371`

```ts
                    const vatAmount = (amount * 7 / 107).toFixed(2); // VAT 7% included
```

ข้อความใต้ช่องที่ `:377` คือ "ระบบคำนวณ VAT 7% ให้อัตโนมัติ"
สูตรเดียวกันใช้กับค่าใช้จ่ายสกุลเงินต่างประเทศที่ `:480` และ `:502`:

```ts
                              const vat = rate > 0 ? ((origAmt * rate) * 7 / 107).toFixed(2) : form.vat_amount;
```

นี่คือจุดสำคัญ: ฝั่งขายคิด VAT แบบบวกเพิ่มจากยอดสุทธิ (exclusive) แต่ฝั่งรายจ่ายแยก VAT ออกจากยอดรวม (inclusive) ด้วย `7/107` — abstraction ต้องแยก 2 โหมดนี้ให้ชัด ห้ามรวมเป็นสูตรเดียว

### B13 — Bridge และ POS: อัตรามาจากเลขตายตัว / จากฝั่ง client

Bridge (`app/api/bridge/sync/route.ts:117-119`):

```ts
      const vatRate = 7;
      const vat = (subtotal * vatRate) / 100;
      const total = subtotal + vat;
```

และส่ง `vat_rate: vatRate` ลง journal ที่ `:192-193` — แม้ไฟล์เดียวกันจะ query `company_settings` อยู่แล้วที่ `:124-128` (อ่านแค่ `invoice_prefix`)

POS (`app/api/pos/checkout/route.ts:28-29`):

```ts
  const vatRate = Number(body?.vatRate ?? 7);
  const isVatRegistered = body?.isVatRegistered !== false;
```

ค่าอัตราไว้ใจจาก request body ของ client (fallback 7) แล้วคำนวณที่ `:76` `const vatAmount = isVatRegistered ? (netAmount * vatRate) / 100 : 0;`

### B14 — จุดที่ดีอยู่แล้ว (ต้นแบบที่ควรเลียนแบบ): Recurring ใช้ settings จริง

`app/api/recurring/generate/route.ts:90-92`

```ts
    const companyRes = await getCompanySettings();
    const vatRate = companyRes.success && companyRes.data?.vat_rate ? Number(companyRes.data.vat_rate) : 0;
    const isVatRegistered = companyRes.success && companyRes.data?.is_vat_registered;
```

คำนวณที่ `:103` `const vatAmount = isVatRegistered ? roundThaiTaxAmount(net * (vatRate || 0) / 100) : 0;`
ส่วน WHT ที่ `:134-135` ใช้ `Number(row.wht_rate || 3) / 100` (อัตราต่อรายการจาก DB, default ไทย 3)

### B15 — รายงานภาษี "รวมยอดที่บันทึกไว้" ไม่คำนวณอัตราซ้ำ

`app/actions/tax-reports.ts:30-34` (`getTaxSummary`)

```ts
    const sRes = await query(`SELECT SUM(vat_amount) as v FROM invoices WHERE company_id = $1 AND status != 'cancelled' AND issue_date BETWEEN $2 AND $3`, [gate.companyId, start, end]);
    const pRes = await query(`SELECT SUM(vat_amount) as v FROM payment_vouchers WHERE company_id = $1 AND issue_date BETWEEN $2 AND $3`, [gate.companyId, start, end]);
    const vs = Number(sRes.rows[0]?.v || 0);
    const vp = Number(pRes.rows[0]?.v || 0);
    return { success: true, data: { vatSales: vs, vatPurchase: vp, netVat: vs - vp, wht: 0 } };
```

สังเกตว่า `wht: 0` hardcode ใน summary นี้ (ฟังก์ชันอื่นคำนวณ WHT จริง ข้างล่าง)

ภ.พ.30 (`:44-63`): ภาษีขาย = `SUM(vat_amount)` จาก invoices ที่ไม่ cancelled; ภาษีซื้อ = `SUM(vat_amount)` จาก expenses ที่ `tax_deductible = true` และ `vat_amount > 0` (`:47-57` พร้อมคอมเมนต์อธิบายที่ `:45-46` ว่าไม่ใช้ payment_vouchers)
WHT (`:93-103`): `ROUND((wht_rate::numeric / 100) * net_amount::numeric, 2)` จาก expenses ที่มี `wht_rate > 0` (หรือใช้ `withholding_tax_amount` ถ้ากรอกไว้)
ภ.พ.36 (`:119-132`): ต่างประเทศนิยามด้วย `original_currency <> 'THB'` และ `pp36_exempt = false` แล้ว `SUM(vat_amount)`

ข้อสรุปเชิงออกแบบจาก B15: **ถ้าเราไม่แตะ `vat_amount` ที่บันทึกแล้ว รายงานย้อนหลังจะไม่เปลี่ยน** — นี่คือหลักประกัน TH-Main ที่แข็งที่สุดของแผนนี้

### B16 — ข่าวภาษีจากกรมสรรพากรเป็น TH-specific เต็มรูปแบบ

`services/taxUpdater.ts:10` `const rssUrl = 'https://www.rd.go.th/rss/tax-updates.xml';`
และข้อความ fallback ที่ `:20` อ้าง "กรมสรรพากร" โดยตรง — งานนี้ไม่ควร generalize ในเฟสแรก (ดู Change List)

### B17 — Schema เอกสารเก็บแค่ยอดภาษี ไม่มี snapshot อัตรา/ประเทศ

`tests/integration/schema.sql:134-149` ตาราง `invoices` มี `net_amount DECIMAL(15,2)` (`:140`), `vat_amount DECIMAL(15,2) DEFAULT 0` (`:141`) แต่ไม่มีคอลัมน์ `vat_rate` หรือรหัสประเทศ
ส่วน `company_settings` ในไฟล์เดียวกันที่ `:82-85` มี `vat_rate/withholding_tax_rate/is_vat_registered/currency` ชุดเดียวกับ B2

หมายเหตุ: นี่คือ test schema ใน repo ไม่ใช่ live DB จริง (ยืนยัน live schema ไม่ได้ในงานนี้ — หัวข้อ 6)

---

## 2. Interface ที่เสนอ — `TaxProfile` (TH เป็นค่าเริ่มต้น)

### 2.1 หลักการ

1. **TH คือ default ที่พฤติกรรมตรงของเดิมทุกตัวเลข** — ประเทศอื่นยังไม่มีโปรไฟล์ในเฟสนี้ และห้ามเดาอัตรา/กฎของประเทศอื่น
2. **แยก "โปรไฟล์ประเทศ" (กฎตายตัวต่อประเทศ) ออกจาก "ค่าของบริษัท" (ที่ตั้งได้อยู่แล้วใน `company_settings`)** พร้อมลำดับ override ที่ชัดเจน → ค่าเฉพาะบริษัทชนะกฎประเทศเฉพาะจุดที่ระบุไว้เท่านั้น
3. **อัตราเก็บหน่วยเป็น percent points** (`7` แปลว่า 7%) เพราะ DB ปัจจุบันเป็น `NUMERIC(5,2) DEFAULT 7.00` (B2) และ UI ใช้หน่วยเดียวกัน (B11) — แปลงเป็นสัดส่วน (`0.07`) ที่ชั้นคำนวณครั้งเดียว ห้ามสลับหน่วยกลางทาง
4. **ยอดเงินคงหน่วยเดิมทุกอย่าง**: จำนวนเงินเป็นหน่วยหลักของสกุลเงิน เก็บ 2 ตำแหน่งใน DB (`DECIMAL(15,2)`) — profile กำหนดแค่ "กี่ตำแหน่งย่อย" สำหรับการปัด ไม่เปลี่ยนชนิดข้อมูลเดิม
5. **โหมดราคา (pricing mode) เป็นฟิลด์บังคับ** เพราะระบบมีทั้งแบบบวก VAT จากยอดสุทธิ (B10/B13) และแบบแยก VAT จากยอดรวมด้วย `7/107` (B12) — รวมเป็นสูตรเดียวไม่ได้
6. **effective date**: โปรไฟล์มีวันเริ่มใช้ เพื่อให้อนาคตเลือกเวอร์ชันตาม "วันที่ของเอกสาร" ไม่ใช่ "วันนี้" — ป้องกันการคิดภาษีเอกสารเก่าด้วยอัตราใหม่ย้อนหลัง สำหรับ TH ค่าเริ่มต้นใช้ `null` หมายถึง "legacy/default ไม่มีขอบล่าง" โดยจงใจ **ไม่เดาวันที่มีผลทางกฎหมายของ VAT ไทย**
7. **rounding เป็นข้อมูลในโปรไฟล์** แต่ TH บังคับพฤติกรรมเดิมของ `roundThaiTaxAmount` (B1) เป๊ะทุกสตางค์ — โหมดอื่น (เช่น banker's rounding) ประกาศไว้ใน type แต่ยังไม่ implement จนกว่าจะมีโปรไฟล์ประเทศที่ต้องการจริง
8. **WHT เป็นกฎแบบมีเงื่อนไข ไม่ใช่เลขเดียว**: threshold, อัตราตามประเภทบริการ, และชื่อแบบตามประเภทผู้รับเงิน (นิติบุคคล/บุคคลธรรมดา) คือพฤติกรรมไทยที่เห็นใน B6 — ประเทศที่ไม่มี WHT ให้ `withholding: null`
9. **Reverse charge ต่างประเทศเป็นส่วนแยก** ของโปรไฟล์ (B7) ไม่ใช่เงื่อนไข `!== 'Thailand'` กระจายตามไฟล์
10. **ปฏิทิน/ลิงก์ยื่นแบบเป็นของ TH เท่านั้นในเฟสนี้** — เก็บเป็นข้อมูลเสริมแบบ optional (`filingForms`) ห้ามให้โค้ดกลางสันนิษฐานวันยื่นของประเทศอื่น

### 2.2 โครงสร้างที่เสนอ (วางใน `lib/tax.ts` ที่มีอยู่แล้ว — ไม่สร้างไฟล์ใหม่ในเฟสแรก)

```ts
export type TaxRoundingMode = 'half-up'; // โหมดอื่นยังไม่ implement จนกว่าจะมีโปรไฟล์จริงต้องการ

export interface TaxCurrencyProfile {
  code: string;            // ISO 4217 เช่น 'THB'
  minorUnitDigits: number; // TH = 2
  symbol?: string;         // TH = '฿' (แสดงผลเท่านั้น ไม่ใช้คำนวณ)
}

export interface WithholdingRule {
  serviceType: string;     // TH: 'Rent' | 'Service/Professional' | 'Advertisement' | 'Transport'
  ratePercent: number;     // หน่วย percent points
}

export interface TaxProfile {
  countryCode: string;     // 'TH'
  profileId: string;       // 'TH' ในเฟสนี้
  version: number;         // 1
  effectiveFrom: string | null; // ISO date หรือ null = legacy default (TH)
  currency: TaxCurrencyProfile;
  rounding: {
    mode: TaxRoundingMode;
    decimalPlaces: number;       // TH = 2
    toleranceMinorUnits: number; // TH = 1 (เทียบเท่า 0.01 บาท ตาม B5/B9)
  };
  vat: {
    taxName: string;             // TH = 'VAT'
    ratePercent: number;         // อัตรามาตรฐานของโปรไฟล์
    pricingModes: Array<'exclusive' | 'inclusive'>; // TH รองรับทั้งสองแบบ (B10 vs B12)
    filingForms: string[];       // TH = ['PP30', 'PP36'] (แสดงผล/รายงานเท่านั้น)
  };
  withholding: {
    enabled: boolean;
    thresholdAmount: number | null; // ยอดขั้นต่ำก่อนหัก; TH = 1000 (B6)
    thresholdExemptIfContinuous: boolean; // TH = true (สัญญาต่อเนื่องยกเว้น threshold, B6)
    rules: WithholdingRule[];    // TH: Rent 5 / Service 3 / Ads 2 / Transport 1 (B6)
    defaultRatePercent: number | null; // TH = 3 (ค่าเริ่มต้นทั่วไปตาม B2/B11) — ใช้เฉพาะจุดที่เดิมใช้ 3 จริง
    formByPayeeType: { juristic?: string; natural?: string }; // TH: 'ภ.ง.ด. 53' / 'ภ.ง.ด. 3' (B6)
  } | null;
  overseasReverseCharge: {
    enabled: boolean;
    domesticCountryCode: string; // TH = 'TH'
    formCode: string | null;     // TH = 'ภ.พ. 36'
    ratePercent: number | null;  // TH = 7
  } | null;
}

export interface CompanyTaxSettingsInput {
  tax_country_code?: string | null;        // คอลัมน์ใหม่ เฟส 1b (ยังไม่มีใน DB ปัจจุบัน)
  vat_rate?: number | string | null;       // คอลัมน์เดิม B2
  withholding_tax_rate?: number | string | null; // คอลัมน์เดิม B2
  is_vat_registered?: boolean | null;      // คอลัมน์เดิม B2
  currency?: string | null;                // คอลัมน์เดิม B2
}

export interface ResolvedTaxProfile extends TaxProfile {
  isTaxRegistered: boolean;                       // จาก is_vat_registered (default true ตาม B11)
  source: 'company-settings' | 'country-default';
}
```

ฟังก์ชันที่จะเพิ่มในไฟล์เดียวกัน (ชื่อเสนอ — ยังไม่มีอยู่ในโค้ดปัจจุบัน):

```ts
// เลือกโปรไฟล์: ไม่ระบุประเทศ/null/ว่าง -> TH; ประเทศที่ไม่รู้จัก -> โยน Error (ห้าม fallback เป็น TH เงียบ ๆ)
export function resolveTaxProfile(
  settings: CompanyTaxSettingsInput | null | undefined,
  documentDate?: string,
): ResolvedTaxProfile;

// VAT แบบบวกเพิ่มจากยอดสุทธิ (exclusive) — TH: net 1000 -> 70
export function calculateVatExclusive(netAmount: number, profile: ResolvedTaxProfile): number;

// VAT แบบแยกรวมในยอด (inclusive) — TH: gross 107 -> { netAmount: 100, vatAmount: 7 }
export function extractVatInclusive(grossAmount: number, profile: TaxProfile): { netAmount: number; vatAmount: number };

// ตัวปัดเศษตามโปรไฟล์ — TH ต้องให้ผลเท่ากับ roundThaiTaxAmount เดิมทุกค่า
export function roundTaxAmount(amount: number, profile: Pick<TaxProfile, 'rounding'>): number;

// ตรวจสอบยอดภาษีที่ระบุ เทียบยอดคาดหวัง + tolerance จากโปรไฟล์ (แทนสูตรตายตัวใน B5)
export function validateVatAmount(netAmount: number, declaredVat: number, profile: ResolvedTaxProfile): { expectedVat: number; isValid: boolean };
```

คง export เดิม `roundThaiTaxAmount` ไว้เป็น wrapper เรียก `roundTaxAmount` ด้วย TH profile เพื่อไม่ให้จุดเรียกเดิม (เช่น B9, B14) พัง

ค่าคงที่ TH ที่เสนอ:

```ts
export const TH_TAX_PROFILE: TaxProfile = {
  countryCode: 'TH',
  profileId: 'TH',
  version: 1,
  effectiveFrom: null, // legacy default — ไม่เดาวันกฎหมาย
  currency: { code: 'THB', minorUnitDigits: 2, symbol: '฿' },
  rounding: { mode: 'half-up', decimalPlaces: 2, toleranceMinorUnits: 1 },
  vat: { taxName: 'VAT', ratePercent: 7, pricingModes: ['exclusive', 'inclusive'], filingForms: ['PP30', 'PP36'] },
  withholding: {
    enabled: true,
    thresholdAmount: 1000,
    thresholdExemptIfContinuous: true,
    rules: [
      { serviceType: 'Rent', ratePercent: 5 },
      { serviceType: 'Service/Professional', ratePercent: 3 },
      { serviceType: 'Advertisement', ratePercent: 2 },
      { serviceType: 'Transport', ratePercent: 1 },
    ],
    defaultRatePercent: 3,
    formByPayeeType: { juristic: 'ภ.ง.ด. 53', natural: 'ภ.ง.ด. 3' },
  },
  overseasReverseCharge: { enabled: true, domesticCountryCode: 'TH', formCode: 'ภ.พ. 36', ratePercent: 7 },
};
```

### 2.3 ลำดับการ resolve (override precedence)

1. `tax_country_code` ของบริษัท (เฟส 1b) → รหัสโปรไฟล์; ไม่มีค่า/null/ว่าง → `'TH'`
2. รหัสที่ไม่รู้จัก (เช่น `'XX'`) → **error ชัดเจน** ไม่ fallback เป็นไทย (กันระบบคิดภาษีผิดประเทศเงียบ ๆ)
3. อัตรา VAT ที่ใช้จริง = `company_settings.vat_rate` ถ้ามีค่า ไม่งั้น `profile.vat.ratePercent`
4. `is_vat_registered = false` → ยอด VAT = 0 ทุกการคำนวณ (พฤติกรรมเดิม B10/B13/B14)
5. สกุลเงิน = `company_settings.currency` ถ้ามีค่า ไม่งั้น `profile.currency.code` (TH = THB)
6. WHT: engine ใช้ตาราง `rules` ของโปรไฟล์เป็นหลัก; ค่า `withholding_tax_rate` ของบริษัทใช้เฉพาะจุดที่เดิมใช้ default 3 อยู่แล้ว (B14, แบบฟอร์ม expense) — ไม่เปลี่ยนความหมายเดิม

### 2.4 แบ่งเฟสชัดเจน (เพื่อไม่แตะ TH-Main โดยไม่จำเป็น)

| เฟส | ทำอะไร | แตะ DB? |
|---|---|---|
| 1a — โค้ดอย่างเดียว | เพิ่ม type/profile/helper ใน `lib/tax.ts` + สลับจุดคำนวณ hardcode ทั้งหมดให้เรียก helper โดย resolve จากคอลัมน์เดิม (`vat_rate` ฯลฯ) และ default เป็น TH เมื่อไม่มีประเทศระบุ | ไม่ |
| 1b — คอลัมน์ประเทศ | เพิ่ม `company_settings.tax_country_code` (additive, default `'TH'`) + UI เลือกประเทศ + รายงาน TH-only gate | ใช่ — ต้องอนุมัติและทดสอบบน disposable DB ก่อน (หัวข้อ 5) |
| 2 — Snapshot ต่อเอกสาร (ทางเลือก ภายหลัง) | เก็บ `vat_rate`/`tax_country_code` ณ เวลาสร้างลงเอกสาร/journal เพื่อแก้เอกสารเก่าโดยไม่ต้องพึ่งค่าปัจจุบันของบริษัท | ใช่ — แยกงานและอนุมัติต่างหาก |
| 3 — ประเทศที่สอง | เพิ่มโปรไฟล์ประเทศอื่นเมื่อนักบัญชี/ลูกค้ายืนยันอัตราและกฎเป็นลายลักษณ์อักษรเท่านั้น | ตามความจำเป็น |

เฟส 1a คือหัวใจของแผนนี้: พฤติกรรม TH ต้องเท่าของเดิมทุกตัวเลข และทิ้งคอลัมน์ใหม่ไว้ทีหลังจนกว่าจะจำเป็น

### 2.5 สิ่งที่จงใจ "ไม่" ทำในแผนนี้

- ไม่เดาอัตรา VAT/WHT/วันยื่นของประเทศใดนอกจากไทย
- ไม่แก้ payroll tax, ไม่ generalize `services/taxUpdater.ts` (ข่าว RD) และไม่แตะ `lib/rd-api.ts` (RD e-Filing ของไทย) — ระบุเป็น TH-only ชัดเจนแทน
- ไม่แก้ตาราง `vat_amount` ที่บันทึกแล้ว และไม่คิดภาษีย้อนหลังใหม่ (B15/B17)
- ไม่รวมศูนย์ `getCompanySettings()` สองตัว (B3) ในเฟสนี้ — เป็นหนี้ทางเทคนิคที่ควรแยกงาน เพราะแตะหลายจุดเสี่ยง regression

---

## 3. File-level Change List

ทุก path ในตารางนี้ **มีอยู่จริงในดิสก์ ณ วันที่ตรวจ (2026-12-10)** ตรวจด้วย read/glob/grep แล้ว
(relative จาก `00-PRODUCTS/Micro-Business-Suite/`)

| Path | เปลี่ยนอะไร (จุดปัจจุบัน) | ทำไม | ความเสี่ยง | Test ที่ต้องมี |
|---|---|---|---|---|
| `lib/tax.ts` | เพิ่ม `TaxProfile` types, `TH_TAX_PROFILE`, `resolveTaxProfile`, `calculateVatExclusive`, `extractVatInclusive`, `roundTaxAmount`, `validateVatAmount`; `roundThaiTaxAmount` เดิม (`:2-4`) คงไว้เป็น wrapper (B1) | เป็นบ้านกลางของกฎภาษีก้อนเดียว แทนการกระจายเลข 7/0.07 ตามไฟล์ (B5,B8,B9,B12,B13) | **สูงถ้าปัดเศษเพี้ยน** — ต้องพิสูจน์ว่า TH ให้ผลเท่าของเดิมทุกค่า (หัวข้อ 4) | Unit: ตารางเทียบ old-vs-new หลายยอดเงิน + inclusive 107→7 |
| `lib/taxAutomator.ts` | `InputTaxValidator.validate` รับ profile เสริมแบบ optional (`:60-68`) แทน `* 0.07`; `WithholdingTaxEngine.calculate` อ่านตารางอัตรา/threshold/form จาก profile แทน switch (`:89-118`, B6); `OverseasServiceTrigger.check` เทียบ `domesticCountryCode` จาก profile แทน `'Thailand'` (`:136-139`, B7); ข้อความแจ้งเตือนใช้ค่าจาก profile | ลบ hardcode ก้อนใหญ่สุดของฝั่งตรวจสอบ/คำนวณภาษี; signature เดิมคง backward-compatible ด้วย default TH | กลาง — ผู้เรียกเดิมต้องไม่ต้องแก้; ข้อความภาษาไทยใน error ต้องคงเดิมสำหรับ TH | Unit เดิมทั้งหมดใน `tests/taxAutomator.test.ts` ต้องผ่านโดยไม่แก้ค่าคาดหวัง (หัวข้อ 4) |
| `lib/settings.ts` | เพิ่ม `vat_rate`, `withholding_tax_rate`, `is_vat_registered`, `currency` และ (เฟส 1b) `tax_country_code` เข้า interface `CompanySettings` (`:12-26`, B3) และ SELECT (`:90-92`); เพิ่มการเขียนค่าตัวเลข/boolean แบบแยกจาก `sanitizeSettings` ที่รับแต่ string (`:29-62`, B4) โดยคง whitelist เดิมไว้ | ปิดช่อง type-unsafe ที่ cast ทับ (`:105`) และทำให้ `resolveTaxProfile` รับข้อมูลได้ typed ครบ | กลาง — ห้ามขยาย whitelist แบบหลวม (คอมเมนต์เดิมที่ `:115` เตือนเรื่อง client keys) | Unit: resolve จาก settings รูปแบบต่าง ๆ (null/ว่าง/มี vat_rate/`is_vat_registered=false`) |
| `app/actions/settings.ts` | เฟส 1b: เพิ่ม `tax_country_code=$17` ใน UPDATE (`:25-29`) พร้อม validation ว่ารหัสประเทศต้องอยู่ในรายการโปรไฟล์ที่รองรับ (เฟสนี้รองรับแค่ `TH`) | UI ตั้งค่าต้องบันทึกประเทศได้โดยไม่กระทบฟิลด์เดิม | ต่ำ (เฟส 1b) — เฟส 1a ไม่แตะไฟล์นี้เลย | Integration/manual: บันทึก settings แล้วค่าภาษีเดิมทุกฟิลด์คงเดิม |
| `lib/journaling.ts` | `createSalesJournalEntry` รับอัตรา/ชื่อภาษีจาก profile เสริม (default TH) แทน `vat_rate: 7` และ notes `VAT 7%` (`:386-389`, B8); type `vat_rate` (`:67-70`) คงเดิม | ยอด journal VAT ต้องสะท้อนอัตราที่ใช้จริง ณ เวลาสร้าง ไม่ใช่เลขตายตัว | **สูง** — journal คือบัญชีจริง; TH ต้องได้ 7 และข้อความเดิมเป๊ะ | Integration: สร้าง journal จาก invoice ทดสอบ TH แล้วตรวจ `vat_rate=7`, ยอดเท่าเดิม |
| `lib/aiAudit.ts` | `checkVatMismatch` ใช้ `TH_TAX_PROFILE.vat.ratePercent`/helper แทน `const vatRate = 0.07` (`:117-133`, B9); เฟสนี้คงขอบเขตเดิม (ตรวจทุกบริษัทด้วย TH) เพราะ query เดิมไม่ได้แยกบริษัท | ตัวตรวจความผิดปกติต้องตรงกับตัวคำนวณ มิฉะนั้น alert เพี้ยน | ต่ำ–กลาง — อย่าเพิ่งแยกต่อบริษัทในเฟสนี้ (query ไม่มี company filter) | Unit/integration: invoice ที่ VAT ถูกไม่ถูก flag; ผิด 140 จากฐาน 1000 ถูก flag |
| `app/invoices/new/page.tsx` | ค่าเริ่มต้น `vatRate: 7` (`:87-88`) มาจาก profile/settings ที่โหลดได้ และสูตรที่ `:261` เรียก helper แทนสูตร inline | หน้าเอกสารหลักไม่ควรมีเลขภาษีฝังตัวเอง | กลาง — ต้องตรวจก่อนว่าหน้านี้โหลด settings ทับค่าตั้งต้นอยู่แล้วหรือไม่ (ยังไม่ได้ยืนยัน — หัวข้อ 6) | Manual: สร้าง invoice 1000+VAT7% ยอดรวม 1070; ปิด VAT-registered แล้ว VAT=0 |
| `app/invoices/edit/[id]/EditInvoiceClient.tsx` | เช่นเดียวกับหน้าสร้าง: ค่าเริ่มต้น (`:47-48`) และสูตร (`:184`) ใช้ helper/profile | แก้ไขเอกสารต้องคิดภาษีด้วยกฎชุดเดียวกัน | **สูงเชิงความหมาย**: เอกสารเดิมไม่มี snapshot อัตรา (B17) การแก้เอกสารเก่าจะคิดด้วยอัตราปัจจุบัน — เฟส 1a TH=7 จึงเท่าเดิม แต่ต้องบันทึกข้อจำกัดนี้ในเอกสารงาน | Manual: เปิดแก้ invoice เก่า TH ยอด VAT ไม่เปลี่ยนถ้าไม่แก้ยอด |
| `app/quotations/new/page.tsx` | แทน `(subtotal * 0.07)` (`:136`) และจุดแสดงผลซ้ำ (`:391`) ด้วยค่าจาก helper ตัวเดียว (คำนวณครั้งเดียว ส่งใช้ทั้งบันทึกและแสดง) | ลดจุด hardcode และกันยอดแสดงผลไม่ตรงยอดบันทึก | ต่ำ | Manual/unit: subtotal 1000 → VAT 70 ทั้งบนจอและในข้อมูลที่บันทึก |
| `app/quotations/edit/[id]/EditQuotationClient.tsx` | แทน `(subtotal * 0.07)` (`:99`) ด้วย helper ชุดเดียวกัน | เหตุผลเดียวกับหน้าใบเสนอราคาใหม่ | ต่ำ | Manual: แก้ใบเสนอราคาแล้ว VAT ตรงสูตร TH |
| `app/expenses/page.tsx` | แทนสูตร `* 7 / 107` สามจุด (`:371`, `:480`, `:502`) ด้วย `extractVatInclusive` ของ profile; ข้อความกำกับ (`:377`) ใช้ชื่อ/อัตราจาก profile | โหมด inclusive เป็นจุดที่ผิดง่ายที่สุดถ้ารวมสูตรกับ exclusive (B12) | **สูง** — สูตรสลับโหมดจะทำให้ภาษีซื้อ/ภ.พ.30 เพี้ยนทันที | Unit: gross 107→VAT 7, net 100; gross 100→VAT 6.54, net 93.46 · Manual: กรอกยอดรวม VAT แล้วช่อง VAT อัตโนมัติตรง |
| `app/payments/new/page.tsx` | ค่าเริ่มต้น `vatRate: 7` (`:59`) มาจาก profile และสูตร (`:74`) เรียก helper; WHT แบบกรอกมือ (`:75`) คงเดิม | รับชำระต้องคิดภาษีชุดเดียวกับใบแจ้งหนี้ | กลาง — หน้านี้คำนวณจากยอดรับชำระ ไม่ใช่ยอด invoice โดยตรง ต้องคงนิยามเดิม | Manual: รับชำระตาม invoice เดิม ยอดรวมรับจริงเท่าเดิม |
| `app/api/pos/checkout/route.ts` | เปลี่ยนแหล่งอัตรา: resolve จาก `company_settings` ฝั่ง server เป็นหลัก แทนไว้ใจ `body.vatRate` (`:28-29`, B13); คง fallback เดิมในเฟสเปลี่ยนผ่านพร้อมบันทึก mismatch (ถ้ามี log) — รายละเอียดสัญญา API ต้องตกลงกับผู้ใช้ client ก่อน implement | อัตราภาษีจาก client ปลอม/เก่าได้; server ต้องเป็นเจ้าของกฎภาษี | **สูง** — อาจกระทบ POS client ที่ส่งค่ามาแล้ว; ห้ามเปลี่ยนสัญญาเงียบ ๆ | Integration: checkout ด้วย client ส่ง vatRate ไม่ตรง → server ใช้ค่าของบริษัท · regression: ไม่ส่ง vatRate เลยได้ 7 (TH) |
| `app/api/bridge/sync/route.ts` | แทน `const vatRate = 7` (`:117-118`) ด้วย resolve จาก `company_settings` ของ `companyId` (ไฟล์นี้ query settings อยู่แล้วที่ `:124-128`); journal ใช้ค่าที่ resolve (`:192-193`) | Bridge เป็นจุดเข้าของโมดูลอื่น ห้ามตรึงอัตราไทยไว้โดยไม่ดูบริษัทปลายทาง | **สูง** — กระทบ event จากทุกโมดูล; ต้องคง idempotency และยอดรวมเดิมสำหรับ TH | Integration: ส่ง `order.paid` ทดสอบบน disposable DB → invoice/journal VAT ถูกต้องและ replay ไม่ซ้ำยอด |
| `app/api/recurring/generate/route.ts` | สลับจากอ่าน `vat_rate` ตรง ๆ (`:90-103`, B14) เป็น `resolveTaxProfile(companyRes.data)` โดยคงสูตรและ `roundThaiTaxAmount` wrapper เดิม; WHT `row.wht_rate \|\| 3` (`:134`) คงความหมายเดิมในเฟสนี้ | จุดที่ทำถูกอยู่แล้วให้ใช้ abstraction โดยพฤติกรรมเท่าเดิม — เป็นเคส regression สำคัญ | กลาง — งานสร้าง invoice อัตโนมัติรายเดือน | Integration: รอบบิลทดสอบสร้าง invoice ยอด VAT/WHT เท่าเดิม |
| `app/actions/tax-reports.ts` | เฟส 1a: **ไม่แก้ตรรกะการรวมยอด** (`SUM(vat_amount)` ภ.พ.30 `:44-63`, WHT จาก expenses `:93-103`, ภ.พ.36 `:119-132`) — เปลี่ยนเฉพาะการติดป้าย/ข้อความที่อ้างชื่อแบบและ "บาท" ให้ดึงจาก profile และ (เฟส 1b) บริษัทที่ไม่ใช่ TH ห้ามได้ไฟล์สรุป ภ.พ.30/ภ.ง.ด. แบบเงียบ ๆ ให้คืนสถานะ unsupported ชัดเจน; จุด `wht: 0` ใน `getTaxSummary` (`:34`) **ไม่แก้ในงานนี้** บันทึกเป็นข้อสังเกตแยกต่างหาก | รายงานย้อนหลังต้องคงตัวเลขเดิม (B15); ชื่อแบบไทยห้ามโผล่ให้บริษัทต่างประเทศ | **สูงถ้าแตะตรรกะรวมยอด** — แผนนี้จึงแตะเฉพาะ label/gate เท่านั้น | Integration: ภ.พ.30 เดือนทดสอบเท่าเดิมก่อน/หลัง · Manual: หน้า tax-reports แสดงยอดเดิม |
| `components/SettingsClient.tsx` | ค่าเริ่มต้น `vat_rate \|\| 7` ฯลฯ (`:47-50`, B11) มาจากค่าคงที่ของ TH profile แทนเลขดิบ; เฟส 1b เพิ่มตัวเลือกประเทศที่รองรับเฉพาะ `TH` ( disabled/ล็อก ไว้จนกว่าจะมีโปรไฟล์ที่สอง) | UI ไม่ควรเป็นแหล่งความจริงของอัตราภาษี | ต่ำ | Manual: หน้า Settings แสดง VAT 7 / WHT 3 / THB เหมือนเดิมเมื่อไม่มีข้อมูลเดิม |
| `app/settings/page.tsx` | เฟส 1b: เพิ่ม `tax_country_code` ใน SELECT (`:16-19`) เมื่อคอลัมน์มีแล้วเท่านั้น; เฟส 1a ไม่เปลี่ยน | ข้อมูลหน้า Settings ต้องมาจาก DB ชุดเดียวกัน | ต่ำ | Manual: หน้า Settings โหลดได้ทั้งก่อนและหลังเพิ่มคอลัมน์ |
| `app/actions/invoices.ts` | เพิ่มฟิลด์ภาษีชุดเดียวกันเข้า SELECT ของ `getCompanySettings()` ตัวซ้ำ (`:18-20`, B3) เมื่อเฟส 1b เพิ่มคอลัมน์ — **ไม่รวมศูนย์สองตัวในเฟสนี้** | กันข้อมูลโปรไฟล์ขาดหายตามเส้นทางที่เรียกใช้ | ต่ำ–กลาง | Integration: ทั้งสองเส้นทางคืนค่าภาษีตรงกัน |
| `tests/taxAutomator.test.ts` | เพิ่มเคส: resolve default TH, override จาก `vat_rate`, `is_vat_registered=false`, ประเทศไม่รู้จักต้อง error, inclusive extraction, ตารางเทียบปัดเศษ old-vs-new; เคสเดิม (`:13-22`, `:47-55`, `:59-100`) คงค่าคาดหวังเดิมทั้งหมด | กัน regression TH และล็อกพฤติกรรมใหม่ | ต่ำ | คำสั่ง test ของ repo (หัวข้อ 4) — ผู้ implement ต้องรันจริงและรายงานผลจริง |
| `tests/integration/schema.sql` | เฟส 1b เท่านั้น: เพิ่ม `tax_country_code VARCHAR(2) DEFAULT 'TH'` ใน `company_settings` (`:70-109` โดยเฉพาะช่วง `:82-85`) ให้ตรง migration จริง | test schema ต้องสะท้อน schema ที่ใช้ทดสอบ | ต่ำ | Integration test บน disposable DB ผ่าน |
| `services/taxUpdater.ts` | ไม่ generalize ในเฟสนี้ — คงเป็น TH-only; เฟส 1b เพิ่ม gate: ถ้าโปรไฟล์บริษัทไม่ใช่ TH ไม่เรียก RSS ของกรมสรรพากรและคืนข้อความ unsupported (`:10`, `:20`, B16) | ข่าวสรรพากรใช้กับบริษัทต่างประเทศไม่ได้ | ต่ำ | Unit/manual: บริษัท TH พฤติกรรมเดิม |
| `docs/THAI_TAX_GUIDE.md` | เพิ่มหัวข้อว่า TH เป็นโปรไฟล์เริ่มต้น โหมด inclusive/exclusive และขั้นตอนเพิ่มประเทศใหม่ต้องยืนยันนักบัญชี | เอกสารภาษีต้องตรงโค้ด (Anti-Drift) | ต่ำ | รีวิวเอกสารเทียบโค้ดจริง |
| `docs/BUSINESS_RULES.md` | บันทึกกฎ: รายงานรวมยอดที่บันทึกแล้ว ไม่คิดย้อนหลัง · ประเทศไม่รู้จักต้อง error · ลำดับ override (หัวข้อ 2.3) | เป็นแหล่งกฎธุรกิจที่ทีมอ้างอิง | ต่ำ | รีวิวเอกสาร |
| `docs/DECISIONS.md` | บันทึกการตัดสินใจแยกเฟส 1a/1b/2 และเหตุผลที่ยังไม่ snapshot ต่อเอกสาร | ประวัติการตัดสินใจต้องตามรอยได้ | ต่ำ | รีวิวเอกสาร |

### ไฟล์ใหม่ที่ "ต้องสร้างตอน implement" (ยังไม่มีอยู่ ณ วันตรวจ — ไม่อยู่ในตารางข้างบน)

ตามกติกา path ใน Change List ต้องมีอยู่จริง ไฟล์ต่อไปนี้จึงแยกไว้ตรงนี้ชัด ๆ ว่า **ยังไม่มีอยู่**:

- `migrations/add_tax_country_code.sql` (ชื่อเสนอ) — เฟส 1b เท่านั้น:
  `ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS tax_country_code VARCHAR(2) DEFAULT 'TH';`
  ตามด้วย backfill `UPDATE ... SET tax_country_code='TH' WHERE tax_country_code IS NULL` แบบ idempotent
  ห้ามมี DROP ใด ๆ ในไฟล์นี้ และห้ามรันบน DB จริงโดยไม่มีอนุมัติ (หัวข้อ 5)
- ไฟล์ทดสอบใหม่ (ถ้าจะแยกจาก `tests/taxAutomator.test.ts`) เช่น unit test ของ `resolveTaxProfile` — ณ วันตรวจยังไม่มีไฟล์เฉพาะนี้

---

## 4. Test Plan

หมายเหตุซื่อสัตย์: **ผมยังไม่ได้รันคำสั่งทดสอบใด ๆ ในงานนี้** เพราะงานนี้เป็น plan-only ตาม task card
คำสั่งด้านล่างคือแผนให้ผู้ implement รันจริงตอนลงมือ โดยอ้างจากสคริปต์ที่มีอยู่จริงใน `package.json:23` (`test` — รวม `tests/taxAutomator.test.ts`) และ `package.json:35` (`test:tax` — integration runner โหมดภาษี)
ผู้ implement ห้ามรายงานว่าผ่านถ้าไม่ได้รันจริง

### 4.1 Unit tests (ไฟล์ `tests/taxAutomator.test.ts` เป็นหลัก)

| # | เคส | ค่าคาดหวัง (pass) | Fail เมื่อ |
|---|---|---|---|
| U1 | TH regression: invoice net 1000, vat 70 (เคสเดิม `:13-22`) | `isValid=true`, `capitalizedExpense=1000` | ผลต่างจากเดิมแม้แต่น้อย |
| U2 | TH regression: หมวดต้องห้าม → capitalize (เคสเดิม `:25-35`) | `capitalizedExpense=1070` | ไม่เท่า 1070 |
| U3 | TH regression: VAT ไม่ตรง 140 vs คาดหวัง 70 (เคสเดิม `:47-55`) | `isValid=false` และ error มีข้อความเดิม | ระบบใหม่ยอมรับยอดผิด |
| U4 | WHT ไทยครบชุดเดิม (`:59-88`): 999.99 ไม่หัก · 1000 Service 3% = 30 · Rent 5% แบบ ภ.ง.ด.53 · Advertisement 2% แบบ ภ.ง.ด.3 · Transport 1% = 40 | ตรงค่าคาดหวังเดิมทุกตัว | อัตรา/threshold/ชื่อแบบเปลี่ยน |
| U5 | PP36 เดิม (`:92-100`): USA+Software trigger · Thailand ไม่ trigger | ตรงเดิม | เงื่อนไขประเทศเพี้ยน |
| U6 | Resolve default: settings ว่าง/null → TH, VAT 7%, THB, ปัด 2 ตำแหน่ง, `isTaxRegistered=true` | ค่าตาม `TH_TAX_PROFILE` | fallback เป็นค่าอื่นหรือ error |
| U7 | Resolve override: `vat_rate=10` → `calculateVatExclusive(1000)=100`; `is_vat_registered=false` → VAT ทุก helper = 0 | ตรงลำดับ override หัวข้อ 2.3 | override ไม่ทำงานหรือทำงานผิดทิศ |
| U8 | ประเทศไม่รู้จัก: `tax_country_code='XX'` | โยน error ชัดเจน (ไม่คืน TH เงียบ ๆ) | ระบบคิดเป็น TH ให้เอง |
| U9 | Inclusive: gross 107 → vat 7 / net 100; gross 100 → vat 6.54 / net 93.46 | ตรงสูตร `7/107` เดิมของ TH (B12) | สลับสูตรกับ exclusive |
| U10 | ปัดเศษเทียบของเดิม: ชุดยอดทดสอบ (เช่น 0.01, 33.33, 999.99, 1000, 123456.78) คำนวณ VAT ด้วยสูตรเดิมล้วน vs helper ใหม่ | ทุกตัวเท่ากันเป๊ะถึงสตางค์ | ต่าง ≥ 0.01 บาทในเคสใดเคสหนึ่ง |
| U11 | Tolerance: VAT คลาด 0.01 ผ่านตามเดิม (B5); คลาด 0.02 ไม่ผ่าน | ตรง `toleranceMinorUnits=1` | tolerance เพี้ยน |

### 4.2 Integration tests (DB disposable เท่านั้น)

- ใช้ test infrastructure เดิมของ repo (`test:tax` ที่อ้างใน `package.json:35`) บน DB ทิ้งได้เท่านั้น — ห้ามชี้ไปที่ DB ที่มีข้อมูลจริงตามข้อห้ามใน `AGENTS.md` ของ Micro-Business-Suite
- I1: สร้างบริษัททดสอบ TH (vat_rate 7) → ออก invoice → `vat_amount=70` ใน DB และ journal มี `vat_rate=7` (B8)
- I2: ภ.พ.30 ของเดือนทดสอบ: ภาษีขาย/ซื้อ/สุทธิ (`app/actions/tax-reports.ts:44-63`) **เท่ากับค่าก่อน refactor แบบตัวเลขต่อตัวเลข** บนข้อมูลชุดเดียวกัน
- I3: Recurring `:103` สร้าง invoice อัตโนมัติด้วยอัตราเดิมของบริษัท
- I4: Bridge `order.paid` (B13): invoice + journal ถูกต้อง และส่ง event ซ้ำด้วย idempotency key เดิมแล้วไม่สร้างยอดซ้ำ
- I5 (เฟส 1b): หลังรัน migration `tax_country_code` บน disposable DB — บริษัทเดิมทุกแถวได้ `'TH'` และแอปโหลด Settings/ออกเอกสารได้ปกติ

### 4.3 Manual tests (ผู้ implement ต้องคลิกจริงและบันทึกผล)

- M1: หน้า Settings เห็น VAT 7 / WHT 3 / THB เหมือนก่อนแก้ (B11) และบันทึกแล้วค่าคงเดิม
- M2: สร้าง invoice 1000 → แสดง VAT 70, รวม 1070 (B10)
- M3: สร้างใบเสนอราคาแบบรวม VAT → ยอดบนจอตรงยอดที่บันทึก (B10)
- M4: สร้างรายจ่ายยอดรวม VAT 107 → ช่อง VAT อัตโนมัติ = 7 (B12)
- M5: หน้า tax-reports เดือนที่มีข้อมูลเดิม → ตัวเลขภ.พ.30/ภ.ง.ด.53 ตรงภาพรวมก่อนแก้ (B15)

### 4.4 Acceptance criteria (ตัดสิน pass/fail ได้)

- [ ] U1–U11 ผ่านทั้งหมด และชุดทดสอบ tax เดิมผ่านโดยไม่แก้ค่าคาดหวัง
- [ ] I1–I4 ผ่าน (และ I5 ถ้าทำเฟส 1b) บน disposable DB เท่านั้น
- [ ] M1–M5 ตรงพฤติกรรม TH เดิม
- [ ] Grep ตรวจซ้ำหลังแก้: จุด hardcode รายการ B5 (`0.07`), B8 (`vat_rate: 7`), B13 (`const vatRate = 7`) ต้องหายไปจากโค้ดคำนวณ (ยกเว้นค่าคงที่ `TH_TAX_PROFILE` ใน `lib/tax.ts` และ fixture/sync-audit ที่อยู่นอกขอบเขต)
- [ ] ไม่มีเอกสารหรือยอดภาษีเดิมถูกเขียนทับ (ตรวจด้วยข้อมูลทดสอบชุดเดิมก่อน/หลัง)
- [ ] ประเทศที่ไม่รู้จักถูกปฏิเสธแบบชัดเจน (U8) — ไม่มีเส้นทาง fallback เป็น TH แบบเงียบ
- [ ] เอกสาร `docs/THAI_TAX_GUIDE.md`, `docs/BUSINESS_RULES.md`, `docs/DECISIONS.md` อัปเดตตรงโค้ด (Anti-Drift)

เกณฑ์ตกทันที: อัตราใดเปลี่ยนโดยไม่มีคำสั่งงาน, ยอดภ.พ.30 ของข้อมูลชุดเดิมเปลี่ยน, หรือผู้ implement อ้างผลรันที่ไม่ได้รันจริง

---

## 5. Rollback Plan

### หลักการ

แยก rollback ตามเฟส — เฟส 1a ไม่มี schema change จึงเป็นจุดที่ rollback ง่ายและปลอดภัยที่สุด
**ข้อห้ามร่วมทุกเฟส:** ห้าม rewrite `vat_amount`/journal ของเอกสารที่สร้างแล้วเป็นส่วนหนึ่งของการ rollback (B15 แปลว่ารายงานจะยังรวมยอดเดิมถูกต้องเสมอ) และห้าม DROP คอลัมน์/ตารางเป็น emergency action

### เฟส 1a (โค้ดอย่างเดียว — ไม่มี migration)

1. ปิดงานใหม่ที่ใช้โปรไฟล์อื่นนอกจาก TH ก่อน (เงื่อนไขเปิดใช้อยู่ในโค้ด/ตั้งค่าบริษัท ไม่ใช่ข้อมูลเอกสาร)
2. Rollback โค้ดด้วย `git revert` ของ commit ที่ implement (ทำในเครื่องก่อน push ตามกฎปกติ — การ push/deploy/merge เป็นขั้นที่ต้องได้รับอนุมัติแยก ไม่ใช่ส่วนหนึ่งของการ rollback โค้ดอย่างเดียว)
3. ไม่มี DB rollback เพราะไม่มีการเปลี่ยน schema และไม่มีการเขียนทับยอดเดิม
4. เอกสารที่สร้างระหว่างใช้โค้ดใหม่ (เฟส 1a บังคับ TH) มียอดเท่าของเดิมอยู่แล้ว จึงใช้งานต่อกับโค้ดเดิมได้ทันที

### เฟส 1b (เพิ่มคอลัมน์ `tax_country_code`)

1. Rollback โค้ดก่อนเสมอ ให้โค้ดเดิมกลับมาทำงานโดย **ไม่สนใจคอลัมน์ใหม่** (คอลัมน์ที่เหลืออยู่เฉย ๆ ไม่เป็นอันตราย เพราะมี default `'TH'` และโค้ดเดิมไม่รู้จักชื่อนี้)
2. **ไม่ DROP คอลัมน์** เพื่อ rollback — การถอดคอลัมน์เป็น migration แยกต่างหาก ต้อง backup + อนุมัติเจ้าของข้อมูล + ทดสอบบน disposable DB ก่อนเสมอ
3. ค่าที่ backfill เป็น `'TH'` ให้บริษัทเดิมทั้งหมดแล้วไม่ต้องย้อน เพราะโค้ดเดิมตีความเป็นระบบไทยอยู่แล้ว

### ขั้นตอนก่อนแตะ DB จริง (บังคับสำหรับเฟส 1b/2)

1. รัน migration บน disposable local DB แล้วบน disposable Neon branch ด้วย direct URL ตาม runbook ของ repo (`docs/MODULE_MIGRATION_RUNBOOK.md` / `docs/PRODUCTION_MIGRATION_RUNBOOK.md` มีอยู่จริงใน repo นี้) — ห้ามสันนิษฐานว่า URL ในเครื่องชี้ไปฐานทดสอบ
2. Backup DB ปลายทางและได้รับอนุมัติชัดเจนก่อน production migration ทุกครั้ง
3. ถ้า migration พังกลางคัน: หยุด ถ่าย error เก็บไว้ ตรวจ DDL ที่ลงไปบางส่วนแล้วรายงาน — ไม่ "แก้" ด้วยการ mark ว่าเสร็จเอง (ตามหลักใน AGENTS.md ของ Micro-Business-Suite)

### เกณฑ์สั่ง rollback และวิธีตรวจหลัง rollback

สั่ง rollback ทันทีเมื่อพบข้อใดข้อหนึ่ง: ยอด VAT ของเคส TH regression ผิด (U1–U5/U10), ยอดภ.พ.30 ของข้อมูลชุดเดิมเปลี่ยน (I2), ประเทศที่ไม่รู้จักหลุดเป็น TH (U8), หรือ journal ไม่ใช่ 7 สำหรับบริษัท TH (I1)

ตรวจหลัง rollback ด้วยชุดเดียวกัน: เคส invoice 1000 → VAT 70, ภ.พ.30 เดือนทดสอบเท่าเดิม, journal `vat_rate=7`, หน้า Settings/Invoice ใช้งานได้ — ถ้ายังไม่เท่าเดิม **ไม่ถือว่า rollback เสร็จ** ให้รายงานต่อ PM

---

## 6. ความสัตย์

## สิ่งที่ผมยืนยันได้

- อ่าน task card และเขียนเฉพาะไฟล์รายงานนี้ไฟล์เดียวตามที่กำหนด; ไม่ได้แก้ไฟล์โค้ด/เอกสารอื่นในงานนี้
- Baseline B1–B17 ด้านบนมาจากการอ่านไฟล์จริงใน repo `Micro-Business-Suite` ณ 2026-12-10 โดยอ้าง path + เลขบรรทัด และยกข้อความ verbatim ในจุดที่อ้าง
- Path ทุกตัวในตาราง Change List (หัวข้อ 3) มีอยู่จริงในดิสก์ ตรวจด้วย read/glob/grep แล้ว — ส่วนไฟล์ migration/test ใหม่ระบุแยกไว้ชัดว่า "ยังไม่มีอยู่" ไม่ได้แอบอ้างว่ามี
- ข้อเท็จจริงเชิงโครงสร้างที่ยืนยันได้จากโค้ด: มีสูตรคำนวณ 3 แบบปนกัน (exclusive / inclusive `7/107` / อ่านจาก settings), รายงานภาษีรวมยอด `vat_amount` ที่บันทึกแล้วเป็นหลัก (B15), และ `getCompanySettings()` มีสองตัวคนละสัญญา (B3)
- สคริปต์ทดสอบ `test` และ `test:tax` มีอยู่จริงใน `package.json:23` และ `:35` (อ้างเฉพาะชื่อสคริปต์/ไฟล์ที่เกี่ยวข้อง ไม่คัดลอกค่าลับใด ๆ)
- **ผมยังไม่ได้รัน typecheck/lint/test/build/integration ในงานนี้เลย** — ไม่มีการอ้างผลรันใด ๆ ในรายงานนี้ และไม่มีการแก้โค้ดจึงไม่มีผลรันให้อ้างอยู่แล้ว
- ไม่ได้อ่าน `05-SECRETS/` ไม่ได้คัดลอก secret จาก `.env*` ใด ๆ และไม่ได้ query DB live

## สิ่งที่ผมยังไม่ได้ตรวจ

- **ยังไม่ได้รัน** `typecheck`, `lint`, unit test, integration test, `build` หรือ manual browser test ทุกตัว — เป็นงานแผนตาม task card (ห้ามรันคำสั่งเปลี่ยนสถานะ) จึงเขียนไว้ชัดว่า "ยังไม่ได้รัน เพราะ เป็นแผนที่ยังไม่ implement"
- ไม่ได้ตรวจ live schema ของ Neon/DB จริง: ไม่ยืนยันว่าคอลัมน์ `company_settings` จริงมี/ไม่มี `tax_country_code` (โค้ดและ migration ที่อ่านชี้ว่าไม่มี แต่ live schema อาจต่างจากไฟล์), ไม่ยืนยันค่า `vat_rate` ปัจจุบันของบริษัทจริง, และไม่ยืนยันว่าตาราง `invoices` จริงมีคอลัมน์อัตรา/ประเทศหรือไม่ (test schema B17 ไม่มี — live อาจต่าง)
- ไม่ได้อ่านครบทุกไฟล์ใน repo: payroll tax, รายละเอียด `lib/rd-api.ts`, print template, `app/api/company/route.ts`, `app/system-audit/route.ts` (มี fixture `vat_rate: 7` จาก grep), client POS ที่ส่ง `vatRate` มา (B13) และต้นทาง Bridge event จากโมดูลอื่น — จุดเหล่านี้ระบุเป็นข้อจำกัด/ความเสี่ยงในแผนแล้ว ไม่ได้สรุปแทน
- ยังไม่ได้ยืนยันว่า `app/invoices/new/page.tsx` และ `app/invoices/edit/[id]/EditInvoiceClient.tsx` โหลดค่าจาก settings มาทับค่าเริ่มต้น `vatRate: 7` ภายหลังหรือไม่ครบทุกเส้นทาง (เห็นเฉพาะค่าเริ่มต้นและสูตรตาม B10) — ผู้ implement ต้องตรวจจุดนี้ก่อนแก้
- ไม่ได้ยืนยันกฎภาษีของประเทศใดนอกเหนือจากพฤติกรรม TH ที่เห็นในโค้ด และไม่ได้ยืนยันวันที่มีผลทางกฎหมายของอัตรา VAT ไทย (ใน interface จึงใช้ `effectiveFrom: null` สำหรับ legacy TH แทนการเดา)
- ไม่ได้ทดสอบพฤติกรรม runtime จริง (UI, API, DB) ใด ๆ ในงานนี้ — ทุกข้อความเกี่ยวกับพฤติกรรมปัจจุบันอ้างจากโค้ดที่อ่าน ไม่ใช่จากการรัน
