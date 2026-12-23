# Audit Context — Micro-Business-Pharmacy · 2026-12-21

> ใช้เป็นบริบทตั้งต้นเวลาสานงาน audit ต่อ (ห้ามเดา: ยืนยันสถานะล่าสุดด้วยการคลิก/ทดสอบทุกครั้ง)

## ระบบ
- แอป: Micro-Business-Pharmacy (โมดูลร้านขายยา) — repo `Micro-Business-Pharmacy`
- URL: https://micro-business-pharmacy.vercel.app
- สภาพแวดล้อม: deployed
- บัญชีทดสอบ: **ใช้ได้จริงคือร้าน `RLC626H` (`qa.recheck.20261221@example.com`, portal owner)** · บัญชีเดิม `RYTZ5YJ` / `RLJ8Z49` และชุด TEST-DATA-MASTER (`RPCDAAX`) ตอบ 401 บน deployment นี้ (ยืนยันซ้ำ 2026-12-21, ดู SITEMAP §9.1)

## ขอบเขตที่ตรวจแล้ว
19 route patterns · ภาพ 19/19 + mobile · UX acceptance · security review 30 API routes ตอนตรวจ (ปัจจุบัน 32)

## Findings (สถานะล่าสุด)
| PHARM-21-01 staff sidebar legal | ✅ มีครบ (code) |
| PHARM-21-02 owner nav | ✅ `8771175` |
| PHARM-21-03 prescriptions ~4s | 🟠 platform |
| PHARM-21-04 reports sidebar | ✅ `8771175` |
| upload size/magic | ✅ |
| rate limit shared | ❌ |

## สิ่งที่แก้แล้วในรอบนี้
`8771175`, `52c84aa`, legal/manifest commits

## ยังเปิดอยู่ / ยังไม่ได้ตรวจ
shared rate limit · contrast · slow pages

## ข้อมูลในระบบตอนตรวจ
production หลังรีเซ็ตไม่มีข้อมูล · ร้าน `RLC626H` สมัครผ่าน `/register` ระหว่างตรวจ

## ไฟล์อ้างอิง
ไฟล์ทั้งหมดอยู่ในโฟลเดอร์นี้: `Developer-Team/qa-audit/AUDIT-Micro-Business-Pharmacy/` (`Micro-Business-Pharmacy-SITEMAP.md`, `Micro-Business-Pharmacy-SECURITY-REVIEW.md`, `Micro-Business-Pharmacy-UX-ACCEPTANCE.md`, `Micro-Business-Pharmacy-MOBILE-AUDIT.md`, `AUDIT.md`) · repository: `00-PRODUCTS/Micro-Business-Pharmacy`

---

## ผลตรวจซ้ำ 2026-12-23 (ยืนยันบน deployed + code ที่ HEAD)

> ตรวจด้วย browser จริงบน production (ร้าน RLC626H) และอ่าน source ที่ HEAD ของ repo นี้ · read-only ไม่แก้โค้ด

