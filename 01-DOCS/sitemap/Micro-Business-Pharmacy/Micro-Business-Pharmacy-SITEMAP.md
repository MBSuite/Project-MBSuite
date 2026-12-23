# Site Map ละเอียด — Micro-Business-Pharmacy

> ตรวจจริงด้วย browser บน deployed 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 19/19 route pattern จาก `app/**/page.tsx`) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL: https://micro-business-pharmacy.vercel.app · บัญชีที่ใช้: QA Owner `qa.test.pharm.1797109152166@example.com` (ร้าน `RYTZ5YJ`, portal owner)

## สรุป

- **19 route patterns** จาก `app/**/page.tsx`: landing 1 · owner/auth/legal 9 · staff workspace 8 (ใน sidebar 7 + `/staff/reports` 1 ที่ไม่อยู่ใน sidebar) · receipt dynamic 1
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
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ 10 หัวข้อ | ✅ (เนื้อหายังไม่ครบ — ดูหัวข้อ 5) |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว 10 หัวข้อ | ✅ (มี placeholder — ดูหัวข้อ 5) |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน: ช่องทางติดต่อ / FAQ / เอกสารที่เกี่ยวข้อง | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย: ผู้ให้บริการ / เอกสารที่เกี่ยวข้อง / สิทธิ์การใช้งาน | ✅ |

## 2) Owner Portal

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/owner/dashboard`](screenshots/owner__dashboard.png) | "ยินดีต้อนรับ QA Tester" + ข้อมูลร้าน RYTZ5YJ + การ์ด 4 ใบ (ทะเบียนยา/บุคลากร/ตั้งค่าร้าน/หน้าปฏิบัติงาน) | 🟠 PHARM-21-02 |

## 3) Staff Workspace (sidebar)

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ภาพรวมงานจ่ายยา + ล็อตยาใกล้หมดอายุ + ล็อตคงเหลือ | ✅ |
| [`/staff/pos`](screenshots/staff__pos.png) | ขายหน้าร้าน (POS) — เลือกยา, ตะกร้า, ชำระเงิน | ✅ |
| [`/staff/prescriptions`](screenshots/staff__prescriptions.png) | รายการใบสั่งยา (ยังไม่มีใบสั่งยา) + ปุ่มเพิ่ม | 🟠 PHARM-21-03 |
| [`/staff/stock-batches`](screenshots/staff__stock-batches.png) | คลังยาและล็อตยา: ฟอร์มรับเข้าล็อต + รายการล็อต | ✅ |
| [`/staff/products`](screenshots/staff__products.png) | ทะเบียนยา: QA Category > QA Paracetamol 500 (แก้ไข/ซ่อน/ลบ) | ✅ |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงาน + ปุ่มเพิ่มพนักงาน | ✅ |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าร้าน 4 แท็บ: หมวดหมู่ / ข้อมูลร้าน / เชื่อมต่อ Core / License | ✅ |
| [`/staff/reports`](screenshots/staff__reports.png) | รายงานยอดขาย (ยอดขายรวม ฿15.00 · 1 ใบสั่งชำระ · ดาวน์โหลด CSV) — **ไม่มีลิงก์ใน sidebar** | 🟠 PHARM-21-04 |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน (อยู่ใน sidebar ของ staff) | ✅ |

## 4) Dynamic / Receipt

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/receipt/[id]`](screenshots/receipt__6ff9dae0.png) | ใบเสร็จรับเงิน INV-20261221-0001 · QA Paracetamol 500 ×1 · ฿15.00 · เงินสด · พิมพ์ใบเสร็จ / กลับ Dashboard | ✅ |

