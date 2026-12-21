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
| PHARM-21-01 | ทุกหน้าใน sidebar | **Terms และ Privacy ไม่มีลิงก์ใน sidebar** — sidebar ของ staff มีแค่ Help ส่วน owner dashboard ไม่มีทั้ง 3 หน้า | 🔴 Blocker (ตามเงื่อนไขบังคับของพี่ฆัง) | ต้องมีลิงก์ Terms / Privacy / Help ทั้ง 3 อยู่ใน sidebar | ❌ ต้องแจ้งพี่ฆัง |
| PHARM-21-02 | `/owner/dashboard` | ไม่มี sidebar navigation เลย มีเพียงการ์ด 4 ใบ (products/users/settings/staff) และไม่มี Terms/Privacy/Help | 🟠 Friction | หน้า owner ควรมี sidebar ที่มีครบ 3 หน้า | ❌ ต้องแจ้งพี่ฆัง |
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
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ❌ **ไม่มี** (มีเฉพาะลิงก์ที่หน้า login/register และหน้า Help) | 10 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · กฎหมายที่ใช้บังคับ — **ยังไม่มีหัวข้อทรัพย์สินทางปัญญา (ลิขสิทธิ์โลโก้/เนื้อหา/ซอฟต์แวร์) และไม่มีนโยบายคืนเงิน/เปลี่ยนสินค้าแยกชัดเจน** |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ❌ **ไม่มี** (มีเฉพาะลิงก์ที่หน้า login/register และหน้า Help) | ครบโครง PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · แก้ไขนโยบาย — **มี placeholder `[ชื่อนิติบุคคล]` `[ที่อยู่]` `[อีเมลติดต่อ]` `[X วัน]` `[X ปี]` และยังไม่มีอีเมล/ช่องทางติดต่อ DPO จริง** |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ⚠️ **มีใน sidebar ของ staff เท่านั้น** (owner dashboard ไม่มี) | ช่องทางติดต่อ · คำถามที่พบบ่อย · เอกสารที่เกี่ยวข้อง (Terms/Privacy/Legal) — **ช่องทางติดต่อยังเป็นข้อความ "ติดต่อผู้ดูแลร้านของท่าน" ไม่มีอีเมล/เบอร์/ช่องทางสนับสนุนตรง** |

### ตรวจ sidebar ทีละพอร์ทัล (คลิก/open จริง)

| พื้นที่ | Terms | Privacy | Help |
|---|---|---|---|
| Staff workspace (`/staff/*`, sidebar ซ้าย) | ❌ | ❌ | ✅ |
| Owner dashboard (`/owner/dashboard`) | ❌ | ❌ | ❌ |
| Landing / Legal pages | ไม่มี sidebar | ไม่มี sidebar | ไม่มี sidebar |
| Login pages (`/owner/login`, `/staff/login`) | มีลิงก์ในฟอร์ม (ไม่ใช่ sidebar) | มีลิงก์ในฟอร์ม (ไม่ใช่ sidebar) | ❌ |

**สรุปให้พี่ฆัง:** หน้า Terms / Privacy / Help มีอยู่จริงและเปิดได้ทั้ง 3 หน้า แต่ **เงื่อนไข "ลิงก์ทั้ง 3 ต้องอยู่ใน sidebar" ยังไม่ผ่าน** — sidebar มีแค่ Help (เฉพาะ staff) ส่วน Terms และ Privacy ไม่มีใน sidebar ที่ไหนเลย และ owner dashboard ไม่มีทั้ง 3 หน้า → ต้องแก้ที่เมนู sidebar ของทั้ง owner และ staff