| รายการ | หลักฐาน | สถานะ |
|---|---|---|
| Terms / Privacy / Help ใน staff sidebar | nav จริงมีครบ 3 | ✅ แก้แล้ว |
| `/staff/reports` ใน sidebar | nav จริงมี | ✅ แก้แล้ว |
| Owner dashboard มีลิงก์ Terms/Privacy/Help | หน้า `/owner/dashboard` มีครบ | ✅ แก้แล้ว |
| Upload จำกัด 4MB + magic bytes | ทดสอบสด: 400 / 413 / 400 | ✅ แก้แล้ว |
| Terms มีหัวข้อทรัพย์สินทางปัญญา + คืนเงิน | หน้า `/terms` มีหัวข้อ 10 และ 11 | ✅ แก้แล้ว |
| Privacy: ชื่อนิติบุคคลจริง + ช่องทาง DPO | หน้า `/privacy` มีหัวข้อ 10 "ติดต่อผู้ควบคุมข้อมูล / DPO" | ✅ แก้แล้ว |
| Help: ช่องทางติดต่อ + ฟอร์มสนับสนุน | หน้า `/help` มีอีเมล grids@microtronic.biz + ฟอร์มส่งข้อความ | ✅ แก้แล้ว (FAQ ยังมี 3 ข้อ) |
| `/legal` ใน sidebar | code มี (`components/staff/shell.tsx:33`) แต่ nav บน deployed **ไม่มี** | ⚠️ ยังไม่ deploy |
| Reports toolbar บนมือถือ | outer row มี `flex-wrap` แต่ inner toolbar `flex items-center gap-2` กว้าง 459px ไม่ wrap → ยังถูกตัดที่ 375/320 | ❌ ยังไม่แก้จริง |
| Contrast ข้อความรอง | สียังเป็น `#6d8270` (4.14 บนขาว / 3.77 บน `#eff6f4`) | ❌ ยังไม่แก้ |
| ตาราง dashboard scroll region | `overflow-x-auto` ไม่มี `tabindex/role/aria-label` (live ตรวจไม่ได้เพราะร้านว่าง) | ❌ ยังไม่แก้ |
| Drawer มือถือ | live: ปุ่มเมนูไม่มี `aria-expanded/aria-controls`, `aside` ไม่มี `inert/hidden`, ไม่มี Escape/focus trap | ❌ ยังไม่แก้ |
| Touch target / input font | live: เปิดเมนู 40×40 · ปิดเมนู 36×36 · แท็บตั้งค่า 38px · input 14px (register/settings) | ❌ ยังไม่ครบ |
| `dvh` / safe-area | ไม่พบใน code | ❌ ยังไม่แก้ |
| Owner sidebar จริง | มีเพียง `nav` ลิงก์เอกสาร ไม่มี sidebar | ❌ ยังไม่มี |
| Latency prescriptions/reports | ไม่ได้วัดซ้ำรอบนี้ | ❓ ยังไม่ยืนยัน |
| Rate limit แบบ shared store | `lib/rate-limit.ts` ยังเป็น in-memory | ❌ ยังไม่แก้ |
| License key plaintext | `lib/license.ts:47-53` ยังเก็บค่าตรง | ❌ ยังไม่แก้ |
| SESSION_SECRET ใช้ร่วม JWT + encryption | ยังใช้ตัวเดียว | ❌ ยังไม่แก้ |

---

## รีวิวสด + รีเฟรชหลักฐาน 2026-12-23 (รอบนี้)

> ทำจริงบน deployed `https://micro-business-pharmacy.vercel.app` (Playwright) · สมัครบัญชีทดสอบใหม่ `qa.pharm.audit.1798009005084@example.com` / ร้าน `RY6YD33` (owner, ข้อมูลทดสอบ) · ลบภาพเก่าและถ่ายภาพใหม่ desktop+mobile 375/320 ครบทุกหน้า