## 5) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติมของพี่ฆัง) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ / ที่ยังขาด |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ staff sidebar · ✅ owner dashboard (inline) | 10 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · กฎหมายที่ใช้บังคับ — **ยังไม่มีหัวข้อทรัพย์สินทางปัญญา (ลิขสิทธิ์โลโก้/เนื้อหา/ซอฟต์แวร์) และไม่มีนโยบายคืนเงิน/เปลี่ยนสินค้าแยกชัดเจน** |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ staff sidebar · ✅ owner dashboard (inline) | ครบโครง PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · แก้ไขนโยบาย — **มี placeholder `[ชื่อนิติบุคคล]` `[ที่อยู่]` `[อีเมลติดต่อ]` `[X วัน]` `[X ปี]` และยังไม่มีอีเมล/ช่องทางติดต่อ DPO จริง** |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ staff sidebar · ✅ owner dashboard (inline) | ช่องทางติดต่อ · คำถามที่พบบ่อย · เอกสารที่เกี่ยวข้อง (Terms/Privacy/Legal) — **ช่องทางติดต่อยังเป็นข้อความ "ติดต่อผู้ดูแลร้านของท่าน" ไม่มีอีเมล/เบอร์/ช่องทางสนับสนุนตรง** |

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
- `/staff/reports` ไม่มีลิงก์ใน sidebar แต่เข้าถึงได้ด้วย URL ตรง (แก้แล้ว 2026-12-21 รอบ 2 — มีใน sidebar)
- หน้า `/staff/prescriptions` และ `/staff/reports` ใช้เวลาโหลดหลายวินาที (รอ 4–5 วินาทีใน browser)

## 7) เอกสารตรวจเพิ่มเติม (2026-12-21)

- [Mobile Audit (375/320px + MWG)](Micro-Business-Pharmacy-MOBILE-AUDIT.md) — ภาพมือถือครบ 19 หน้า: `screenshots-mobile/`
- [UX/UI Acceptance Report](Micro-Business-Pharmacy-UX-ACCEPTANCE.md) — WCAG 2.2 AA · Nielsen · E1–E8 (ผล: ไม่ผ่านเกณฑ์เข้ม, S2 4 ข้อ, ไม่มี S1)
- [Web Security Review](Micro-Business-Pharmacy-SECURITY-REVIEW.md) — source review ครบ 30 API routes: ไม่พบ Critical/High/IDOR · 2 Medium (rate limit in-memory, upload ไม่จำกัดขนาด/ไม่ตรวจ magic bytes) · 6 Low · unit tests 14/14 ผ่าน
- [AUDIT-CONTEXT.md](../../../00-PRODUCTS/Micro-Business-Pharmacy/AUDIT-CONTEXT.md) (ย้ายไป repo ของ Pharmacy แล้ว) — บริบท handoff: ขอบเขต, เอกสาร, ผลล็อกอิน, สิ่งที่ค้าง, ข้อจำกัด, กติกา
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
- ❌ ลองชุดใน `TEST-DATA-MASTER.md` ด้วย: U15 `owner.pharm@exc.example.test` (ร้าน RPCDAA, portal owner) และ U16 `pharmacist@exc.example.test` (portal staff) ต่างได้ 401 บน deployment นี้ → ชุด master data ยังไม่ถูก seed ลง production ของ Pharmacy; ชุดที่ใช้งานได้ตอนนี้คือร้านที่สมัครใหม่ RLC626H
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
- ⚠️ **แก้ใน code แต่ยังไม่ deploy:** `/legal` ใน staff sidebar (`components/staff/shell.tsx:33`)
- ❌ **ยังไม่แก้:** reports toolbar ถูกตัดบนมือถือ (inner toolbar กว้าง 459px ไม่ wrap) · contrast ข้อความรอง · ตาราง dashboard ไม่มี scroll semantics · drawer ไม่มี `aria-expanded`/Escape/focus trap/`inert` · touch target <44px และ input 14px · ไม่มี `dvh`/safe-area · owner ไม่มี sidebar จริง · rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session 7 วันไม่มี revocation · `/api/images` เปิด · ไม่มี CSP · login timing
- ❓ **ยังไม่ยืนยัน:** latency ของ prescriptions/reports

รายละเอียดเต็ม: `00-PRODUCTS/Micro-Business-Pharmacy/AUDIT-CONTEXT.md` (ผลตรวจซ้ำ 2026-12-23)

## 11) รีเทสต์ 2026-12-23 รอบ 2 — commit `213bd1f` (deployed)