> **อัปเดต 2026-12-21 (retest #2):** dev แจ้งแก้ที่ commit `8771175` แล้ว — ดูข้อ 8 ด้านล่าง (ตรวจโค้ดยืนยันแล้ว, ตรวจบนจอจริงยังทำไม่ได้เพราะ login ไม่ผ่าน)

## 6) หมายเหตุความจริง

- ภาพ Terms/Privacy เป็นภาพหน้าจอแรก (viewport) เพราะการจับภาพเต็มหน้าของหน้าที่ยาวกว่าจอเกิดการซ้ำของภาพจากตัวจับภาพเอง ไม่ใช่เนื้อหาซ้ำในหน้าเว็บ (ตรวจ DOM แล้วมี `h1` เดียวและข้อความไม่ซ้ำ)
- `/login`, `/owner/login`, `/staff/login` เมื่อล็อกอินอยู่จะถูกพาไป `/owner/dashboard` อัตโนมัติ — ภาพที่เก็บเป็นสถานะตอนออกจากระบบแล้ว
- `/staff/reports` ไม่มีลิงก์ใน sidebar แต่เข้าถึงได้ด้วย URL ตรง
- หน้า `/staff/prescriptions` และ `/staff/reports` ใช้เวลาโหลดหลายวินาที (รอ 4–5 วินาทีใน browser)

## 7) เอกสารตรวจเพิ่มเติม (2026-12-21)

- [Mobile Audit (375/320px + MWG)](Micro-Business-Pharmacy-MOBILE-AUDIT.md) — ภาพมือถือครบ 19 หน้า: `screenshots-mobile/`
- [UX/UI Acceptance Report](Micro-Business-Pharmacy-UX-ACCEPTANCE.md) — WCAG 2.2 AA · Nielsen · E1–E8 (ผล: ไม่ผ่านเกณฑ์เข้ม, S2 4 ข้อ, ไม่มี S1)
- [Web Security Review](Micro-Business-Pharmacy-SECURITY-REVIEW.md) — source review ครบ 30 API routes: ไม่พบ Critical/High/IDOR · 2 Medium (rate limit in-memory, upload ไม่จำกัดขนาด/ไม่ตรวจ magic bytes) · 6 Low · unit tests 14/14 ผ่าน
- สรุปสถานะ: Terms/Privacy ยังไม่มีใน sidebar (ข้อ 5) · reports toolbar ถูกตัดบนมือถือ · drawer/ตารางยังไม่ผ่าน a11y · security: ควรแก้ rate limit และ upload size/content ก่อน production จริง

## 8) Retest #2 หลัง dev แก้ (commit `8771175`, 2026-12-21)

> dev แจ้ง: Owner dashboard เพิ่ม Terms/Privacy/Help · staff sidebar เพิ่ม "รายงานยอดขาย" · upload จำกัด 4MB + ตรวจ magic bytes · เอกสาร `77b2023`
> กติกา: ถือว่า "ผ่าน" เฉพาะสิ่งที่เปิด deployed แล้วเห็นจริง

| รายการที่ dev แจ้ง | ตรวจโค้ดในเครื่องที่ `8771175` | ตรวจบน deployed จริง | สรุป |
|---|---|---|---|
| Owner dashboard มี Terms/Privacy/Help | ✅ `app/owner/dashboard/page.tsx:47-49` | ❓ เข้า owner dashboard ไม่ได้ (login ไม่ผ่าน) | ยังยืนยันไม่ได้ |
| Staff sidebar มี `/staff/reports` | ✅ `components/staff/shell.tsx:28` | ❓ เข้า staff workspace ไม่ได้ | ยังยืนยันไม่ได้ |
| Staff sidebar มี Terms/Privacy/Help ครบ | ✅ `components/staff/shell.tsx:36-37` (+Help) — มาจาก commit ก่อนหน้า `fbca0a8` | ❓ | ยังยืนยันไม่ได้ (รายงานเดิมของผมเป็น deploy เก่ากว่า `fbca0a8`) |
| Upload จำกัด 4MB + magic bytes | ✅ `app/api/upload/route.ts` (MAX_BYTES 4MB, ตรวจ PNG/JPEG/GIF/WEBP/AVIF) | ❓ ไม่ได้ทดสอบอัปโหลด (ต้อง login + เขียน blob) | ตรวจโค้ดผ่าน |

**ยืนยันได้จริงบน deployed (หน้า public):**
- `/help` มีฟอร์ม "ส่งข้อความถึงทีมงาน" (1 form, 2 inputs) + `grids@microtronic.biz` → build รวม commit `52c84aa`
- `/terms` และ `/privacy` แสดงชื่อนิติบุคคล/ที่อยู่/อีเมลจริง (ไม่ใช่ `[ชื่อนิติบุคคล]`) → build รวม commit `a1be2e1`
- หน้า `/owner/login` และ `/staff/login` มีลิงก์ Terms/Privacy ในฟอร์ม
- ทั้งสอง commit เก่ากว่า `8771175` → deploy นี้เป็น build ใหม่กว่า `52c84aa` สอดคล้องกับคำว่า deploy แล้ว (แต่มองไม่เห็น commit id จากหน้าเว็บ)

**Blocker ของการตรวจบนจอจริง (ต้องให้พี่ฆังช่วย):**
- บัญชี QA เก่า `qa.test.pharm...` / ร้าน `RYTZ5YJ` → deployed ตอบ "อีเมลหรือรหัสผ่านไม่ถูกต้อง" (ถูก retire ตาม `Developer-Team/README.md`)
- บัญชีกลาง U15 `owner.pharm@exc.example.test` / `RPCDAA` → deployed ตอบ "อีเมลหรือรหัสผ่านไม่ถูกต้อง" เช่นกัน
- ต้องได้บัญชีทดสอบที่ใช้งานได้บน deployed นี้ 1 บัญชี จึงจะคลิกยืนยัน owner dashboard / staff sidebar ได้ (ไม่เดารหัสซ้ำ)

**ยังไม่ถูกแก้จากรายงานมือถือ:** reports toolbar ถูกตัด (MOB-21-01), touch target <44, input 14px, table scroll ไม่มี semantics, drawer ไม่มี focus trap/Escape, contrast ข้อความรอง — dev ไม่ได้แจ้งแก้รายการเหล่านี้ในรอบนี้