**สิ่งที่คลิก/กรอกจริง (ผ่าน):**
- สมัครร้านใหม่ `/register` → ได้รหัสร้าน `RY6YD33`
- Login owner → เข้า `/owner/dashboard` (เห็นชื่อ/อีเมล/รหัสร้าน/การ์ด 4 ใบ/ลิงก์ Terms-Privacy-Help)
- เข้า staff workspace → เปิด drawer เมนูมือถือ (`เมนูหลัก` + ปุ่มปิด) เห็นลิงก์ครบรวม "รายงานยอดขาย"
- `/staff/settings`: เพิ่มหมวดหมู่ `ยาสามัญประจำบ้าน` (สำเร็จ) · กรอก/บันทึกข้อมูลร้าน (สำเร็จ) · เปิดแท็บ เชื่อมต่อ Core / License ได้
- `/staff/products`: เพิ่มสินค้า `พาราเซตามอล 500 มก.` (Paracetamol 500 mg เม็ด 1A 123/45 ฿25) สำเร็จ
- `/staff/stock-batches`: รับเข้าล็อต `LOT-QA-001` qty 50 exp 2027-12-31 สำเร็จ
- `/staff/pos`: เพิ่มสินค้าเข้าตะกร้า ชำระเงินสด → "ชำระเงินสำเร็จ" (ยอด ฿25.00)
- `/staff/reports`: แสดงยอดขายรวม ฿25.00 / 1 ใบเสร็จ / 1 ชิ้น / กราฟรายวัน / สินค้าขายดี / รายการล่าสุด (มีลิงก์ใบเสร็จ) — โหลดช้าสังเกตได้ (~4s)
- `/receipt/93d6480b-243a-4228-a406-d256a165065a`: ใบเสร็จ INV-20261223-0001 แสดงถูกต้อง
- `/staff/prescriptions`: หน้าโหลดได้ (ว่าง)
- `/staff/users`: หน้าโหลดได้ แสดงผู้ใช้ 1 คน (QA Auditor owner) + ปุ่มเพิ่มพนักงาน
- หน้า public: `/`, `/login`, `/owner/login`, `/staff/login`, `/register`, `/terms` (12 หัวข้อ), `/privacy` (11 หัวข้อ), `/help`, `/legal` โหลดได้

**ปัญหาที่ยังคงพบ/ยืนยัน (code ไม่เปลี่ยน):**
- 🔴 Security: rate limit in-memory (`lib/rate-limit.ts`) · license key plaintext (`lib/license.ts:47`) · JWT 7 วันไม่มี revoke · SESSION_SECRET ใช้ร่วม JWT+encryption · `/api/images/*` ไม่มี tenant auth
- 🟠 UI/UX: contrast ปุ่ม/ข้อความรองบางจุด (`emerald-600` ขาว = 3.65, `#50625c` บางบริบท) · ตาราง dashboard ไม่มี `tabindex/role/aria-label` · safe-area top/bottom ยังไม่ครบ · owner dashboard ไม่มี sidebar จริง
- 🟠 Perf: `/staff/reports` โหลดช้า (~4s สังเกตจากรอบนี้)
- ℹ️ เอกสาร audit ก่อนหน้าเคยมีความขัดแย้ง (แก้ให้สอดคล้อง code แล้วในรอบก่อน) — รอบนี้รีเฟรชหลักฐานภาพ/ลิงก์ให้ตรงของจริง

**หลักฐานภาพ:** `screenshots/` (desktop) + `screenshots-mobile/` (375/320) ในโฟลเดอร์นี้ (ถ่าย 2026-12-23).
| Session revocation | ยังเป็น JWT 7 วัน | ❌ ยังไม่แก้ |
| `/api/images/*` เปิดโดยไม่ล็อกอิน | ยังเหมือนเดิม | ❌ ยังไม่แก้ |
| CSP header | ยังไม่มีใน `next.config.ts` | ❌ ยังไม่แก้ |
| Login timing | ยังไม่มี dummy hash | ❌ ยังไม่แก้ |

**สรุป:** แก้แล้ว 7 เรื่อง (sidebar 3 หน้า, reports sidebar, owner links, upload, Terms, Privacy, Help) · ยังเปิดอยู่ 13 เรื่อง · 1 เรื่องรอ deploy (`/legal`) · 1 เรื่องยังไม่ยืนยัน (latency)

> หมายเหตุ: production ถูก reset และข้อมูล `TEST-DATA-MASTER` (ร้าน RPCDAAX) ยังไม่ถูก seed; ร้านที่ใช้ตรวจคือ `RLC626H`

