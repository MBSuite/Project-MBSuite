# TASK-TAX-003 — เก็บ hardcoded WHT 3% ที่เหลือ (หลัง Seaglass ตรวจ + ฌอนยืนยันบรรทัดจริง)

**ที่มา:** `Developer-Team/reports/SEAGLASS-003-regression-check.md` F1–F5 → ฌอนเปิดบรรทัดจริงตรวจซ้ำทุกข้อ (ตรง ยกเว้นเลขบรรทัดคลาด 1–3)
**ผู้รับผิดชอบ:** Iceman (P1) → Flint (P2–P3) · **ผู้ตรวจ:** ฌอน
**Repo:** `00-PRODUCTS/Micro-Business-Suite` · **สถานะ:** READY (2026-12-11)

---

## 1. ปัญหาจริงที่ยืนยันแล้ว

### P1 — บั๊กเงิน (ต้องแก้ก่อน 17/12)

| # | ที่ | โค้ดจริง | ผิดยังไง |
|---|---|---|---|
| F2 | `app/expenses/[id]/wht53/page.tsx:101-102` | `const whtRate = Number(expense.wht_rate \|\| 3);` | `wht_rate = 0` → กลายเป็น **3%** (`\|\|` กิน 0) · และไม่เคยอ่าน `company_settings.withholding_tax_rate` (query บรรทัด 29-33 ขาดคอลัมน์นั้น) |
| F3 | `app/api/recurring/generate/route.ts:134` | `const whtRate = Number(row.wht_rate \|\| 3) / 100;` | เหมือนกัน: 0 → 3% · ไม่ใช้ profile บริษัท · และ label `' \| Auto: Recurring WHT 3%'` (บรรทัด 156) ฮาร์ดโค้ดแม้อัตราจริงไม่ใช่ 3 |

### P2 — UI แสดงความจริงผิด

| # | ที่ | โค้ดจริง | ผิดยังไง |
|---|---|---|---|
| F1 | `app/expenses/page.tsx:111,196` | `wht_rate: "3"` | ค่าเริ่มต้นฟอร์มไม่มาจาก company profile (ทั้งที่ `taxProfile` ถูกโหลดที่บรรทัด 149-164 แล้ว) |
| F1b | `app/expenses/page.tsx:590` | `WHT หัก (3%)` | ป้ายตายตัว แม้ผู้ใช้เปลี่ยนอัตรา |
| F5 | `components/SettingsClient.tsx:49` | `?? TH_TAX_PROFILE...defaultRatePercent ?? ''` | รับได้ (เป็นค่าเริ่มต้น) แต่ห้ามบันทึกทับโดยที่ผู้ใช้ไม่ได้ตั้งใจ |

### P3 — ข้อความ AI

| # | ที่ | ปัญหา |
|---|---|---|
| F4 | `app/api/ai/accounting/route.ts:66-71` | prompt สั่ง AI ว่า "WHT ... ให้ใช้ **3%** เสมอ" — ทั้งที่บริษัทอาจตั้งอัตราอื่น |

> ค่าคงที่ `TH_TAX_PROFILE.withholding.defaultRatePercent = 3` (`lib/tax.ts:96`) **ไม่ใช่ปัญหา** — เป็นค่าเริ่มต้นประเทศ เก็บไว้

## 2. สิ่งที่ต้องทำ (ตามลำดับ)

1. **P1-a** `wht53/page.tsx`: เปลี่ยน `||` → `??`, เพิ่ม `withholding_tax_rate` ใน query, ใช้ `resolveTaxProfile(...)` + `calculateWithholdingAmount()` (มีแล้วจาก TAX-002)
2. **P1-b** `recurring/generate/route.ts`: เปลี่ยน `||` → `??`, อ่าน profile ของบริษัท, label ใช้ `whtRate` จริง (ไม่ใช่ `3%` ตายตัว)
3. **P2** `expenses/page.tsx`: ค่าเริ่มต้น `wht_rate` และป้าย `WHT หัก (x%)` มาจาก `taxProfile`
4. **P3** `ai/accounting/route.ts`: ใส่ค่าอัตราจริงจาก profile ลงใน prompt แทน `3%`

## 3. ห้ามทำ

- ห้ามแก้ schema / migration / แตะ DB
- ห้ามเปลี่ยนรูปแบบเอกสาร (WHT 50 / WHT 53) หรือยอด VAT
- ห้ามแก้ `invoices/new`, `payments/new`, `vouchers/new` (เป็นตัวเลือกให้ผู้ใช้ = ไม่ใช่ hardcode) — Seaglass ระบุว่าไม่ใช่ปัญหา และฌอนยืนยัน
- ห้าม push / แตะ `.env*` / secret

## 4. เกณฑ์ตรวจรับ

1. `grep -rn "wht_rate || 3\|withholding.*|| 3" app/` = **0**
2. Unit test: `wht_rate = 0` → WHT = **0** (ไม่ใช่ 3%) ทั้ง WHT53 และ recurring · เพิ่มใน `tests/taxProfile.test.ts`
3. `grep -n "3%" app/expenses/page.tsx app/api/recurring/generate/route.ts app/api/ai/accounting/route.ts` = เหลือเฉพาะข้อความที่มาจากค่าจริง/คำอธิบาย
4. `pnpm typecheck` · `pnpm lint` (0 errors) · `pnpm test` ผ่าน
5. รายงาน before/after ต่อข้อ + path:line + ระบุว่าบริษัทที่ไม่ได้ตั้งอัตรา (null) ยังได้ 3% จาก TH default

## 5. Rollback

`git revert <commit>` — ไม่แตะข้อมูล/schema
