# Site Map ละเอียด — Micro-Business-Rental

> ตรวจจริงด้วย browser เมื่อ 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 15/15) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL ที่ตรวจ: http://localhost:3000 (dev server ในเครื่อง, Next.js 16.4.6 + Turbopack, ฐานข้อมูล dev `mbs-rental-dev-pg` port 54334) · บัญชีที่ใช้: admin (`admin@menu.local`, ร้านรหัส `1` "ร้านทดสอบ Rental")

## สรุป

- **15 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น Public/landing 1 · Auth 2 · Legal/Help 4 · Staff หลังล็อกอิน 8
- คลิกเปิดจริงครบทั้ง 15 route และถ่ายภาพหลักฐานทุกหน้า (desktop: `screenshots/` · mobile: `screenshots-mobile/`)
- ✅ ใช้งานได้ปกติ 15 หน้า · 🟠 มีข้อสังเกต 7 ข้อ (ไม่ถึงขั้นพัง แต่ควรแก้)
- ไม่มี route แบบ dynamic (`[id]`) ในเว็บนี้ ณ วันนี้ — ทุกหน้าเป็นหน้าระดับบน
- **Mobile check (2026-12-21):** เปิดทุกหน้าในขนาดจอ 390×844 และทดสอบความกว้างต่ำสุด 320 CSS px ตาม WCAG 1.4.10 → **ไม่มีหน้าไหนมี horizontal overflow** ทุกหน้าปรับเป็น layout มือถือได้

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะ |
|---|---|---|---|---|---|
| RENTAL-21-01 | ทั่วทั้งแอป (sidebar ของ staff) | Terms และ Privacy **ไม่มีลิงก์ใน sidebar** มีเฉพาะ Help | 🟠 Friction | 3 หน้าสำคัญ (Terms/Privacy/Help) ต้องมีลิงก์ใน sidebar | ❌ ยังไม่ผ่าน |
| RENTAL-21-02 | ทุกหน้าใน staff | เมนูที่กำลังเปิดอยู่มี `href=""` (ลิงก์ว่าง) กดแล้วไม่ไปไหน | 🟠 Friction | เมนู active ต้องยังชี้ไป route ของตัวเอง | ❌ ยังไม่ผ่าน |
| RENTAL-21-03 | `/` | โลโก้ "FIELDNOTE / RENTAL" เป็นลิงก์ `href=""` และชื่อแบรนด์ไม่ตรงกับ "Rental Suite" ที่ใช้ที่อื่น | 🟠 Friction | โลโก้ต้องกดได้ หรือไม่ต้องเป็นลิงก์ และชื่อแบรนด์ต้องสอดคล้องกัน | ❌ ยังไม่ผ่าน |
| RENTAL-21-04 | `/staff/login` | มีหน้านี้จริง แต่ไม่มีใน sidebar และเมื่อล็อกอินอยู่จะแสดงฟอร์มล็อกอินซ้อนใน staff shell | 🟢 Delight/ปรับปรุง | ควรเป็นหน้าเดี่ยวหรือลิงก์ให้ชัดเจน | 🟠 ข้อสังเกต |
| RENTAL-21-05 | `/legal` | มีหน้าจริง แต่ไม่มีลิงก์จาก sidebar (เข้าถึงได้เฉพาะจากท้ายหน้า Terms/Privacy) | 🟢 ปรับปรุง | เอกสารกฎหมายควรเข้าถึงได้ง่าย | 🟠 ข้อสังเกต |
| RENTAL-21-06 | ทุกหน้า (โหมดมือถือ) | ปุ่ม/ตัวควบคุมหลายตัวเล็กกว่า 44×44 CSS px: เปิดเมนู 40×40 · ปิดเมนู 36×36 · ปุ่มกรอง/แท็บ/สร้าง 24–38 px สูง · Edit/Delete 28–34 px | 🟠 Friction | touch target ≥ 44×44 (WCAG 2.5.5 / MWG form-factor-adaptation) | ❌ ยังไม่ผ่าน |
| RENTAL-21-07 | ทุกหน้า (โหมดมือถือ) | ไม่มี `viewport-fit=cover` / `env(safe-area-inset-*)` ให้ fixed top bar — บนมือถือที่มีรอยบาก (โดยเฉพาะแนวนอน) แถบเมนูอาจทับ system UI | 🟢 ปรับปรุง | fixed/edge UI ต้องเผื่อ safe area (MWG form-factor-adaptation) | 🟠 ข้อสังเกต |