## อัปเดตโดย DEV (2026-12-23)
- `/legal` อยู่ใน sidebar แล้ว (โค้ด: `components/staff/shell.tsx` NAV มี `/legal`; commit `79e7cba` "…/legal sidebar link…")
- แก้เพิ่ม (`213bd1f`): drawer มี focus trap + Escape + `aria-expanded` + `inert`, reports toolbar wrap บนมือถือ, input 16px บนจอเล็ก (กัน iOS zoom), safe-area, CSP + `X-Frame-Options: DENY`
- ยังเปิด: contrast ข้อความรอง, owner dashboard ไม่มี sidebar จริง, license key เก็บ plaintext, SESSION_SECRET ใช้ร่วมหลายบทบาท, session 7 วันไม่มี revocation, image proxy ไม่มี tenant auth, login timing, rate limit ของโมดูลอื่น, PWA icons

---

## ผลตรวจซ้ำ 2026-12-23 รอบ 2 — Dev แก้และ deploy `213bd1f`

> ตรวจบน deployed จริงด้วย browser (375/320px) และ source ที่ HEAD · read-only

| รายการที่ Dev แจ้ง | หลักฐานที่ตรวจเอง | สถานะ |
|---|---|---|
| Drawer: focus trap, Escape, aria-expanded, aria-modal, inert, คืนโฟกัส | live 375px: เปิด → `aria-expanded=true`, `role=dialog`, `aria-modal=true`, `main inert`; กด Escape → ปิด, `inert` หลุด, โฟกัสกลับที่ปุ่ม "เปิดเมนู" | ✅ จริง |
| Reports toolbar wrap บนจอแคบ | live 375px: max right 359 (จอ 375) · 320px: max right 304 (จอ 320) · page overflow 0 | ✅ จริง |
| Input มือถือ 16px | live 375px: input/select/textarea = `16px` (`@media (max-width: 640px)`) | ✅ จริง |
| Safe area + 100dvh | code: `.min-h-screen { min-height: 100dvh }` + `env(safe-area-inset-left/right)` | ⚠️ ทำบางส่วน — ยังไม่มี safe-area top/bottom (header ติดขอบบน) |
| CSP + X-Frame-Options: DENY | live response headers: `content-security-policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'` · `x-frame-options: DENY` · HSTS · nosniff | ✅ จริง (CSP เป็นชุดจำกัด ไม่มี default-src/script-src) |
| `/legal` ใน sidebar | live nav มี `/legal` แล้ว | ✅ จริง |
| typecheck ผ่าน | `pnpm typecheck` (tsc --noEmit) exit 0 | ✅ จริง |
| เอกสาร `da1f6b5` | commit มีจริงใน repo | ✅ จริง |

### ยังเปิดอยู่หลังรอบนี้
- ❌ Contrast ข้อความรอง (`#6d8270` ≈ 4.14 บนขาว / 3.77 บน `#eff6f4`)
- ❌ ตาราง dashboard scroll region ไม่มี `tabindex/role/aria-label`
- ❌ Owner dashboard ไม่มี sidebar จริง (มีเฉพาะ nav ลิงก์เอกสาร)
- ❌ Rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session 7 วันไม่มี revocation · `/api/images` เปิด · login timing
- ❓ Latency prescriptions/reports (ไม่ได้วัดซ้ำ)
- ℹ️ Touch target 44px: มี CSS `@media (pointer: coarse)` แล้ว แต่ environment ตรวจไม่มี touch จึงยืนยันบนเครื่องจริงไม่ได้
- ℹ️ Help FAQ ยังมี 3 ข้อ

### ตรวจซ้ำ 2026-12-23 (ครั้งที่ 3) — ไม่พบการแก้ใหม่
- `git log` ที่ HEAD = `11cb3fe`; ไม่มี commit โค้ดใหม่หลัง `213bd1f` (มีแต่ docs) และไม่มี branch/ref อื่นในเครื่องนี้
- ตรวจ live ซ้ำ: owner dashboard ยังไม่มี sidebar (`aside` = 0) · ข้อความรองยังเป็น `rgb(109,130,112)` · Help ยังมี FAQ 3 ข้อ (ฟอร์ม + อีเมลมีแล้ว) · ตาราง dashboard ยังไม่มี scroll semantics ในโค้ด · rate limit/license/SESSION_SECRET/session/images/login timing ยังเหมือนเดิม
- Navigation timing ที่วัดได้: `/staff/reports` ~1.0s · `/staff/prescriptions` ~2.7s (ยังต้องแยกวัดเวลาที่ข้อมูล render จริง)

