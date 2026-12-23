# Billing / Price Consistency Audit (อ่านโค้ดอย่างเดียว)

> อัปเดต: 2026-12-15 (ทบทวนซ้ำหลังพี่ฆังระบุให้ยึด `00-PRODUCTS/MBSuite.Dev` เป็นปัจจุบันล่าสุด) · **ตรวจซ้ำโค้ด 2026-12-16** (ดูบันทึก §5 ท้ายไฟล์)  
> ระดับหลักฐาน: `LOCAL/MOCK` (อ่านไฟล์ในเครื่อง, ไม่ได้คลิก UI, ไม่แตะ prod, ไม่แตะ secret)  
> วัตถุประสงค์: ตรวจว่าราคาที่โชว์/ราคาที่ออก license/ข้อความชำระเงิน สอดคล้องกันหรือไม่ ก่อนไปคุย Genesis 17/12
>
> **อัปเดต 2026-12-23:** เว็บจริง `https://mbsuite.vercel.app/` แสดงชุดราคา A แล้ว (Core 490 … Bundle 2,390/23,900) — ข้อสังเกต 16/12 เรื่อง "ยังไม่ commit/deploy" ปิดแล้ว; P-01/P-02 (ราคาใน Admin) ยังเป็นเรื่องแยกที่ต้องแก้ที่ Admin

---

## 1) แหล่งราคาที่พบ (4 จุด)

| # | แหล่ง | ไฟล์ | ตัวเลข | หมายเหตุจากโค้ด |
|---|---|---|---|---|
| A | หน้า Pricing ของเว็บขาย (**source ปัจจุบันล่าสุดตามที่พี่ฆังระบุ**) | `00-PRODUCTS/MBSuite.Dev/src/i18n/th.json` + `en.json` + `src/components/Pricing.tsx` + `PLAN/price.md` | Core 490/4,900 · Retail 390/3,900 · Rental 290/2,900 · Pharmacy 390/3,900 · Hotel 690/6,900 · F&B 490/4,900 · Service 290/2,900 · **Bundle 2,390 / 23,900** | ราคาใน `th` และ `en` ตรงกัน; `Pricing.tsx` อ่านจาก i18n ตัวเดียว; `PLAN/price.md` ระบุชัดว่า “recommended launch pricing / not configured across products' billing systems / confirm before accepting payment” → **ภายในหน้าเว็บสอดคล้องกัน และข้อความตรงกับความจริงเรื่อง manual confirm** ⚠️ **16/12: ชุดราคาใหม่นี้อยู่เฉพาะ working tree — `MBSuite.Dev` HEAD (`63b5013`, 04/12) ยังเป็นราคาเก่า (350/500/750) คือยังไม่ commit ไม่ต้องพูดว่า deployed แล้วจนกว่าจะ commit+deploy** |
| B | Admin — ตาราง tier สำหรับออก license | `00-PRODUCTS/Micro-Business-Admin/lib/types.ts` (`TIER_MATRIX`) และ `lib/license-pricing.ts` (`LICENSE_PRICE_BAHT`) | TRIAL 0 · STANDARD 299 · PROFESSIONAL 699 · ENTERPRISE 1,499 · AUDIT 0 | คอมเมนต์ระบุว่าเป็น "ราคาเริ่มต้นในฟอร์มออก license", ค่าจริงอยู่ที่ `companies.price_amount` |
| C | Admin — แพ็กเกจการตลาด (ตารางที่ 1) | `lib/types.ts` (`MARKETING_PACKAGES`) | Starter 350/3,500/9,900 · Professional **500**/4,900/14,900 · Complete Bundle 750/7,500/19,900 | คอมเมนต์: "ใช้แสดงผลเท่านั้น ห้ามเดา mapping เป็น Core tier" |
| D | Admin — แพ็กเกจการตลาด (ตารางที่ 2) | `lib/license-pricing.ts` (`MARKETING_PACKAGES_UI`) | Starter 350/3,500/9,900 · Professional **699**/4,900/14,900 · Complete Bundle 750/7,500/19,900 | คอมเมนต์เดียวกับ C แต่ **ตัวเลข monthly ของ Professional ไม่ตรงกัน (500 vs 699)** |

---

## 2) ผลตรวจ

### 2.1 สิ่งที่ตรงกัน (PASS)