## 1) Public / Landing

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Landing "ทรัพย์สินทุกชิ้น มีประวัติที่ตามได้" — แนะนำ 4 ฟังก์ชัน (ทรัพย์สิน · สัญญา · ค่าเช่า · บำรุงรักษา) + ปุ่ม "เข้าสู่ระบบผู้ดูแล" | 🟠 RENTAL-21-03 |

## 2) Auth (เข้าสู่ระบบ / สมัคร)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/login`](screenshots/login.png) | ฟอร์มล็อกอินพนักงาน: อีเมล · รหัสผ่าน · รหัสร้าน (เฉพาะอีเมลที่ใช้ร่วมหลายร้าน) + ลิงก์ Terms/Privacy + ลิงก์สมัครร้าน | ✅ |
| [`/register`](screenshots/register.png) | สมัครเปิดร้าน Rental ใหม่ (ระบบสร้างรหัสร้านให้) | ✅ |
| [`/staff/login`](screenshots/staff__login.png) | หน้าล็อกอินสำหรับ staff (แสดงใน staff shell เมื่อมี session) | 🟠 RENTAL-21-04 |

## 3) Legal / Help

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว (PDPA) | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมายและการติดต่อ | 🟠 RENTAL-21-05 |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน | ✅ |

## 4) Staff (หลังล็อกอิน)

Sidebar ที่เห็นจริง (เรียงตามบนลงล่าง): ภาพรวมทรัพย์สิน · ทรัพย์สิน · สัญญาเช่า · งวดค่าเช่า · บำรุงรักษา · ทีมงาน · ตั้งค่าธุรกิจ · ช่วยเหลือและสนับสนุน
— **ไม่มี Terms และ Privacy**

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ภาพรวม: ทรัพย์สินพร้อมเช่า · สัญญาที่ยังมีผล · ค่าเช่ารอรับชำระ · ทะเบียนทรัพย์สิน · งานบำรุงรักษาที่ยังไม่ปิด | ✅ |
| [`/staff/assets`](screenshots/staff__assets.png) | ทะเบียนทรัพย์สิน — เพิ่ม/แก้ไข/ลบ | ✅ |
| [`/staff/contracts`](screenshots/staff__contracts.png) | สัญญาเช่า + ข้อมูลผู้เช่า | ✅ |
| [`/staff/rents`](screenshots/staff__rents.png) | งวดค่าเช่า + บันทึกการชำระ | ✅ |
| [`/staff/maintenance`](screenshots/staff__maintenance.png) | บำรุงรักษา (สถานะว่าง: "ยังไม่มีงานบำรุงรักษา") | ✅ |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงานและสิทธิ์ (ใช้ 3/2 บัญชี) | ✅ |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าระบบ — หมวดหมู่ · ข้อมูลธุรกิจ · เชื่อมต่อ Core | ✅ |

## 5) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ❌ ไม่มี | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · **ทรัพย์สินทางปัญญา** · **การคืนเงินและการยกเลิก** · กฎหมายที่ใช้บังคับ |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ❌ ไม่มี | ครบตาม PDPA 11 หัวข้อ: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · ติดต่อผู้ควบคุม/DPO · แก้ไขนโยบาย |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี | ช่องทางติดต่อ · คำถามที่พบบ่อย (3 ข้อ) · เอกสารที่เกี่ยวข้อง — หมายเหตุ: อีเมลยังเป็นข้อความแทน (ยังไม่ได้ตั้ง `SUPPORT_EMAIL`) |

**สรุปให้พี่ฆัง:** ครบทั้ง 3 หน้ามีอยู่จริงและเปิดได้ แต่ **Terms และ Privacy ยังไม่มีลิงก์ใน sidebar** (มีเฉพาะ Help) → ยังไม่ผ่านเงื่อนไข RENTAL-21-01

## 6) Mobile / Responsive check (390×844 + 320 CSS px)

ตรวจด้วย Modern Web Guidance: `form-factor-adaptation` · `responsive-design` · `navbar` · `responsive-table` · ภาพหลักฐานอยู่ใน `screenshots-mobile/`