### ตรวจซ้ำ 2026-12-23 รอบ 3 — `ea4d189` fix contrast
- **ผ่านแล้ว (วัดบน deployed):** owner label + nav 3 หน้า = `#356a5f` ratio **5.67** · staff table header `#50625c` = ~6.0
- **ยังไม่ผ่าน (วัดจริง):** owner email / "รหัสร้าน" / คำอธิบายการ์ด 4 ใบ = **3.77–4.14** (`#6d8270`) · `/help` intro + อีเมล + หมายเหตุฟอร์ม = **4.14** · `/login`, `/register` หลายจุด = `#6d8270` · `LicenseGate`, `PasswordChecklist`
- **สรุป:** แก้บางส่วน ไม่ครบตามข้อความ commit ที่บอกว่า "pass 4.5:1" — ต้องแก้ `#6d8270` ที่เหลือทั้งหมด (หรือเปลี่ยน token สีกลาง)

## ✅ สถานะปัจจุบัน (canonical) — 2026-12-23 (ยุบรวมบันทึก "รอบ 4" ที่ซ้ำกันแล้ว)

> หลักฐานตัดสิน: code ที่ HEAD `c8f1c82` (code ล่าสุด `1e91678`) + deployed จริง + git log + HTTP header · วัดสีบน deployed ด้วย canvas-normalized computed color
> หมายเหตุ: ก่อนหน้านี้มีบันทึก "รอบ 4" ซ้ำกัน 5 ฉบับที่ให้ผล contrast ขัดกันเอง ฉบับนี้แทนที่ทั้งหมด (ประวัติอยู่ใน git history ของโฟลเดอร์ ไม่ใช่ในตัวเอกสาร)

### ผ่านแล้ว (ยืนยันจาก code/deployed)
- Terms/Privacy/Help/Legal ใน sidebar staff (`components/staff/shell.tsx` NAV) · reports ใน sidebar · owner dashboard มีลิงก์เอกสาร 3 หน้าแบบ inline
- Drawer a11y: focus trap, Escape, aria-expanded, aria-modal, inert, คืนโฟกัส (`components/staff/shell.tsx`)
- Reports toolbar wrap ที่ 375/320 · input 16px มือถือ (`@media max-width:640px`) · `100dvh` (`app/globals.css`)
- CSP + X-Frame-Options: DENY (`next.config.ts` + live header) · upload 4MB + magic bytes (`app/api/upload/route.ts`)
- Terms มีทรัพย์สินทางปัญญา (ข้อ 10) + คืนเงิน (ข้อ 11) · Privacy มีชื่อนิติบุคคลจริง + DPO (ข้อ 10) ไม่มี placeholder · Help มีอีเมล grids@microtronic.biz + ฟอร์ม (FAQ 3 ข้อ)
- `#6d8270` ถูกแทนหมด (grep `app/` + `components/` = 0) ด้วย `#50625c`