- ราคาในหน้าเว็บภาษาไทย/อังกฤษตรงกันทุก-tier และ `Pricing.tsx` อ่านจาก i18n แหล่งเดียว → ไม่มีความคลาดเคลื่อนจากการ hardcode ซ้ำใน component
- ข้อความกำกับราคามีอยู่จริง: `"ราคาเป็นข้อเสนอแนะสำหรับแพ็กเกจเปิดตลาด โปรดยืนยันราคาและการเปิดใช้งานกับทีมก่อนชำระเงิน ไม่รวมฮาร์ดแวร์และ VAT 7% การสมัคร Subscription ไม่ใช่การโอนกรรมสิทธิ์ทรัพย์สินทางปัญญา"` (`th.json` → `pricing.notes.supportNote`) → **สอดคล้องกับคำพูดที่เสนอให้พี่ฆังใช้คุย**
- FAQ ก็ย้ำว่าไม่รวมฮาร์ดแวร์/VAT และ IP โอนเป็นข้อตกลงแยก (`th.json` ~630–631)
- `PLAN/price.md` (MBSuite.Dev) ระบุชัดว่า subscription price list ไม่ได้หมายถึงการโอน IP และต้องยืนยัน/align การชำระเงินก่อนรับเงินตามราคานี้ → สอดคล้องกับแนวทาง manual-confirm

### 2.2 ความไม่สอดคล้องที่ต้องเปิดเผย (FAIL / ต้องแก้หรือระบุเป็นความเสี่ยง)

| ID | รายการ | หลักฐาน | ระดับความรุนแรง |
|---|---|---|---|
| **P-01** | ราคา "แพ็กเกจการตลาด" ใน Admin (350/500/750 ต่อเดือน) **ไม่ตรง** กับราคาในหน้าเว็บ (290–690 ต่อระบบ, bundle 2,390) และชื่อแพ็กเกจก็คนละชุด (Starter/Professional/Complete Bundle vs รายระบบ/ครบชุด 7 ระบบ) | `lib/types.ts:129-153`, `lib/license-pricing.ts:23-29`, `th.json:425-563` | 🟠 Friction → อาจเป็น 🔴 ได้ถ้า Genesis ตีความว่าราคาใน Admin คือราคาขายจริง |
| **P-02** | ราคา Professional monthly **ขัดกันเองภายใน Admin**: 500 (`types.ts`) vs 699 (`license-pricing.ts`) | `lib/types.ts:142` vs `lib/license-pricing.ts:26` | 🟠 Friction |
| **P-03** | **ไม่มี checkout/ payment gateway แบบ self-serve** — ปุ่ม CTA พาไปหน้าลงทะเบียน (`/register`) ของแต่ละระบบ/LINE OA สำหรับ bundle; flow register ของ Core สร้าง `companies` แบบ `plan_type='TRIAL', max_users=2, subscription_status='Active', trial_end=+30 วัน` โดยไม่เก็บเงิน; การออก license ทำผ่าน Admin → bridge โดยมี `confirmed_by_human: true` | `Pricing.tsx` (CTA link), `th.json`/`en.json` (CTA), `Micro-Business-Suite/app/register/actions.ts:44-70`, `Micro-Business-Admin/lib/validation.ts` (`CoreIssueLicenseSchema`), `MBSuite.Dev/PLAN/price.md` | 🟠 ต้องพูดให้ชัดว่าเป็น **manual billing / manual activation** ไม่ใช่ subscription อัตโนมัติ |
| **P-04** | mapping ระหว่าง "แพ็กเกจการตลาด (3 ระดับ)" กับ Core tier **ยังไม่ยืนยัน** — โค้ดเขียนว่า "รอยืนยัน mapping" ใน UI และ `marketing_package_source` มีค่า `mapping_unconfirmed` | `LicenseTable.tsx:73`, `lib/types.ts` (`marketing_package_source`) | 🟠 Friction |
| **P-05** | License Authority โค้ดพร้อมแล้วทั้ง 6 โมดูล (ตรวจซ้ำ 16/12: ทุกโมดูลใช้ `MBA_LICENSE_VERIFY_URL` ใน `lib/license.ts` ไม่มี local fallback) — ประเด็นเดิม “FNB ค้างย้ายไป MBA” จาก `discuss.md` ไม่ตรงโค้ดปัจจุบัน; ที่ยังต้องทำคือยืนยัน env/config + พฤติกรรม verify บน deployed ต่อโมดูล และระบุในขอบเขตโอนว่าต้องรวม MBA | `lib/license.ts` ทุกโมดูล (FNB:55, Retail:49), Contracts README 2026-12-15 | 🟠 ต้องระบุในขอบเขตโอน (P0 owner decision) |

### 2.3 สิ่งที่ยังตรวจไม่ได้ด้วยการอ่านโค้ด

- หน้า-charge จริงใน deployment (ต้องคลิก UI ด้วย test account ที่ owner ยืนยัน) → **NO EVIDENCE** (ทำไม่ได้จากการเช็ก HTTP ผิวหน้า)
- ว่ามีใบแจ้งหนี้/ใบเสร็จที่ออกจากราคาผิดใน prod หรือไม่ → **NO EVIDENCE / ห้ามเดา**
- ความสอดคล้องของ `companies.price_amount` กับราคาที่โชว์ใน Admin ตอนนี้ → ตรวจ schema/ค่าบางส่วนได้แบบ read-only เฉพาะเมื่อยืนยัน target DB ว่าไม่ใช่ prod; **ห้ามรัน query ที่แตะข้อมูลธุรกิจจริงโดยไม่จำเป็น**