| Route | Mobile screenshot | เลย์เอาต์มือถือ | Overflow ที่ 320px |
|---|---|---|---|
| `/` | [home.png](screenshots-mobile/home.png) | ✅ การ์ดเรียงแนวตั้ง | ไม่มี |
| `/login` | [login.png](screenshots-mobile/login.png) | ✅ ฟอร์มกว้างเต็มพื้นที่ | ไม่มี |
| `/register` | [register.png](screenshots-mobile/register.png) | ✅ ฟอร์มเรียงแนวตั้ง | ไม่มี |
| `/terms` | [terms.png](screenshots-mobile/terms.png) | ✅ เอกสารอ่านได้ | ไม่มี |
| `/privacy` | [privacy.png](screenshots-mobile/privacy.png) | ✅ เอกสารอ่านได้ | ไม่มี |
| `/legal` | [legal.png](screenshots-mobile/legal.png) | ✅ | ไม่มี |
| `/help` | [help.png](screenshots-mobile/help.png) | ✅ | ไม่มี |
| `/staff/login` | [staff__login.png](screenshots-mobile/staff__login.png) | ✅ | ไม่มี |
| `/staff/dashboard` | [staff__dashboard.png](screenshots-mobile/staff__dashboard.png) | ✅ การ์ดสรุปเรียงแนวตั้ง | ไม่มี |
| `/staff/assets` | [staff__assets.png](screenshots-mobile/staff__assets.png) | ✅ ตารางเปลี่ยนเป็นการ์ด | ไม่มี |
| `/staff/contracts` | [staff__contracts.png](screenshots-mobile/staff__contracts.png) | ✅ ตารางเปลี่ยนเป็นการ์ด | ไม่มี |
| `/staff/rents` | [staff__rents.png](screenshots-mobile/staff__rents.png) | ✅ | ไม่มี |
| `/staff/maintenance` | [staff__maintenance.png](screenshots-mobile/staff__maintenance.png) | ✅ | ไม่มี |
| `/staff/users` | [staff__users.png](screenshots-mobile/staff__users.png) | ✅ | ไม่มี |
| `/staff/settings` | [staff__settings.png](screenshots-mobile/staff__settings.png) | ✅ แท็บเรียงเป็นแถว | ไม่มี |
| เมนู drawer | [staff__menu-drawer.png](screenshots-mobile/staff__menu-drawer.png) | ✅ เปิดด้วยปุ่ม "เปิดเมนู" ได้ (ปุ่มมี aria-label) | — |

### สรุปตามมาตรฐาน / guidance

| หัวข้อ | ผล |
|---|---|
| ไม่มี horizontal overflow ที่ 320–390 px (WCAG 1.4.10) | ✅ ผ่าน ทุกหน้า |
| ตาราง/รายการข้อมูลปรับเป็นการ์ดบนจอเล็ก (responsive-table) | ✅ ผ่าน |
| Navigation บนมือถือเป็น drawer + ปุ่มมี accessible name + `aria-current` (navbar) | ✅ ผ่าน (ใช้งานได้) แต่เป็น drawer แบบกำหนดเอง ไม่ใช่ native popover |
| `lang="th"` และ viewport `width=device-width` | ✅ ผ่าน |
| Touch target ≥ 44×44 (WCAG 2.5.5 / form-factor-adaptation) | ❌ ไม่ผ่าน — RENTAL-21-06 |
| Safe area สำหรับจอมีรอยบาก | 🟠 ยังไม่มี — RENTAL-21-07 |
| Terms / Privacy ใน sidebar | ❌ ไม่มี (RENTAL-21-01) |
| เป็น "mobile app" แบบติดตั้งได้ (PWA) | 🟠 ยังไม่มี manifest/service worker — ใช้ผ่าน browser มือถือได้ แต่ติดตั้งลงหน้าจอโฮมไม่ได้ |

> สรุปสั้น: เว็บนี้เป็น **responsive web app** ที่เปิดบนมือถือได้ทุกหน้า และผ่านเกณฑ์ layout/overflow หลัก แต่ยังไม่ใช่ native/PWA app และ touch target หลายปุ่มเล็กกว่า 44 px

## 7) หมายเหตุความจริง

- ภาพทั้งหมดถ่ายจาก **dev server ในเครื่อง** (ไม่ใช่ production) ด้วยบัญชีทดสอบในฐานข้อมูล dev; ข้อมูลบนจอเป็นข้อมูลทดสอบทั้งหมด
- ไม่มี route dynamic ใน `app/` ณ วันนี้ จึงไม่มีหน้า detail/edit/[id] ให้ถ่าย
- `/staff/dashboard` แสดงตัวเลขจริงจาก DB (1 ทรัพย์สินว่าง, 1 สัญญา active, 1 งวดชำระแล้ว) ไม่ใช่ mock
- การตรวจนี้เป็น read-only: ไม่ได้กดสร้าง/แก้/ลบข้อมูลใด ๆ
