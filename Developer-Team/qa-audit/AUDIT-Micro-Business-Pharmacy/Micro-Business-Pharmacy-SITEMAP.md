# Site Map ละเอียด — Micro-Business-Pharmacy

> ตรวจจริงด้วย browser บน deployed 2026-12-24 (รีวิวรอบใหม่) · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` และ `screenshots-mobile/` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 19/19 route pattern จาก `app/**/page.tsx`) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL: https://micro-business-pharmacy.vercel.app · บัญชี master ที่ใช้รอบนี้: U15 `owner.pharm@exc.example.test` (ร้าน `RPCDAAX`, owner, seed จาก TEST-DATA-MASTER) + คลิก/กรอกจริงทุกหน้าหลัก
> อัปเดตภาพใหม่ 2026-12-24: ภาพชุดก่อนหน้าถูกแทนที่ด้วยชุดนี้ (desktop + mobile 375) หลัง seed master ครบและ HEAD `c8c25b9`. Findings รอบนี้ดู `AUDIT-CONTEXT.md` §รอบทดสอบจริง 2026-12-24.

## สรุป

- **19 route patterns** จาก `app/**/page.tsx`: landing 1 · owner/auth/legal 9 · staff workspace 8 (อยู่ใน sidebar ครบแล้ว) · receipt dynamic 1
- เปิดจริงครบทั้ง 19 route ด้วย browser (คลิก/กรอกฟอร์ม login จริง) และถ่ายภาพเก็บไว้ครบทุกหน้า
- ✅ ใช้งานได้ปกติ 15 · 🟠 มีปัญหาเรื่องความเร็ว/ลิงก์ 4 (ดู Findings)
- สร้างออเดอร์ทดสอบ 1 ใบ (INV-20261221-0001) เพื่อให้เปิดหน้า `/receipt/[id]` ได้จริง (ข้อมูลทดสอบใน MBSuite ทั้งหมดเป็นข้อมูลทดสอบ)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะ |
|---|---|---|---|---|---|
| PHARM-21-01 | ทุกหน้าใน sidebar | **Terms และ Privacy ไม่มีลิงก์ใน sidebar** — sidebar ของ staff มีแค่ Help ส่วน owner dashboard ไม่มีทั้ง 3 หน้า | 🔴 Blocker (ตามเงื่อนไขบังคับของพี่ฆัง) | ต้องมีลิงก์ Terms / Privacy / Help ทั้ง 3 อยู่ใน sidebar | ✅ FIXED 2026-12-21 รอบ 2 (staff sidebar มีครบ 3) — owner dashboard มีลิงก์ครบแต่ไม่มี sidebar |
| PHARM-21-02 | `/owner/dashboard` | ไม่มี sidebar navigation เลย มีเพียงการ์ด 4 ใบ (products/users/settings/staff) และไม่มี Terms/Privacy/Help | 🟠 Friction | หน้า owner ควรมี sidebar ที่มีครบ 3 หน้า | ✅ FIXED 2026-12-21 รอบ 2 (เพิ่มลิงก์ 3 หน้าใต้หัวเรื่อง) |
| PHARM-21-03 | `/staff/prescriptions` | ขึ้น "กำลังโหลด..." หลายวินาที (ต้องรอ ~4 วินาที) ก่อนขึ้น "ยังไม่มีใบสั่งยา" | 🟠 Friction | ต้องมี spinner/ข้อความชัดเจนและโหลดเสร็จในไม่กี่วินาที | ❌ |
| PHARM-21-04 | `/staff/reports` | ขึ้น "กำลังโหลด..." หลายวินาที (ต้องรอ ~5 วินาที) ก่อนแสดงยอดขาย | 🟠 Friction | ต้องแสดง spinner/ข้อความชัดเจนและไม่ค้าง | ❌ |

## 1) Public / Auth / Legal

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Landing "PHARMACY SUITE" — ทางเข้า owner / staff / สมัครเปิดร้านใหม่ | ✅ |
| [`/login`](screenshots/login.png) | เลือกช่องทางเข้าสู่ระบบ (เจ้าของร้าน / พนักงาน / สมัคร) | ✅ |
| [`/owner/login`](screenshots/owner__login.png) | เข้าสู่ระบบเจ้าของร้าน (อีเมล/รหัสผ่าน/รหัสร้าน) + ลิงก์ Terms/Privacy | ✅ |
| [`/staff/login`](screenshots/staff__login.png) | เข้าสู่ระบบพนักงาน + ลิงก์ Terms/Privacy | ✅ |
| [`/register`](screenshots/register.png) | สมัครใช้งาน Pharmacy (ฟอร์มร้าน/ผู้ดูแล/อีเมล/รหัสผ่าน + ติ๊กยอมรับ Terms/Privacy) | ✅ |
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ 12 หัวข้อ (รวมข้อ 10 ทรัพย์สินทางปัญญา · 11 คืนเงิน · 12 กฎหมาย) | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว 11 หัวข้อ (รวมข้อ 10 ติดต่อผู้ควบคุมข้อมูล / DPO) — ไม่มี placeholder | ✅ |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน: ช่องทางติดต่อ / FAQ / เอกสารที่เกี่ยวข้อง | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย: ผู้ให้บริการ / เอกสารที่เกี่ยวข้อง / สิทธิ์การใช้งาน | ✅ |

## 2) Owner Portal

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/owner/dashboard`](screenshots/owner__dashboard.png) | "ยินดีต้อนรับ {ชื่อผู้ดูแล}" + ข้อมูลร้าน (รหัสร้าน) + การ์ด 4 ใบ (ทะเบียนยา/บุคลากร/ตั้งค่าร้าน/หน้าปฏิบัติงาน) | ✅ PHARM-21-02 FIXED 2026-12-24 (`a98180f` owner sidebar มาตรฐาน: 270px/drawer/header 96px/เมนู 16px/44px) |