### ยังไม่ผ่าน / ค้าง (ยืนยันจาก code/deployed)
- ❌ **Contrast ยังเหลือ:** ปุ่ม "เพิ่ม" `/staff/settings` ขาวบน emerald (`rgb(0,153,102)`) = **3.65** (ต้อง 4.5) — วัดซ้ำ 2026-12-23
- ❌ Owner dashboard ไม่มี sidebar จริง (`aside` = 0; ลิงก์เป็น inline)
- ❌ ตาราง dashboard ไม่มี scroll semantics (`tabindex/role/aria-label`)
- ❌ Rate limit in-memory (`lib/rate-limit.ts` ใช้ `new Map()`) · license key plaintext (`lib/license.ts:47`) · SESSION_SECRET ใช้ร่วม JWT + bridge key · session JWT 7 วันไม่มี revocation (`lib/auth/session-token.ts:5`) · `/api/images/*` ไม่มี tenant auth · login ไม่มี dummy hash (timing) · CSP ยังเป็นชุดจำกัด (ไม่มี default-src/script-src)
- ⚠️ Touch target 44px: มี CSS `@media (pointer: coarse)` แต่เครื่องตรวจไม่มีจอสัมผัส (`pointer: coarse` = false) จึงยืนยันบนเครื่องจริงไม่ได้
- ⚠️ safe-area: มีเฉพาะ left/right (`app/globals.css`) ไม่มี top/bottom; ไม่มี `viewport-fit=cover` (`app/layout.tsx`)
- ℹ️ Help FAQ ยังมี 3 ข้อ
- ❓ Latency: วัดจริง 2026-12-23 ด้วยคลิก sidebar = `/staff/prescriptions` ≈ 3.1s · `/staff/reports` ≈ 4.1s (เต็มหน้า ≈ 4.6–4.9s) · ค่าก่อนหน้า "2.5s" ไม่ตรง

### ผลคลิกจริงบน deployed 2026-12-23
- คลิก sidebar: ภาพรวม · POS · ใบสั่งยา · คลังยา/ล็อต · ทะเบียนยา · รายงานยอดขาย · บุคลากร · ตั้งค่า · ช่วยเหลือ → เปิดได้ครบ
- แท็บตั้งค่า 4 แท็บ: หมวดหมู่ · ข้อมูลร้าน · เชื่อมต่อ Core · License → แสดงครบ
- Terms / Privacy / Legal จาก Help → เปิดได้ครบ
- `/staff/reports` แสดง ฿0.00 ถูกต้องเพราะร้าน RLC626H ยังไม่มีออเดอร์

### ข้อที่เคยเขียนผิดและแก้แล้ว
- "ข้อความ 'จัดการหมวดหมู่สินค้าและข้อมูลร้าน' = 4.33" → วัดจริง 2026-12-23 ได้ **4.54 บน `#fafafa` / 4.74 บนขาว** (ผ่าน AA) เป็น `text-neutral-500` (`rgb(115,115,115)`)
- "โหลด prescriptions/reports ≈ 2.5s" → วัดจริงด้วยคลิกได้ ≈ 3.1s / 4.1s

---

## รอบทดสอบจริงทุกหน้า/ทุกฟีเจอร์ 2026-12-24 (คลิกจริงบน deployed + บัญชี master)

> MODE: TESTER/DEV สลับตามงาน · deployed `https://micro-business-pharmacy.vercel.app` · repo HEAD ตอนทดสอบ `c8c25b9` (มี commit ใหม่หลัง `c8f1c82`: unique email per company + shopCode disambiguate + seed owner logins)
> บัญชี: U15 `owner.pharm@exc.example.test` (RPCDAAX, owner) · seed master ครบหลังรัน `db/seed.ts` ลง Neon