- ✅ **ผ่านจริง:** drawer a11y (focus trap, Escape, `aria-expanded`, `aria-modal`, `inert`, คืนโฟกัส) · reports toolbar wrap ที่ 375/320 (ไม่ถูกตัด) · input 16px บนมือถือ · CSP + `X-Frame-Options: DENY` (ยืนยัน header บน deployed) · `/legal` ใน sidebar · typecheck ผ่าน
- ⚠️ **บางส่วน:** safe-area ทำเฉพาะซ้าย/ขวา ยังไม่มี top/bottom; CSP เป็นชุดจำกัด (ไม่มี default-src/script-src)
- ❌ **ยังเปิด:** contrast ข้อความรอง · ตาราง dashboard ไม่มี scroll semantics · owner ไม่มี sidebar จริง · rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session ไม่มี revocation · `/api/images` เปิด · login timing
- ❓ ยังไม่ยืนยัน: latency prescriptions/reports · touch target บนเครื่องสัมผัสจริง

รายละเอียดเต็ม: `00-PRODUCTS/Micro-Business-Pharmacy/AUDIT-CONTEXT.md` (ผลตรวจซ้ำ 2026-12-23 รอบ 2)

## 12) รีเทสต์ 2026-12-23 รอบ 4 — `e8b9f0f` + `1e91678`

- ✅ **Contrast ผ่านแล้ว:** ไม่เหลือ `#6d8270` ใน code และวัด live ที่ 375px บน `/owner/dashboard`, `/help`, `/register` ไม่มีข้อความใดต่ำกว่า 4.5:1
- ℹ️ **Touch target:** มีกฎ 44px สำหรับ `nav a` / `aside a` แล้วใน CSS (`pointer: coarse`) แต่ยังยืนยันบนเครื่องสัมผัสจริงไม่ได้
- ❌ ยังค้าง: rate limit · license key · SESSION_SECRET · session revocation · `/api/images` · login timing · owner sidebar · table semantics · CSP เต็มรูปแบบ

## 12) รีเทสต์ 2026-12-23 รอบ 4 — contrast `e8b9f0f` + touch `1e91678`

- ✅ **Contrast ผ่านครบ:** ไม่เหลือ `#6d8270` ในโค้ด (0 จุด) · วัดบน deployed 4 หน้า (`/owner/dashboard`, `/help`, `/login`, `/register`) ไม่มีคู่สีใดต่ำกว่า 4.5:1
- ✅ **Touch target (โค้ด):** เพิ่มกฎ 44px ให้ `nav a` / `aside a` เมื่อ `pointer: coarse`
- ⚠️ Touch target ยังยืนยันบนเครื่องสัมผัสจริงไม่ได้ใน environment นี้
- ❌ ยังค้าง: rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session ไม่มี revocation · `/api/images` ไม่มี tenant auth · login timing · owner ไม่มี sidebar จริง · table scroll semantics · CSP เต็มรูปแบบ/JWT revoke

## 13) ตรวจเอกสารซ้ำ 2026-12-23 — สถานะ canonical

- ✅ Contrast ของ `#6d8270` แก้หมดแล้ว (0 จุด)
- ❌ แต่ยังมี contrast จุดอื่นต่ำกว่า AA: ปุ่ม "เพิ่ม" ที่ `/staff/settings` = 3.65 (ขาวบน emerald-600) · ข้อความ "จัดการหมวดหมู่สินค้าและข้อมูลร้าน" = 4.33
- ⚠️ Touch target 44px มีใน CSS (`pointer: coarse`) แต่ยังยืนยันบนเครื่องจริงไม่ได้
- ❌ คงค้าง: owner ไม่มี sidebar จริง · table scroll semantics · rate limit in-memory · license key plaintext · SESSION_SECRET ใช้ร่วม · session ไม่มี revocation · `/api/images` ไม่มี tenant auth · login timing · CSP เต็มรูปแบบ/JWT revoke
- ℹ️ Login ใช้ได้เฉพาะร้าน RLC626H; ชุด master data RPCDAAX ยังไม่ถูก seed
