# Tax & Country Profile Specification (`tax-profile-spec.md`)

> **สถานะ:** DRAFT Spec (ยังไม่ลงมือแก้โค้ด) · **จัดทำโดย:** อัล (พี่สี่) · **วันที่:** 2026-12-10
> **กฎเหล็ก (No Guessing):** ห้ามเดาอัตราภาษี กฎปัดเศษ หรือรูปแบบรายงานทางกฎหมายของประเทศปลายทาง — ต้องได้รับเอกสารยืนยันจากลูกค้า/นักบัญชีประเทศนั้นก่อน implement เสมอ

---

## 1. ปัญหาปัจจุบันในโค้ดและเป้าหมายการออกแบบ

- **ปัญหาปัจจุบัน:** Logic ภาษีและบัญชีใน Core (เช่น `lib/journaling.ts`) ผูกติดกับบริบทไทย (VAT 7%, WHT, ภ.พ.30 / ภ.พ.36, สกุลเงิน `THB`, ผังบัญชีและข้อความภาษาไทย)
- **เป้าหมาย:**
  1. แยก **Country & Tax Profile** ออกมาเป็นโครงสร้างที่ปรับตั้งค่าได้ตาม `company_id`
  2. **TH-Main Freeze:** ให้ `TH` Profile เป็นค่า default เดิม เพื่อไม่ให้กระทบพฤติกรรมของลูกค้าไทยที่ใช้งานอยู่แม้แต่นิดเดียว
  3. รองรับ **ลูกค้าต่างประเทศทุกประเทศ (`INTL`)** (โดยมีลาวเป็นกรณีศึกษาแรก) แบบ pluggable ไม่ต้องเขียน `if (country === 'LA')` กระจายทั่วโค้ด

---

## 2. โครงสร้างข้อมูลที่เสนอ (`CountryProfile` & `TaxProfile`)

### 2.1 ระดับ Configuration / Database
ผูก `country_profile_code` (เช่น `'TH'`, `'LA'`, `'KH'`, `'VN'`) กับ `companies` หรือ `company_settings`:

```ts
export interface CountryProfile {
  code: string;               // 'TH' | 'LA' | ... (ISO 3166-1 alpha-2)
  defaultLocale: string;      // 'th-TH' | 'lo-LA' | 'en-US'
  supportedLocales: string[];
  currency: {
    code: string;             // 'THB' | 'LAK' | 'USD'
    symbol: string;           // '฿' | '₭' | '$'
    decimalPlaces: number;    // เช่น THB = 2, LAK = 0 หรือ 2 (ยืนยันตามกติกาจริง)
    roundingMode: 'HALF_UP' | 'HALF_EVEN' | 'FLOOR';
  };
  tax: TaxProfile;
}

export interface TaxProfile {
  profileId: string;          // เช่น 'TH_VAT_7', 'LA_VAT_TBD'
  vatEnabled: boolean;
  defaultVatRate: number;     // เช่น 0.07 (TH); ประเทศอื่นต้องใส่จากค่าที่ยืนยันแล้ว
  defaultPricingMode: 'VAT_INCLUDED' | 'VAT_EXCLUDED' | 'NO_VAT';
  whtEnabled: boolean;        // ประเทศปลายทางมีภาษีหัก ณ ที่จ่ายหรือไม่
  whtRules?: WhtRule[];       // กติกาแยกตามประเทศ
  invoiceNumberFormat: string;
  taxReportTemplates: string[]; // เช่น ['PP30', 'PND53'] สำหรับ TH; ประเทศอื่นตามกฎหมายจริง
}
```

---

## 3. การแยก Tax Engine ออกจาก Business Logic (`lib/journaling.ts`)

แทนที่จะ hardcode สูตร VAT 7% หรือชื่อบัญชีไทยใน `lib/journaling.ts` ให้แยกผ่าน Interface:

1. **`TaxCalculator`:** รับ `(amount, pricingMode, taxProfile)` → คืนค่า `{ netAmount, taxAmount, grossAmount }` ตาม `decimalPlaces` และ `roundingMode` ของประเทศนั้น
2. **`JournalMapper`:** ดึงรหัสผังบัญชี (COA mapping) จาก `company_settings` ของประเทศนั้น แทนการ hardcode เลขบัญชีหรือคำอธิบายภาษาไทย
3. **`TaxReportAdapter`:** แยกตัวสร้างรายงานภาษีตาม `taxReportTemplates` (เช่น `TH` ใช้ adapter ภ.พ.30/ภ.พ.36; ประเทศอื่นใช้ adapter เฉพาะของประเทศนั้นโดยไม่ปะปนกัน)

---

## 4. ขอบเขตการแปลภาษา (UI Localization / i18n)

- แยกข้อความหน้าจอ POS, ใบเสร็จ, และรายงานออกจากโค้ดเป็นไฟล์ dictionary (`locales/th.json`, `locales/en.json`, `locales/lo.json` ฯลฯ)
- ใบเสร็จหน้าร้านต้องรองรับการพิมพ์อักษรของประเทศปลายทาง (เช่น UTF-8 font สำหรับภาษาลาวใน PDF / Thermal Printer ESC/POS) — ต้องทดสอบกับเครื่องพิมพ์จริงก่อนส่งมอบ

---

## 5. รายการที่ต้องให้ลูกค้า/นักบัญชีปลายทางยืนยัน (Pre-Implementation Checklist)

ห้ามเริ่มเขียนโค้ด `LA` (หรือประเทศอื่น) จนกว่าจะได้คำตอบที่เป็นลายลักษณ์อักษรครบ 6 ข้อนี้:
1. อัตรา VAT มาตรฐาน และอัตราพิเศษ/สินค้ายกเว้น (ถ้ามี)
2. วิธีคำนวณภาษี (รวมในราคา / แยกนอกราคา) และกฎการปัดเศษทศนิยมของสกุลเงิน
3. มีระบบภาษีหัก ณ ที่จ่าย (WHT) หรือไม่ และอัตรา/เงื่อนไขเป็นอย่างไร
4. ข้อมูลบังคับบนใบกำกับภาษี / ใบเสร็จรับเงิน (Tax ID, รูปแบบเลขที่เอกสาร, ภาษา)
5. รูปแบบรายงานภาษีรายเดือน/รายปีที่ต้องส่งสรรพากรประเทศนั้น
6. การรองรับหลายสกุลเงิน (เช่น ขายสกุลเงินท้องถิ่นอย่างเดียว หรือรับเงินตราต่างประเทศร่วมด้วย)