### ทำจริง (ผ่าน)
- Login owner U15/RPCDAAX → `/owner/dashboard` (แสดงชื่อ/อีเมล/รหัสร้าน/การ์ด 4 ใบ/ลิงก์ Terms-Privacy-Help)
- เปิด drawer เมนู (มุมมอง < lg) → คลิกเข้าทุกหน้า: ภาพรวม · POS · ใบสั่งยา · คลังยา/ล็อตยา · ทะเบียนยา · รายงานยอดขาย · บุคลากร · ตั้งค่าร้านยา
- Dashboard: ตารางล็อตคงเหลือแสดงครบ 8 รายการจาก seed
- POS: เพิ่ม พาราเซตามอล 500 มก. ×1 → ชำระเงินสด → "ชำระเงินสำเร็จ ฿20.00 · INV-20261224-0001"
- ใบสั่งยา: สร้างใบสั่งยาใหม่ (คุณทดสอบ ใบสั่งยา / นพ. ทดสอบ / พาราเซตามอล) → บันทึกสำเร็จ (ตรวจ DB: status pending, company RPCDAAX)
- คลังยา/ล็อตยา: รับเข้า `LOT-QA-2026-1224` จำนวน 20 exp 2028-06-30 → ตารางแสดงทันที
- รายงานยอดขาย: ขยายช่วงวันที่ถึง 2026-12-24 → ยอดขายรวม ฿20.00 · 1 ใบสั่งชำระ · ลิงก์ใบเสร็จ
- ใบเสร็จ `/receipt/99dc4cc5...`: INV-20261224-0001 · พาราเซตามอล ×1 · ฿20.00 · เงินสด · พนักงาน
- ตั้งค่า: เพิ่มหมวดหมู่ `ยาสามัญประจำบ้าน QA` สำเร็จ · แท็บ ข้อมูลร้าน แสดงชื่อร้านจาก DB
- บุคลากร: แสดง U15-U17 ของ RPCDAAX (ปิดใช้งานได้ ยกเว้นบัญชีปัจจุบัน)

### ปัญหาที่พบใหม่ (2026-12-24) + สถานะแก้ไข
- 🟠 **ใบสั่งยา: รีเฟรชช้าโดยไม่มีสัญญาณ** — หลังบันทึก lists รีเฟรชจริงแต่ใช้เวลา ~3-4s (ตาม latency ของ API) ระหว่างนั้นยังขึ้น "ยังไม่มีใบสั่งยา" ทำให้เข้าใจผิดว่าบันทึกไม่ติด (ข้อมูลเข้า DB ทันที). **แก้แล้ว `f4a0b7b`**: แสดง "กำลังโหลด..." ระหว่าง refetch (ยืนยัน local: ลิสต์ใหม่ขึ้นเองโดยไม่ต้องรีโหลด)
- 🟠 **ตั้งค่า หมวดหมู่: empty state ขึ้นระหว่างโหลด** — เห็น "ยังไม่มีหมวดหมู่" ทั้งที่มี 7 หมวด เพราะไม่มี loading indicator. **แก้แล้ว `f4a0b7b`**: แยก "กำลังโหลด..." จาก empty จริง (ยืนยัน local: ขณะโหลดขึ้น กำลังโหลด แล้วแสดง 7 หมวด)
- ℹ️ ลิงก์ "ใบเสร็จ" ในรายงานเป็น `target="_blank"` (เปิดแท็บใหม่) — ไม่ใช่ลิงก์เสีย

### แก้ไขแล้วในโค้ด 2026-12-24 (commit `f4a0b7b`, รอ deploy)
- Contrast: `bg-emerald-600` → `bg-emerald-700` (ขาวบนเขียวเดิม 3.65 < AA) ใน pos/users/settings/reports
- ตารางล็อตยา dashboard: เพิ่ม `role="region"` + `aria-label` + `tabIndex={0}` (ยืนยัน local ด้วย DOM)
- Safe area: เพิ่ม `viewport-fit=cover` (`app/layout.tsx`) + `env(safe-area-inset-top/bottom)` (`app/globals.css`) (ยืนยัน local meta viewport)
- Prescriptions/Settings: loading state ตามด้านบน
- ผ่าน `pnpm typecheck` และตรวจ UX จริงบน dev server local (`localhost:3300`) ด้วยการคลิก/กรอก

### ข้อที่ยังค้าง (ไม่เปลี่ยนจากรอบก่อน)
Contrast ปุ่ม/ข้อความรองบางจุด · ตาราง scroll semantics · safe-area top/bottom · owner sidebar จริง · rate limit shared store · license plaintext · JWT revoke · SESSION_SECRET แยกคีย์ · `/api/images` tenant auth · latency reports/prescriptions ~3-4s