## 3) Staff Workspace (sidebar)

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ภาพรวมงานจ่ายยา + ล็อตยาใกล้หมดอายุ + ล็อตคงเหลือ | ✅ |
| [`/staff/pos`](screenshots/staff__pos.png) | ขายหน้าร้าน (POS) — เลือกยา, ตะกร้า, ชำระเงิน | ✅ |
| [`/staff/prescriptions`](screenshots/staff__prescriptions.png) | รายการใบสั่งยา (ยังไม่มีใบสั่งยา) + ปุ่มเพิ่ม | 🟠 PHARM-21-03 |
| [`/staff/stock-batches`](screenshots/staff__stock-batches.png) | คลังยาและล็อตยา: ฟอร์มรับเข้าล็อต + รายการล็อต | ✅ |
| [`/staff/products`](screenshots/staff__products.png) | ทะเบียนยา: รายการสินค้าตามหมวด (เพิ่ม/แก้ไข/ซ่อน/ลบ) — ทดสอบเพิ่ม "พาราเซตามอล 500 มก." สำเร็จ | ✅ |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงาน + ปุ่มเพิ่มพนักงาน | ✅ |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าร้าน 4 แท็บ: หมวดหมู่ / ข้อมูลร้าน / เชื่อมต่อ Core / License | ✅ |
| [`/staff/reports`](screenshots/staff__reports.png) | รายงานยอดขาย (ยอดขายรวม ฿15.00 · 1 ใบสั่งชำระ · ดาวน์โหลด CSV) — **อยู่ใน sidebar แล้ว** (`8771175`) | ✅ (latency ดู PHARM-21-04) |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน (อยู่ใน sidebar ของ staff) | ✅ |

