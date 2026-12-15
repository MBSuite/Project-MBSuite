# TASK-TAX-004 — VAT ในหน้าชำระเงิน/ใบแจ้งหนี้ต้องมาจากโปรไฟล์บริษัท (ปิด leftover ของ Nemotron-001)

**ที่มา:** `Developer-Team/reports/NEMOTRON-001-tax-hardcode-digest.md` (4 จุดที่ Nemotron ยืนยัน) + `AUDIT-2026-12-11-while-away.md` §4.2
**ผู้รับผิดชอบ:** ฌอน (แก้เอง — งานเล็ก 4 จุด) · **ผู้ตรวจ:** Seaglass/Nemotron รอบถัดไป
**Repo:** `00-PRODUCTS/Micro-Business-Suite`
**สถานะ:** **DONE (local, ไม่ push)** — 2026-12-11 · commit `fd5e60a`

---

## 1. ปัญหาจริง (ยืนยันบรรทัดจริงก่อนแก้)

| # | ที่ (ก่อนแก้) | โค้ด | ผลกระทบ |
|---|---|---|---|
| 1 | `app/payments/new/page.tsx:59` | `vatRate: 7`, `isVatRegistered: true` | บริษัทที่ไม่ได้จด VAT หรือตั้งอัตราอื่น ยังเห็น/คำนวณ 7% |
| 2 | `app/invoices/new/page.tsx:87` | `vatRate: 7`, `isVatRegistered: true` | ใบแจ้งหนี้ใหม่ออก VAT ผิดจากโปรไฟล์ |
| 3 | `app/invoices/edit/[id]/EditInvoiceClient.tsx:47` | `vatRate: 7` | แก้ไขใบเก่าแล้วบันทึกทับด้วย 7% แม้บริษัทตั้งอัตราอื่น |
| 4 | `app/fb/page.tsx:197` | ป้าย `VAT 7%` | แสดงอัตราที่ระบบไม่ได้ยืนยัน (ออเดอร์เก็บเฉพาะยอด VAT) |

**ไม่แตะ:** `lib/tax.ts` `TH_TAX_PROFILE` (7%/3%) — เป็นค่าเริ่มต้นประเทศ ไม่ใช่ hardcode ผิด

---

## 2. สิ่งที่ทำ

1. ทั้ง 3 หน้าเรียก `getCompanySettings()` → `resolveTaxProfile(...)` แล้วตั้ง `vatRate` + `isVatRegistered` จากโปรไฟล์
2. ค่าเริ่มต้นก่อนโหลด = `resolveTaxProfile(null).vat.ratePercent` (TH = 7%) — ไม่มี literal `7` เหลือ
3. ป้ายในหน้าชำระเงินใช้ `VAT ({taxProfile.vat.ratePercent}%)` (ค่าเดียวกับที่คำนวณจริง)
4. ป้ายสรุปออเดอร์ FNB เปลี่ยนเป็น `VAT` (ไม่กล่าวอ้าง 7%) เพราะตาราง orders ไม่เก็บ rate
5. ถ้าโหลด settings ไม่ได้ → ใช้ TH default + `console.error` (ไม่ทำให้หน้าพัง)

---

## 3. เกณฑ์ตรวจรับ

- [x] `grep -rn "vatRate: 7" app/` = 0
- [x] `grep -rn "VAT 7%" app/` = 0 (เหลือแต่ข้อความใน comment `app/recurring/page.tsx`)
- [x] `pnpm typecheck` EXIT 0
- [x] `pnpm lint` 0 errors
- [x] `pnpm test` ผ่าน (mjs 79 pass / 0 fail, ts 51 pass)
- [x] ไม่แตะ DB/env/สูตรคำนวณใน `lib/tax.ts`

---

## 4. หลักฐาน
- commit `fd5e60a` — `fix(tax): derive VAT rate/registration from company tax profile on payment and invoice screens` (4 ไฟล์)
- ไฟล์ที่แก้: `app/payments/new/page.tsx`, `app/invoices/new/page.tsx`, `app/invoices/edit/[id]/EditInvoiceClient.tsx`, `app/fb/page.tsx`

---

## 5. ยังค้าง (ไม่ใช่ของ task นี้)
- **UI click-check**: ต้องมีคนกดจริงบน deploy เพื่อยืนยันว่าผู้ใช้เห็นอัตราตรงกับที่ตั้งค่า (อัล/พี่ฆัง — Final Gate)
- หน้า `app/fb` ยังไม่มี field `vat_rate` ในออเดอร์ — ถ้าต้องการแสดง % จริง ต้องเพิ่มคอลัมน์ (งาน DB แยก)