### หลักฐาน
`screenshots/` (desktop ทุกหน้า: 18 ภาพหลัก + receipt ใหม่) และ `screenshots-mobile/` (375px: home, dashboard, pos, reports, settings, owner dashboard) ถ่ายใหม่ 2026-12-24

### รอบ 2026-12-24 (ต่อ) — งานความปลอดภัยฝั่งโค้ด (ของทีม Pharmacy)
- ✅ `/api/images/*`: บังคับ session (admin/pharmacist/cashier) + ตรวจ tenant ใน path ตรงกับร้านของ session (commit `c9fddd6`) — ทดสอบ local: ไม่มี cookie 401 · cookie RPCDAAX เปิด path RPCDBBX 404 · path ตรงผ่านถึง blob (500 เพราะ local ไม่มี blob credential)
- ✅ License key เข้ารหัส at-rest AES-256-GCM (คีย์จาก SESSION_SECRET) อ่านแบบ legacy plaintext ได้ (commit `c9fddd6`) — ทดสอบ roundtrip/wrong-key ผ่าน
- ⏳ JWT revoke: ต้องมีคอลัมน์ `token_version` → ส่งคำขอให้ MBA ที่ `AUDIT-Micro-Business-Admin/PHARMACY-DB-REQUESTS-2026-12-24.md`
- ⏳ Rate limit shared: ไม่มี Redis ในระบบ → เสนอตาราง Postgres (คำขอเดียวกัน)
- ⏳ Latency reports/prescriptions ~3–4s: query หลักดูปกติ ไม่มี N+1 ชัดเจน ต้อง profiling ต่อ / index ฝั่ง DB (ระบุในคำขอ MBA)

### รอบ 2026-12-24 (ต่อ 2) — หลัง MBA สร้างคอลัมน์ token_version
- ✅ **JWT revoke ทำเสร็จ** (commit `22df0cc`): ฝัง `token_version` ใน JWT, guard เทียบกับ DB ทุก request, เพิ่มค่าเมื่อเปลี่ยนรหัสผ่าน/ปิดใช้งาน
- ทดสอบจริง (local dev, บัญชี seed RPCDAAX): pharmacist token ใช้งานได้ 200 → admin เปลี่ยนรหัสผ่าน → token เก่า 401 ทันที · รหัสเดิม 401 · รหัสใหม่ 200 (คืนรหัสเดิมแล้ว)
- ❌ Rate limit shared: DB ยังไม่มีตารางของ Pharmacy (แจ้ง MBA ใน `PHARMACY-DB-REQUESTS-2026-12-24.md`) → ยังคงเป็น in-memory

### รอบ 2026-12-24 (ต่อ 3) — ปิดงาน UI
- ✅ Secondary text: `text-neutral-400/500` (2.58–4.33:1 บนพื้น tint) → `text-neutral-600` (#525252 = 7.13:1 บน `#eff6f4`, 7.81:1 บนขาว) commit `aabadfc` · ตรวจ `#6d8270` = 0 ครั้ง และ `#50625c` = 6.48/5.91 ผ่าน AA อยู่แล้ว
- ✅ Owner portal มี sidebar มาตรฐาน: `components/owner/shell.tsx` (270px expanded · drawer มือถือแบบ modal มี focus trap/Escape/focus return · header 96px · เมนู 16px · รายการ 44px) commit `a98180f` · ตรวจ 320/390/768/1280 ไม่มี horizontal overflow และ Escape ปิด drawer ได้
- ✅ หมายเหตุสินค้า: ตาม `AGENTS.md` (product images public-by-design) ได้ revert ส่วน session/tenant ของ `/api/images` แล้ว (commit `3ffb23a`) — คงการจำกัด namespace `product-images/` ไว้; การเข้ารหัส license key จาก `c9fddd6` ยังอยู่
