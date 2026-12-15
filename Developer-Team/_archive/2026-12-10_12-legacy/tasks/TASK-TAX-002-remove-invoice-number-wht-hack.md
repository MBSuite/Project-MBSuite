# TASK-TAX-002 — ถอดฮาร์ดโค้ดเลขใบแจ้งหนี้ออกจาก WHT 50 ทวิ

**ที่มา:** ฌอนตรวจงาน 2026-12-11 เจอเองใน `app/invoices/wht50/[id]/page.tsx:49`
**ผู้รับผิดชอบ:** Iceman (หนึ่งงานเดียว) · **ผู้ตรวจ:** ฌอน
**Repo:** `00-PRODUCTS/Micro-Business-Suite` เท่านั้น · **สถานะ:** READY (พี่ฆังสั่งเปิดงาน 2026-12-11)

---

## 1. ปัญหา

```ts
const whtAmount = data.invoice.invoice_number === "INV26-002" ? 0 : netAmount * 0.03;
```

2 ปัญหาในบรรทัดเดียว:

1. **ยกเว้นภาษีด้วยเลขเอกสารจริง** — `INV26-002` ถูกฝังในโค้ด production (พี่ฆังยืนยันว่า **ไม่ได้สั่งยกเว้น**)
2. **อัตรา 3% ฮาร์ดโค้ด** — ไม่ผ่าน `TaxProfile` ที่เพิ่งทำเสร็จใน TAX-001 (ผิดเจตนาของ 1b)

หลักฐานการค้นทั้ง repo: ไม่มี magic string อื่น (`grep '"INV[0-9]\|=== "INV\|=== "QT'` = เจอจุดนี้จุดเดียว)

## 2. สิ่งที่ต้องทำ

1. **ลบ branch ตามเลขเอกสารออกทั้งหมด** — ห้ามแทนด้วยรายการเลขอื่น ไม่ว่าจะกี่ใบ
2. **อ่านอัตราจาก profile ของบริษัทนั้น**:
   - ขยาย query ใน `getInvoiceData()` ให้ดึง `withholding_tax_rate` (และถ้ามี `withholding_rules`/`country_code` ใช้ได้) จาก `company_settings` ของ `companyId`
   - `resolveTaxProfile(settings)` → ใช้อัตรา WHT จาก profile (TH default = `TH_TAX_PROFILE.withholding.defaultRatePercent`)
3. **คำนวณผ่าน helper ที่ test ได้** — เพิ่มใน `lib/tax.ts`:
   ```ts
   export function calculateWithholdingAmount(netAmount: number, profile: ResolvedTaxProfile): number
   ```
   - ปัดเป็นสตางค์ (ตามกติกา TAX-001: 2 ตำแหน่ง)
   - ถ้า profile บอกอัตรา 0 → คืน 0 (กรณีนั้นถูกต้องตามข้อมูล ไม่ใช่ตามเลขเอกสาร)
4. **หน้าเอกสารต้องไม่เปลี่ยนรูปแบบ** — เปลี่ยนเฉพาะตัวเลข WHT ที่ถูกต้อง

## 3. ห้ามทำ

- ห้ามแก้ schema / เพิ่มคอลัมน์ / แตะ DB (ถ้าต้องรองรับ "ยกเว้นเฉพาะใบ" จริงในอนาคต → เป็น task แยกที่ต้องอนุมัติ + prod migration)
- ห้ามเปลี่ยนเลข/รูปแบบเอกสาร, VAT, ยอดสุทธิ, หรือฟิลด์อื่นในหน้า WHT 50
- ห้าม push / deploy / แตะ `.env*` / secret
- ห้ามกวาดไปแก้ hardcode นอกขอบเขต (invoices new/edit `vatRate: 7`, payments, fb) — คนละงาน รอหลัง 17/12

## 4. เกณฑ์ตรวจรับ

1. `grep -rn "INV26-002"` ทั้ง repo (ยกเว้น `node_modules`, `.next`, `.git`) = **0**
2. `grep -n "0.03\|3 / 100" app/invoices/wht50/` = **0**
3. `calculateWithholdingAmount` มี unit test: `1000 → 30`, `1234.56 → 37.04`, `0 → 0`, อัตรา 0 จาก profile → `0`
4. หน้า `/invoices/wht50/[id]` ยังเรนเดอร์ได้ (typecheck ผ่าน) และยอด WHT ตรงกับ profile
5. `pnpm typecheck` · `pnpm lint` (0 errors) · `pnpm test` ผ่าน
6. รายงานระบุ: ก่อน/หลังของใบที่เคยเข้าเงื่อนไข (ตอนนี้จะกลายเป็น 3%) + ยืนยันว่าใบอื่นไม่เปลี่ยน

## 5. หมายเหตุถึง Dev (อ่านก่อนเริ่ม)

- ใบ `INV26-002` จะ **เปลี่ยนยอด WHT จาก 0 → 3%** หลังแก้ — นี่คือผลที่พี่ฆังยืนยันแล้วว่าถูก (ไม่มีการยกเว้นที่ตั้งใจ)
- ถ้าเจอว่าใบนั้นเป็นลูกค้าที่ถูกหัก ณ ที่จ่ายจริง 0 จริง ๆ → **หยุดและรายงาน** อย่าฝืนใส่ 3%
- ถ้า `company_settings.withholding_tax_rate` เป็น `null` ทุกแถว → ใช้ TH default และระบุในรายงาน

## 6. Rollback

`git revert <commit>` — ไม่มี DB rollback เพราะไม่แตะ schema/ข้อมูล