---

## 3) ข้อเสนอคำพูดสำหรับห้องประชุม (ใช้ได้ทันที)

> "อ้างอิงราคาล่าสุดจากหน้าเว็บ MBSuite.Dev (th/en ตรงกัน): Core 490/4,900, Retail 390/3,900, Rental 290/2,900, Pharmacy 390/3,900, Hotel 690/6,900, F&B 490/4,900, Service 290/2,900, Bundle 2,390/23,900 (บาท, ไม่รวมฮาร์ดแวร์/VAT) — แต่เป็น **ราคาแนะนำเปิดตลาด** และการออก license/เรียกเก็บจริงยังเป็นแบบ **ยืนยันกับทีมก่อนทุกเคส** (manual) ยังไม่มี checkout self-serve ในแอป ตารางราคาใน Admin เป็นค่าเริ่มต้นสำหรับฟอร์มออก license และมีบางจุดยังไม่ตรงกับหน้าเว็บ จึงต้องระบุเป็นรายการที่ต้องทำให้ตรงก่อนส่งมอบ หรือเขียนข้อยกเว้นในสัญญา"

ห้ามพูดว่า: "ระบบ billing พร้อม/ตรงราคาทุกระบบแล้ว" — หลักฐานวันนี้ไม่รองรับ

---

## 4) หลักฐานอ้างอิง

- `00-PRODUCTS/MBSuite.Dev/src/components/Pricing.tsx`
- `00-PRODUCTS/MBSuite.Dev/src/i18n/th.json`, `en.json`
- `00-PRODUCTS/MBSuite.Dev/PLAN/price.md`
- `00-PRODUCTS/Micro-Business-Suite/app/register/actions.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/types.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/license-pricing.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/license-service.ts`
- `00-PRODUCTS/Micro-Business-Admin/components/license/LicenseTable.tsx`
- `00-PRODUCTS/Micro-Business-Admin/lib/validation.ts`
- `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md` (ความเห็นอัล/Cluade)

---

## 5) บันทึกตรวจซ้ำด้วยโค้ดจริง (2026-12-16)

- **P-01/P-02 ยังจริงตามโค้ด HEAD ปัจจุบัน:** Admin `lib/types.ts:142` Professional = 500/เดือน ขณะที่ `lib/license-pricing.ts:26` (`MARKETING_PACKAGES_UI`) = 699/เดือน; Core tier `PROFESSIONAL.price_baht` = 699 (`types.ts`) — commit `10102ad` (13/12) align เฉพาะบางจุด ไม่ได้รวม `MARKETING_PACKAGES` ใน `types.ts` · รัน `pnpm test` ใน Admin ซ้ำ 16/12 = 58/58 PASS ที่ HEAD `53c43b4` แต่ค่าขัดกันนี้ยังอยู่ในโค้ดตามบรรทัดข้างต้น
- **สถานะราคาเว็บใหม่:** ชุด 490/390/290/690 + bundle 2,390 (`Pricing.tsx`, `th.json`/`en.json`, `README.md:121`, `PLAN/price.md`) เป็น **working tree ที่ยังไม่ commit** ของ `MBSuite.Dev` (dirty 7 ไฟล์, HEAD `63b5013` ยังเป็นแพ็กเกจเก่า 350/500/750) — ข้อความ “ยืนยันราคาก่อนชำระ” ในเว็บสอดคล้องกับ manual-confirm จริง แต่ห้ามพูดว่าราคาใหม่ deployed/live จนกว่าจะ commit + deploy + ตรวจหน้าเว็บจริง
- **P-05 อัปเดต:** โค้ดทั้ง 6 โมดูลใช้ `MBA_LICENSE_VERIFY_URL` ใน `lib/license.ts` แล้ว (ไม่มี local fallback authority; เช่น FNB บรรทัด 55, Retail บรรทัด 49) — คำกล่าวเดิมว่า “FNB ค้างย้าย License Authority” จาก `discuss.md` ไม่ตรงโค้ดปัจจุบัน เหลือยืนยัน env/config และพฤติกรรม verify บน deployed ต่อโมดูลตอนส่งมอบ (ต้องรวม MBA ในขอบเขต)
- **P-03/P-04 ไม่เปลี่ยน**จากการตรวจรอบนี้ (ไม่มี checkout self-serve เพิ่มในโค้ด; mapping_unconfirmed ยังอยู่ตามโค้ดเดิม)