## 4) Dynamic / Receipt

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/receipt/[id]`](screenshots/receipt__99dc4cc5.png) | ใบเสร็จรับเงิน (ตัวอย่าง INV-20261224-0001 · พาราเซตามอล 500 มก. ×1 · ฿20.00 · เงินสด · พนักงาน · พิมพ์ใบเสร็จ / กลับ Dashboard) | ✅ |

## 5) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติมของพี่ฆัง) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ / ที่ยังขาด |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ staff sidebar · ✅ owner dashboard (inline) | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · **ทรัพย์สินทางปัญญา (10)** · **คืนเงิน/ยกเลิก (11)** · กฎหมายที่ใช้บังคับ |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ staff sidebar · ✅ owner dashboard (inline) | ครบโครง PDPA 11 หัวข้อ: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · **ติดต่อผู้ควบคุมข้อมูล / DPO (10)** · แก้ไขนโยบาย — ไม่มี placeholder แล้ว |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ staff sidebar · ✅ owner dashboard (inline) | ช่องทางติดต่อ (อีเมล `grids@microtronic.biz`) · ฟอร์มส่งข้อความถึงทีมงาน · คำถามที่พบบ่อย 3 ข้อ · เอกสารที่เกี่ยวข้อง (Terms/Privacy/Legal) |

### ตรวจ sidebar ทีละพอร์ทัล (คลิก/open จริง)

| พื้นที่ | Terms | Privacy | Help |
|---|---|---|---|
| Staff workspace (`/staff/*`, sidebar ซ้าย) | ✅ | ✅ | ✅ |
| Owner dashboard (`/owner/dashboard`) | ✅ (inline ใต้หัวเรื่อง) | ✅ (inline) | ✅ (inline) |
| Landing / Legal pages | ไม่มี sidebar | ไม่มี sidebar | ไม่มี sidebar |
| Login pages (`/owner/login`, `/staff/login`) | มีลิงก์ในฟอร์ม (ไม่ใช่ sidebar) | มีลิงก์ในฟอร์ม (ไม่ใช่ sidebar) | ❌ |

**สรุปให้พี่ฆัง (รีเทสต์ 2026-12-21 รอบ 2):** หลัง Dev แก้และ deploy แล้ว **staff sidebar มี Terms / Privacy / Help ครบทั้ง 3** และ **owner dashboard มีลิงก์ทั้ง 3 ใต้หัวเรื่อง** (owner dashboard ยังไม่มี sidebar เป็นของตัวเอง จึงเป็นลิงก์ inline ไม่ใช่ sidebar) → เงื่อนไข "มีลิงก์ทั้ง 3" ผ่าน แต่ถ้าพี่ฆังต้องการให้อยู่ใน sidebar จริง ๆ ทั้ง owner และ staff ยังต้องเพิ่ม owner sidebar อีกขั้น

## 6) หมายเหตุความจริง

- ภาพ Terms/Privacy เป็นภาพหน้าจอแรก (viewport) เพราะการจับภาพเต็มหน้าของหน้าที่ยาวกว่าจอเกิดการซ้ำของภาพจากตัวจับภาพเอง ไม่ใช่เนื้อหาซ้ำในหน้าเว็บ (ตรวจ DOM แล้วมี `h1` เดียวและข้อความไม่ซ้ำ)
- `/login`, `/owner/login`, `/staff/login` เมื่อล็อกอินอยู่จะถูกพาไป `/owner/dashboard` อัตโนมัติ — ภาพที่เก็บเป็นสถานะตอนออกจากระบบแล้ว
- `/staff/reports` อยู่ใน sidebar แล้ว (`8771175`; โค้ด `components/staff/shell.tsx`)
- หน้า `/staff/prescriptions` และ `/staff/reports` ใช้เวลาโหลดหลายวินาที (รอ 4–5 วินาทีใน browser)

## 7) เอกสารตรวจเพิ่มเติม (2026-12-21)

- [Mobile Audit (375/320px + MWG)](Micro-Business-Pharmacy-MOBILE-AUDIT.md) — ภาพมือถือครบ 19 หน้า: `screenshots-mobile/`
- [UX/UI Acceptance Report](Micro-Business-Pharmacy-UX-ACCEPTANCE.md) — WCAG 2.2 AA · Nielsen · E1–E8 (ผล: ไม่ผ่านเกณฑ์เข้ม, S2 4 ข้อ, ไม่มี S1)
- [Web Security Review](Micro-Business-Pharmacy-SECURITY-REVIEW.md) — source review 30 API routes ตอนตรวจ (ปัจจุบันมี 32; `/api/support/message` เพิ่มภายหลัง ยังไม่ถูก review): ไม่พบ Critical/High/IDOR · 2 Medium (rate limit in-memory; upload เดิม — แก้แล้ว 4MB + magic bytes) · 6 Low · unit tests 14/14 ผ่าน
- [AUDIT-CONTEXT.md](AUDIT-CONTEXT.md) — บริบท handoff: ขอบเขต, เอกสาร, ผลล็อกอิน, สิ่งที่ค้าง, ข้อจำกัด, กติกา
- สรุปสถานะ: Terms/Privacy อยู่ใน sidebar staff แล้ว (ข้อ 5) · reports toolbar ยังถูกตัดบนมือถือ · drawer/ตารางยังไม่ผ่าน a11y · security: upload แก้แล้ว, rate limit ยังต้องใช้ shared store

## 8) รีเทสต์การแก้ของ Dev — 2026-12-21 รอบ 2 (คลิกจริงบน deployed)

> Dev แจ้ง commit `8771175` (deploy production) + เอกสาร `77b2023`. รีเทสต์ด้วย browser บน production เอง ไม่ได้ดูแค่ diff.

| สิ่งที่ Dev แจ้ง | ผลรีเทสต์จริง | หลักฐาน |
|---|---|---|
| Owner dashboard เพิ่ม Terms / Privacy / Help | ✅ **จริง** — พบลิงก์ทั้ง 3 ใต้หัวเรื่อง | [`owner__dashboard.png`](screenshots/owner__dashboard.png) |
| Staff sidebar เพิ่ม "รายงานยอดขาย" | ✅ **จริง** — `/staff/reports` อยู่ใน sidebar | [`staff__sidebar.png`](screenshots/staff__sidebar.png) |
| Staff sidebar มี Terms / Privacy / Help อยู่แล้ว | ⚠️ **ไม่จริงตอนตรวจรอบแรก** (ไม่มี Terms/Privacy) แต่ **รอบนี้มีครบทั้ง 3 แล้ว** | [`staff__sidebar.png`](screenshots/staff__sidebar.png) |
| Upload จำกัด 4MB + magic bytes | ✅ **จริง** — ทดสอบสด: ไฟล์ปลอม .png → 400 "ไฟล์ไม่ใช่รูปภาพจริง" · ไฟล์ >4MB → 413 · นามสกุล .html → 400 | live API (ไม่มีการเขียนไฟล์ลง blob) |

**ปัญหาที่พบระหว่างรีเทสต์ (ต้องแจ้งพี่ฆัง):**
- ❌ บัญชี QA Owner เดิมทั้ง 2 ชุด (`...pharm...`/RYTZ5YJ และ `...pharm2...`/RLJ8Z49) ล็อกอินไม่ได้แล้ววันนี้ (401 "อีเมลหรือรหัสผ่านไม่ถูกต้อง") — ไม่ได้แก้ credential เอง; เพื่อตรวจต่อได้จึงสมัครร้านทดสอบใหม่ผ่าน `/register` **RLC626H** (`qa.recheck.20261221@example.com`) แล้วล็อกอินสำเร็จ
- ❌ (2026-12-21) ลองชุดใน `TEST-DATA-MASTER.md`: U15 `owner.pharm@exc.example.test` (RPCDAAX, owner) และ U16 (staff) ต่างได้ 401 เพราะยังไม่ seed master ลง DB → **แก้แล้ว 2026-12-24**: seed master ลง Neon ครบ (RPCDAAX/RPCDBBX/RPUAAAX + U15–U17 + สินค้า/ล็อต) แล้ว U15–U17 และ owner ของทั้ง 3 ร้านล็อกอินผ่าน (200)
- ⚠️ Owner dashboard ยังไม่มี sidebar: ลิงก์ 3 หน้าอยู่แบบ inline ใต้หัวเรื่อง ถ้าต้องการ "อยู่ใน sidebar" จริง ๆ ต้องเพิ่ม owner sidebar
- ⚠️ ยังค้างเดิม: prescriptions/reports latency 4–5 วิ · rate limit แบบ in-memory · reports toolbar ถูกตัดบนมือถือ · drawer/ตาราง a11y · Terms ขาดหัวข้อ IP/คืนเงิน · Privacy ยังมี placeholder + ไม่มีช่องทางติดต่อ DPO · Help ยังไม่มีอีเมลสนับสนุนตรง

## 9) สรุปสถานะล่าสุด — 2026-12-21 (ผลล็อกอิน + ตรวจข้อมูล + สิ่งที่ Dev ยังไม่ได้แก้)

### 9.1 ผลการล็อกอิน (ทดสอบจริงบน deployed)
| บัญชี / ร้าน | ชุดข้อมูล | ผล |
|---|---|---|
| `qa.test.pharm...` / `RYTZ5YJ` | QA Owner เดิม | ❌ 401 "อีเมลหรือรหัสผ่านไม่ถูกต้อง" |
| `qa.test.pharm2...` / `RLJ8Z49` | QA Owner เดิม | ❌ 401 |
| `owner.pharm@exc.example.test` / `RPCDAA` (portal owner) | TEST-DATA-MASTER U15 | ❌ 401 |
| `pharmacist@exc.example.test` / `RPCDAA` (portal staff) | TEST-DATA-MASTER U16 | ❌ 401 |
| `qa.recheck.20261221@example.com` / `RLC626H` | สมัครใหม่ผ่าน `/register` | ✅ ล็อกอินสำเร็จ (owner) |

> ไม่ได้แก้ credential ใด ๆ; ชุด master data ยังไม่ถูก seed ลง production ของ Pharmacy

### 9.2 ตรวจข้อมูลในร้าน RLC626H (ผ่าน API ด้วย session จริง)
| ข้อมูล | ผล |
|---|---|
| users | 1 (admin) |
| products | 0 |
| orders | 0 |
| stock-batches | 0 |
| prescriptions | 0 |
| license | ไม่ได้ตั้งค่า (standalone) |
| API ที่เรียก | `/api/products` `/api/orders` `/api/users` `/api/settings` `/api/license/status` `/api/stock-batches` `/api/prescriptions` → 200 ทุกตัว และตอบเฉพาะข้อมูลของร้านนี้ |

### 9.3 แก้แล้ว (ยืนยันจริง)
- ✅ Terms / Privacy / Help อยู่ใน staff sidebar และมีลิงก์บน owner dashboard
- ✅ `/staff/reports` อยู่ใน staff sidebar
- ✅ Upload: จำกัด 4MB + ตรวจ magic bytes (ทดสอบสด 400/413/400)

### 9.4 ยังไม่ได้แก้ (คงค้าง)
**UX / Accessibility**
1. `/staff/reports` toolbar ถูกตัดบนมือถือ (ปุ่ม CSV right=442 ที่จอ 375) — S2
2. Contrast ข้อความรองต่ำกว่า AA (3.77–4.14) — S2
3. ตาราง dashboard scroll ได้แต่ไม่มี `tabindex/role/aria-label` — S2
4. Drawer เมนู: ไม่มี Escape/focus trap/`aria-expanded` และ Tab เข้าเมนูที่ปิดอยู่ได้ — S2
5. Touch target <44px และ input font 14px (iOS zoom)
6. `min-h-screen` (ไม่ใช่ `dvh`) และไม่มี safe-area
7. Owner dashboard ไม่มี sidebar จริง (ลิงก์เป็น inline)
8. `/staff/prescriptions` และ `/staff/reports` โหลด 4–5 วินาที (Dev ระบุเป็น latency Vercel/Neon)

**Security**
9. Rate limit ยังเป็น in-memory ต่อ instance (ต้อง shared store)
10. License key เก็บ plaintext ใน DB
11. `SESSION_SECRET` ใช้ร่วมกันระหว่าง JWT และเข้ารหัส bridge key
12. Session JWT อายุ 7 วัน ไม่มี revocation
13. `/api/images/*` อ่าน blob namespace product-images ได้โดยไม่ต้องล็อกอิน
14. ไม่มี CSP header
15. Login timing อาจบอกได้ว่าอีเมลมีจริง

**Content / Legal**
16. Terms ยังขาดหัวข้อทรัพย์สินทางปัญญา และนโยบายคืนเงิน/เปลี่ยนสินค้า
17. Privacy ยังมี placeholder `[ชื่อนิติบุคคล] [ที่อยู่] [อีเมลติดต่อ] [X วัน] [X ปี]` และไม่มีช่องทางติดต่อ DPO
18. Help มี FAQ 3 ข้อ และช่องทางติดต่อยังไม่มีอีเมลสนับสนุนตรง

## 10) รีเทสต์ 2026-12-23 — Dev แก้ตาม AUDIT-CONTEXT หรือยัง

> ตรวจบน deployed (ร้าน RLC626H) + source ที่ HEAD · read-only

- ✅ **แก้แล้ว (ยืนยันจริง):** Terms/Privacy/Help ใน staff sidebar · `/staff/reports` ใน sidebar · ลิงก์ 3 หน้าบน owner dashboard · upload 4MB + magic bytes · Terms หัวข้อทรัพย์สินทางปัญญา (10) และคืนเงิน/ยกเลิก (11) · Privacy ชื่อนิติบุคคลจริง + ช่องทาง DPO (10) · Help มีอีเมลสนับสนุน + ฟอร์มส่งข้อความ
- ⚠️ **แก้ใน code แล้ว (deploy รอบก่อน):** `/legal` ใน staff sidebar (`components/staff/shell.tsx` NAV)
- ❌ **ยังไม่แก้ (ณ commit นี้):** reports toolbar ถูกตัดบนมือถือ (inner toolbar กว้าง 459px ไม่ wrap) · contrast ข้อความรอง · ตาราง dashboard ไม่มี scroll semantics · drawer ไม่มี `aria-expanded`/Escape/focus trap/`inert` · touch target <44px และ input 14px · ไม่มี `dvh`/safe-area · owner ไม่มี sidebar จริง · rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session 7 วันไม่มี revocation · `/api/images` เปิด · ไม่มี CSP · login timing
- ❓ **ยังไม่ยืนยัน:** latency ของ prescriptions/reports

รายละเอียดเต็ม: `AUDIT-CONTEXT.md` (โฟลเดอร์เดียวกัน) · หมายเหตุ: หลายข้อในหัวข้อนี้ถูกแก้ต่อใน `213bd1f` และ `e8b9f0f`/`1e91678` แล้ว ดูหัวข้อ 11–13

## 11) รีเทสต์ 2026-12-23 รอบ 2 — commit `213bd1f` (deployed)

- ✅ **ผ่านจริง:** drawer a11y (focus trap, Escape, `aria-expanded`, `aria-modal`, `inert`, คืนโฟกัส) · reports toolbar wrap ที่ 375/320 (ไม่ถูกตัด) · input 16px บนมือถือ · CSP + `X-Frame-Options: DENY` (ยืนยัน header บน deployed) · `/legal` ใน sidebar · typecheck ผ่าน
- ⚠️ **บางส่วน:** safe-area ทำเฉพาะซ้าย/ขวา ยังไม่มี top/bottom; CSP เป็นชุดจำกัด (ไม่มี default-src/script-src)
- ❌ **ยังเปิด:** contrast ข้อความรอง · ตาราง dashboard ไม่มี scroll semantics · owner ไม่มี sidebar จริง · rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session ไม่มี revocation · `/api/images` เปิด · login timing
- ❓ ยังไม่ยืนยัน: latency prescriptions/reports · touch target บนเครื่องสัมผัสจริง

รายละเอียดเต็ม: `AUDIT-CONTEXT.md` (โฟลเดอร์เดียวกัน)

## 12) รีเทสต์ 2026-12-23 รอบ 4 — `e8b9f0f` (contrast) + `1e91678` (touch)

- ✅ **`#6d8270` แก้หมด:** grep ใน `app/` + `components/` = 0 จุด (แทนด้วย `#50625c`)
- ❌ **Contrast ยังเหลือจุดอื่น:** ปุ่ม "เพิ่ม" `/staff/settings` ขาวบน emerald (`rgb(0,153,102)`) = **3.65** (ต้อง 4.5) — วัดซ้ำบน deployed 2026-12-23
- ℹ️ **Touch target:** มีกฎ 44px สำหรับ `nav a` / `aside a` / control ต่าง ๆ ใน `@media (pointer: coarse)` (`app/globals.css`) แต่เครื่องตรวจไม่มีจอสัมผัส (`pointer: coarse` = false) จึงยืนยันขนาดจริงบนมือถือไม่ได้
- ❌ ยังค้าง: rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session ไม่มี revocation · `/api/images` ไม่มี tenant auth · login timing · owner ไม่มี sidebar จริง · table scroll semantics · CSP เต็มรูปแบบ/JWT revoke
- ❓ Latency: วัดจริงด้วยคลิก = `/staff/prescriptions` ≈ 3.1s · `/staff/reports` ≈ 4.1s

> บันทึกเดิมมีหัวข้อ "12)" ซ้ำ 2 ฉบับ (ฉบับหนึ่งอ้าง "contrast ผ่านครบ" ซึ่งไม่ตรงกับของจริงที่ยังเหลือปุ่ม 3.65) รวมเป็นฉบับนี้ฉบับเดียว

## 13) ตรวจเอกสารซ้ำ 2026-12-23 — สถานะ canonical

- ✅ Contrast ของ `#6d8270` แก้หมดแล้ว (0 จุด)
- ❌ แต่ยังมี contrast จุดอื่นต่ำกว่า AA: ปุ่ม "เพิ่ม" ที่ `/staff/settings` = **3.65** (ขาวบน emerald `rgb(0,153,102)`) — วัดซ้ำ 2026-12-23 · ข้อความ "จัดการหมวดหมู่สินค้าและข้อมูลร้าน" วัดจริงได้ **4.54** บน `#fafafa` / 4.74 บนขาว (ผ่าน AA; ค่าเดิม "4.33" ไม่ถูกต้อง)
- ⚠️ Touch target 44px มีใน CSS (`pointer: coarse`) แต่ยังยืนยันบนเครื่องจริงไม่ได้
- ❌ คงค้าง: owner ไม่มี sidebar จริง · table scroll semantics · rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session ไม่มี revocation · `/api/images` ไม่มี tenant auth · login timing · CSP เต็มรูปแบบ/JWT revoke
- ℹ️ (2026-12-21) Login ใช้ได้เฉพาะร้าน RLC626H; ชุด master RPCDAAX ยังไม่ถูก seed → **2026-12-24**: seed ครบแล้ว ล็อกอิน master ผ่านทุกบัญชี (RPCDAAX/RPCDBBX/RPUAAAX)

---

## 10) รีเทสต์ทุกบัญชี/ทุกฟีเจอร์ 2026-12-24 (คลิกจริงบน deployed)

> deployed `https://micro-business-pharmacy.vercel.app` · HEAD ตอนทดสอบ `3ffb23a` · ภาพ: `screenshots/`

### บัญชีที่ทดสอบ
| บัญชี | ร้าน | portal | ผลล็อกอิน | nav ที่เห็น |
|---|---|---|---|---|
| U15 `owner.pharm@exc.example.test` | RPCDAAX | owner | ✅ | ครบทุกเมนู (admin) |
| U16 `pharmacist@exc.example.test` | RPCDAAX | staff | ✅ | ภาพรวม · ใบสั่งยา · คลังยา · ทะเบียนยา · รายงาน · help/terms/legal/privacy (ไม่มี POS/บุคลากร/ตั้งค่า) |
| U17 `cashier.pharm@exc.example.test` | RPCDAAX | staff | ✅ | ภาพรวม · POS · ใบสั่งยา · คลังยา · help/terms/legal/privacy (ไม่มีทะเบียนยา/รายงาน/บุคลากร/ตั้งค่า) |
| owner email + `RPCDBBX` / `RPUAAAX` | 2 ร้าน | owner | ✅ (200) | ตาม role admin |

### ฟีเจอร์ที่คลิก/กรอกจริงและผ่าน
- Owner dashboard มี sidebar มาตรฐาน (270px, drawer มือถือ, header 96px)
- POS: เพิ่มยา → ชำระเงินสด → "ชำระเงินสำเร็จ" (INV-20261224-0001 ฿20.00)
- ใบสั่งยา: สร้างใหม่ → ลิสต์ขึ้นเองหลังบันทึก (มี loading state)
- คลังยา: รับเข้าล็อต `LOT-QA-2026-1224B` 15 ชิ้น exp 2028-06-30
- ทะเบียนยา: แสดง 8 รายการจาก seed (EX-PH-001..008) พร้อมชั้นยา
- รายงาน: ยอดขายวันนี้ขึ้นทันที (หลังแก้ default date)
- บุคลากร: แสดง U15–U17
- ตั้งค่า: 4 แท็บ (หมวดหมู่ 7 รายการ · ข้อมูลร้าน · เชื่อมต่อ Core · License)
- ใบเสร็จ `/receipt/[id]`: เปิดได้ (target=_blank จากรายงาน)
- Public: `/`, `/login`, `/owner/login`, `/staff/login`, `/register`, `/terms`, `/privacy`, `/help`, `/legal`

### ปัญหาที่พบ + สถานะ
| ID | ปัญหา | ระดับ | สถานะ |
|---|---|---|---|
| PHARM-24-01 | หน้า staff ไม่ตรวจ role ระดับหน้า: cashier เปิด `/staff/users`, `/staff/settings`, `/staff/products`, `/staff/reports` ด้วย URL ได้; pharmacist เปิด `/staff/users`, `/staff/settings`, `/staff/pos` ได้ (API ยังกันอยู่) | 🔴 | ✅ แก้แล้ว `83255ab` (proxy role gate; ทดสอบ local แล้ว) |
| PHARM-24-02 | รายงาน default ช่วงวันใช้ UTC → หลังเที่ยงคืนถึง 07:00 น. แสดงของเมื่อวานและซ่อนยอดขายวันนี้ | 🟠 | ✅ แก้แล้ว `83255ab` (Asia/Bangkok; ทดสอบ local เห็นยอดวันนี้) |
| PHARM-24-03 | หน้า `/staff/products` ใช้เวลาโหลด > 2s (จับภาพแรกเจอ "กำลังโหลด...") | 🟠 | เปิดอยู่ (latency) |
| PHARM-24-04 | ตารางล็อตยา: `role=region` + aria-label มีจริงบน deployed | ✅ | ปิดแล้ว |

### หมายเหตุ
- ข้อจำกัด: เครื่องทดสอบไม่ใช่จอสัมผัส จึงยืนยัน touch target 44px บนอุปกรณ์จริงไม่ได้
- ระหว่างทดสอบ เบราว์เซอร์ใช้ร่วมกับ session อื่น ทำให้บางครั้ง cookie หลุด — ทุกผลข้างต้นทดสอบใหม่แบบสดในครั้งเดียวจนจบ
