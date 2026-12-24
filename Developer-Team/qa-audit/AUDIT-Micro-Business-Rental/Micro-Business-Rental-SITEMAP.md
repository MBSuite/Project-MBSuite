# Site Map ละเอียด — Micro-Business-Rental

> ตรวจจริงด้วย browser เมื่อ 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 15/15) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
>
> **อัปเดตสถานะจาก CODE 2026-12-23 (HEAD `32a0075`):** ส่วนสรุป/ตารางด้านล่างถูกแก้ให้ตรงกับโค้ดปัจจุบันแล้ว โดยอ้างไฟล์+บรรทัดของโค้ดเป็นหลัก
> **รีวิวจริง 2026-12-23 (local dev `http://localhost:3108`, HEAD `32a0075`, DB dev `mbs-rental-dev-pg:54334`):** ลบภาพเก่าชุด 2026-12-21 แล้วถ่ายใหม่ทั้งหมด (desktop 15 + mobile 16 + live 12) ด้วยการคลิก/กรอกจริงผ่าน Playwright+Chromium headless — สมัครร้านใหม่ (`R86EJWH`), ล็อกอิน, เปิดทุกหน้า staff, สร้างทรัพย์สิน/สัญญา/งวดค่าเช่า/งานบำรุงรักษาจริง · ภาพอ้างอิงอยู่ใน `screenshots/`, `screenshots-mobile/`, `screenshots-live/` ชุดนี้
> URL ที่ตรวจ: http://localhost:3000 (dev server ในเครื่อง, Next.js 16.4.6 + Turbopack, ฐานข้อมูล dev `mbs-rental-dev-pg` port 54334) · บัญชีที่ใช้: admin (`admin@menu.local`, ร้านรหัส `1` "ร้านทดสอบ Rental")

## สรุป

- **15 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น Public/landing 1 · Auth 2 · Legal/Help 4 · Staff หลังล็อกอิน 8
- คลิกเปิดจริงครบทั้ง 15 route และถ่ายภาพหลักฐานทุกหน้า (desktop: `screenshots/` · mobile: `screenshots-mobile/`)
- ✅ ใช้งานได้ปกติ 15 หน้า · 🟡 มีข้อสังเกตที่ยังต้องตาม (ไม่ถึงขั้นพัง) · สถานะในตาราง Findings และส่วน 8–10 ถูกปรับตาม **โค้ด HEAD `32a0075` (2026-12-23)** แล้ว; ภาพหลักฐานยังเป็นชุด 2026-12-21 และรอถ่ายใหม่
- ไม่มี route แบบ dynamic (`[id]`) ในเว็บนี้ ณ วันนี้ — ทุกหน้าเป็นหน้าระดับบน
- **Mobile check (2026-12-21):** เปิดทุกหน้าในขนาดจอ 390×844 และทดสอบความกว้างต่ำสุด 320 CSS px ตาม WCAG 1.4.10 → **ไม่มีหน้าไหนมี horizontal overflow** ทุกหน้าปรับเป็น layout มือถือได้

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะ |
|---|---|---|---|---|---|
| RENTAL-21-01 | ทั่วทั้งแอป (sidebar ของ staff) | เดิม: Terms และ Privacy ไม่มีลิงก์ใน sidebar (มีเฉพาะ Help) — ปัจจุบัน NAV มี `/terms`, `/legal`, `/privacy`, `/help` (`shell.tsx:20-23`) | 🟠 Friction | 3 หน้าสำคัญ (Terms/Privacy/Help) ต้องมีลิงก์ใน sidebar | ✅ ผ่าน (ตรวจโค้ด 2026-12-23) |
| RENTAL-21-02 | ทุกหน้าใน staff | ~~เมนู active มี `href=""`~~ — รีเช็ก DOM จริงแล้ว `aside a` ทุกตัวมี href ถูกต้อง (`/staff/dashboard` … `/help`); ค่า `/url: ""` ที่เห็นเป็นเพียงการแสดงผลของ accessibility snapshot | 🟢 ไม่ใช่ปัญหา | เมนู active ต้องยังชี้ไป route ของตัวเอง | ✅ ผ่าน (รีเช็ก 2026-12-21) |
| RENTAL-21-03 | `/` | ~~โลโก้เป็นลิงก์ว่าง~~ / ~~ชื่อแบรนด์ไม่ตรงกัน~~ — ปัจจุบันหน้าแรกใช้ `Rental Suite / MBSuite` ตรงกับแอป (`app/page.tsx:11`) | 🟢 ปรับปรุง | ใช้ชื่อแบรนด์เดียวกันทั้งระบบ | ✅ ผ่าน (ตรวจโค้ด 2026-12-23) |
| RENTAL-21-04 | `/staff/login` | เดิม: ฟอร์มล็อกอินซ้อนใน staff shell เมื่อมี session — ปัจจุบัน `redirect("/login")` (`app/staff/login/page.tsx`) | 🟢 Delight/ปรับปรุง | ควรเป็นหน้าเดี่ยวหรือลิงก์ให้ชัดเจน | ✅ ตามโค้ด |
| RENTAL-21-05 | `/legal` | มีหน้าจริง แต่ไม่มีลิงก์จาก sidebar (เข้าถึงได้เฉพาะจากท้ายหน้า Terms/Privacy) | 🟢 ปรับปรุง | เอกสารกฎหมายควรเข้าถึงได้ง่าย | ✅ ผ่าน (live 2026-12-21: `/legal` อยู่ใน sidebar) |
| RENTAL-21-06 | ทุกหน้า (โหมดมือถือ) | ปุ่ม/ตัวควบคุมหลายตัวเล็กกว่า 44×44 CSS px (จากชุดตรวจ 2026-12-21): เปิดเมนู 40×40 · ปิดเมนู 36×36 · ปุ่มกรอง/แท็บ/สร้าง 24–38 px สูง · Edit/Delete 28–34 px | 🟡 Friction | touch target ≥ 44×44 (WCAG 2.5.5 / MWG form-factor-adaptation) | 🟡 ตามโค้ด: `globals.css:39-44` บังคับ `button, [role=button], input, select, textarea { min-height: 44px }` และ `aside a[href], nav a[href]` ≥44px บน `pointer: coarse`; ตัวควบคุมอื่นผ่าน AA 24×24 · ยังไม่ได้ทดสอบบนอุปกรณ์สัมผัสจริง |
| RENTAL-21-07 | ทุกหน้า (โหมดมือถือ) | เดิม: ไม่มี `viewport-fit=cover` / `env(safe-area-inset-*)` ให้ fixed top bar — ปัจจุบันมีครบ top/bottom/left/right (`shell.tsx:83-84,99`, `layout.tsx:15`) | 🟢 ปรับปรุง | fixed/edge UI ต้องเผื่อ safe area (MWG form-factor-adaptation) | ✅ ตามโค้ด (`0183f32`) |
| RENTAL-21-08 | หลายหน้า | **Contrast ต่ำกว่า WCAG AA (4.5:1)** — วัดเมื่อ 2026-12-21: ปุ่ม "เพิ่ม" ที่ `/staff/settings` 3.65 · "Rental portfolio" ที่ dashboard 4.10 · ข้อความรอง (subtitle) 4.29–4.38 หลายหน้า · sort "ราคา/สถานะ" 4.29 · landing หลายข้อความ 4.06–4.33 · **โค้ดปรับสีเข้มขึ้นแล้ว** (`d2dba50`) | 🟠 Major (S2) | ข้อความปกติ ≥ 4.5:1 | 🟡 รอวัดซ้ำ (โค้ดแก้แล้ว ยังไม่วัด render ใหม่) |
| RENTAL-21-09 | `/staff/settings` | ปุ่ม "เพิ่ม" ไม่มี focus indicator มองเห็นได้ (outline/box-shadow = none) เมื่อกด Tab — พบเมื่อ 2026-12-21 | 🟠 Major (S2) | focus ต้องมองเห็นชัด (WCAG 2.4.7) | ✅ ตามโค้ด (`globals.css:31-36` two-tone ring) |
| RENTAL-21-10 | `/staff/dashboard`, `/staff/assets` | เดิม: ข้อความสถานะ/ประเภทเป็นอังกฤษปน UI ไทย (`available`, `standard`) — ปัจจุบันมี label ไทยแล้ว ("พร้อมให้เช่า", "ห้องธรรมชาติ" ฯลฯ) | 🟡 Minor (S3) | ใช้ภาษาของผู้ใช้ (Nielsen B2) | ✅ ตามโค้ด (`a006bd7`) |

## 1) Public / Landing

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Landing "ทรัพย์สินทุกชิ้น มีประวัติที่ตามได้" — แนะนำ 4 ฟังก์ชัน (ทรัพย์สิน · สัญญา · ค่าเช่า · บำรุงรักษา) + ปุ่ม "เข้าสู่ระบบผู้ดูแล" | ✅ (แบรนด์เป็น `Rental Suite / MBSuite` แล้ว — `app/page.tsx:11`) |

## 2) Auth (เข้าสู่ระบบ / สมัคร)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/login`](screenshots/login.png) | ฟอร์มล็อกอินพนักงาน: อีเมล · รหัสผ่าน · รหัสร้าน (เฉพาะอีเมลที่ใช้ร่วมหลายร้าน) + ลิงก์ Terms/Privacy + ลิงก์สมัครร้าน | ✅ |
| [`/register`](screenshots/register.png) | สมัครเปิดร้าน Rental ใหม่ (ระบบสร้างรหัสร้านให้) | ✅ |
| [`/staff/login`](screenshots/staff__login.png) | เข้าสู่ระบบของ staff — ปัจจุบันเป็น `redirect("/login")` (หน้าเดียวกับ `/login`; ไม่มีฟอร์มซ้อนใน staff shell แล้ว) | ✅ (สาธิตจาก `app/staff/login/page.tsx:5-7`) |

## 3) Legal / Help

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว (PDPA) | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมายและการติดต่อ | ✅ (มี `/legal` ใน sidebar — `components/staff/shell.tsx:22`) |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน | ✅ |

## 4) Staff (หลังล็อกอิน)

Sidebar ที่เห็นจริง (เรียงตามบนลงล่าง): ภาพรวมทรัพย์สิน · ทรัพย์สิน · สัญญาเช่า · งวดค่าเช่า · บำรุงรักษา · ทีมงาน · ตั้งค่าธุรกิจ · ช่วยเหลือและสนับสนุน · ข้อกำหนดการให้บริการ · ข้อมูลทางกฎหมาย · นโยบายความเป็นส่วนตัว
— **มี Terms · Legal · Privacy · Help ครบ** (`components/staff/shell.tsx:20-23`; รายการบางส่วนแสดงตาม role)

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
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ มี (`shell.tsx:21`) | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · **ทรัพย์สินทางปัญญา** · **การคืนเงินและการยกเลิก** · กฎหมายที่ใช้บังคับ |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ มี (`shell.tsx:23`) | ครบตาม PDPA 11 หัวข้อ: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · ติดต่อผู้ควบคุม/DPO · แก้ไขนโยบาย |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี (`shell.tsx:20`) | ช่องทางติดต่อ · คำถามที่พบบ่อย (3 ข้อ) · เอกสารที่เกี่ยวข้อง — หมายเหตุ: อีเมลยังเป็นข้อความแทน (ยังไม่ได้ตั้ง `SUPPORT_EMAIL`) |

**สรุปให้พี่ฆัง:** ครบทั้ง 3 หน้ามีอยู่จริง เปิดได้ และ **มีลิงก์ใน sidebar ครบทั้ง Terms · Privacy · Help** (บวก `/legal`) ตามโค้ด HEAD `32a0075` → เงื่อนไข RENTAL-21-01 ผ่านในระดับโค้ด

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
| Touch target ≥ 44×44 (WCAG 2.5.5 / form-factor-adaptation) | 🟡 ตามโค้ด — `globals.css:39-44` ครอบปุ่ม/input/select/textarea และ nav link บน `pointer: coarse`; ยังไม่ทดสอบอุปกรณ์สัมผัสจริง — RENTAL-21-06 |
| Safe area สำหรับจอมีรอยบาก | ✅ มี `env(safe-area-inset-top/bottom/left/right)` + `viewport-fit=cover` (`shell.tsx:83-84,99`, `layout.tsx:15`) — RENTAL-21-07 |
| Terms / Privacy ใน sidebar | ✅ มีครบ Terms · Legal · Privacy · Help (`shell.tsx:20-23`) |
| เป็น "mobile app" แบบติดตั้งได้ (PWA) | ✅ มี `app/manifest.ts` (icons 192/512) + `public/icon-192.png`, `public/icon-512.png` |

> สรุปสั้น: เว็บนี้เป็น **responsive web app** ที่เปิดบนมือถือได้ทุกหน้า ผ่านเกณฑ์ layout/overflow หลัก และมี PWA manifest + safe area + touch target ตามโค้ด; ส่วนที่ยังต้องยืนยันคืองานบนอุปกรณ์สัมผัสจริง

## 7) หมายเหตุความจริง

- ภาพทั้งหมดถ่ายจาก **dev server ในเครื่อง** (ไม่ใช่ production) ด้วยบัญชีทดสอบในฐานข้อมูล dev; ข้อมูลบนจอเป็นข้อมูลทดสอบทั้งหมด
- ไม่มี route dynamic ใน `app/` ณ วันนี้ จึงไม่มีหน้า detail/edit/[id] ให้ถ่าย
- `/staff/dashboard` แสดงตัวเลขจริงจาก DB (1 ทรัพย์สินว่าง, 1 สัญญา active, 1 งวดชำระแล้ว) ไม่ใช่ mock
- การตรวจนี้เป็น read-only: ไม่ได้กดสร้าง/แก้/ลบข้อมูลใด ๆ

## 8) UX/UI Acceptance (WCAG 2.2 AA + Nielsen + ความสวยงาม)

> ตรวจเพิ่ม 2026-12-21 ตาม skill `webapp-ux-ui-acceptance` · หลักฐานจาก browser จริง: contrast วัดจากสีที่ render จริง (canvas), focus indicator ทดสอบด้วยการ focus ทุก element, DOM href/label ตรวจตรง · ค่าที่วัดจาก DevTools เป็นค่าห้องทดลอง ไม่ใช่ field data

### 8.1 ผลตัดสิน: **ผ่านมีเงื่อนไข (Conditional Pass) — ปรับตามโค้ด HEAD 2026-12-23**

- ไม่มี S1 · S2 เดิม 3 กลุ่ม: sidebar Terms/Privacy → **แก้แล้วในโค้ด** (`shell.tsx:20-23`) · focus indicator → **แก้แล้วในโค้ด** (`globals.css:31-36`) · contrast → **โค้ดปรับสีแล้ว** (`d2dba50`, `7c2436b`) แต่ **ยังไม่ได้วัด render ซ้ำรอบนี้** จึงยังไม่ถือผ่าน
- → รับงานได้เมื่อ **วัด contrast ซ้ำ** ให้ยืนยัน ≥4.5:1 และทดสอบ touch target บนอุปกรณ์จริง (ข้อ S3)

### 8.2 ตารางข้อบกพร่อง (S1 → S4)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| RENTAL-21-01 | ~~**S2**~~ → **แก้แล้ว (โค้ด)** | sidebar ทุกหน้า staff | ไม่มีลิงก์ Terms/Privacy (มีแค่ Help) — พบเมื่อ 2026-12-21 | เงื่อนไขเจ้าของ | เพิ่ม 2 ลิงก์ใน sidebar | `shell.tsx:20-23` มีครบ Terms/Legal/Privacy/Help |
| RENTAL-21-08 | **S2 (รอวัดซ้ำ)** | `/staff/settings`, dashboard, landing, assets, rents | contrast 3.65–4.38 ต่ำกว่า 4.5 (วัดเมื่อ 2026-12-21) | WCAG A1 | เข้มสีข้อความรอง/ปุ่มให้ ≥ 4.5 | โค้ดเปลี่ยนเป็น `emerald-700`/`neutral-600`/`#66604f` แล้ว (`d2dba50`) → **ต้องวัด contrast จาก render ใหม่** |
| RENTAL-21-09 | ~~**S2**~~ → **แก้แล้ว (โค้ด)** | `/staff/settings` | ปุ่ม "เพิ่ม" ไม่มี focus indicator | WCAG A4 | เพิ่ม `:focus-visible` outline | `globals.css:31-36` two-tone ring `0 0 0 2px #fff, 0 0 0 4px #111827` |
| RENTAL-21-06 | **S3** | มือถือ ทุกหน้า | ปุ่มจำนวนมากสูง 24–40 px (< 44 แนะนำบนมือถือ; ผ่าน AA ขั้นต่ำ 24×24) | WCAG A5 | ขยาย hit area เป็น ≥ 44×44 | `globals.css:39-44` บังคับ 44px บน `pointer: coarse`; ยังต้องวัดบนอุปกรณ์จริง |
| RENTAL-21-07 | ~~**S3**~~ → **แก้แล้ว (โค้ด)** | มือถือ | ไม่มี safe-area inset | form-factor-adaptation | เพิ่ม `viewport-fit=cover` + `env(safe-area-inset-*)` | `shell.tsx:83-84,99` + `layout.tsx:15` ครบ top/bottom/left/right |
| RENTAL-21-10 | ~~**S3**~~ → **แก้แล้ว (โค้ด)** | dashboard, assets | `available`, `standard` ปนใน UI ไทย | Nielsen B2 | แปลเป็นไทยหรือกำหนดคำกลาง | `ASSET_STATUS_LABEL`/`ASSET_TYPE_LABEL` แปลแล้ว เช่น "พร้อมให้เช่า", "ห้องธรรมชาติ" (`dashboard/page.tsx:8,13-15`, `assets/page.tsx:25-31`) |
| RENTAL-21-03 | ~~**S3**~~ → **แก้แล้ว (โค้ด)** | `/` | ชื่อ "FIELDNOTE / RENTAL" ไม่ตรง "Rental Suite" | ความสอดคล้อง | ใช้ชื่อเดียว | `app/page.tsx:11` = `Rental Suite / MBSuite` |
| RENTAL-21-04 | ~~**S4**~~ → **แก้แล้ว (โค้ด)** | `/staff/login` | ฟอร์มล็อกอินซ้อนใน shell เมื่อมี session | ความเรียบง่าย | ปรับเป็นหน้าเดี่ยว/redirect | `app/staff/login/page.tsx` = `redirect("/login")` |
| RENTAL-21-05 | ~~**S4**~~ → **แก้แล้ว (โค้ด)** | `/legal` | ไม่มีใน sidebar | การเข้าถึงเอกสาร | เพิ่มลิงก์ (หรือรวมกับ Terms/Privacy) | `shell.tsx:22` มี `/legal` |

### 8.3 Accessibility checklist (A1–A10)

| ข้อ | ผล | หมายเหตุ |
|---|---|---|
| A1 contrast | 🟡 รอวัดซ้ำ | โค้ดปรับสีเข้มขึ้นแล้ว (`d2dba50`) แต่ยังไม่ได้วัดจาก render รอบนี้ — RENTAL-21-08 |
| A2 ขอบ input/ไอคอน/focus ≥ 3:1 | ✅ focus | `:focus-visible` two-tone ring มีแล้ว (`globals.css:31-36`) |
| A3 keyboard ใช้งานครบ / focus order | 🟡 ยังไม่ได้ตรวจครบ | ตรวจเฉพาะ focus indicator; ยังต้องทดสอบ Tab ทั้งหน้าและ modal |
| A4 focus ชัด / ไม่ถูกบัง | ✅ ตามโค้ด | two-tone ring — ยังไม่ได้ทดสอบด้วยตาบนหน้าจริง |
| A5 เป้ากด ≥ 24×24 (แนะนำ 44) | 🟡 ผ่าน AA ขั้นต่ำ / รอทดสอบ 44 บนอุปกรณ์จริง | RENTAL-21-06 |
| A6 form label + error | ✅ ผ่าน (label) / 🟡 ยังไม่ได้ตรวจ error | login: อีเมล/รหัสผ่าน/รหัสร้านมี label; register 6 ช่องมี label |
| A7 ไม่ใช้สีอย่างเดียว | 🟡 ยังไม่ได้ตรวจ | ยังไม่ได้ทดสอบสถานะด้วยคนตาบอดสี |
| A8 alt / ชื่อปุ่ม / heading order | ✅ ผ่าน | ไม่มี img ขาด alt, ปุ่มไอคอนมีชื่อ, ทุกมี H1, heading ไม่ข้ามลำดับ |
| A9 320 px / zoom 200% | ✅ 320 px ผ่าน / 🟡 zoom ยังไม่ได้ตรวจ | ไม่มี horizontal overflow ทุกหน้า |
| A10 drag/กรอกซ้ำ/password paste | 🟡 ยังไม่ได้ตรวจ | ไม่มี drag ในหน้าหลัก; ทดสอบ paste รหัสผ่านยังไม่ได้ทำ |

### 8.4 Usability (Nielsen B1–B10) สั้น ๆ

- ✅ B4 สม่ำเสมอ (shell/การ์ด/ปุ่มเดียวกันทุกหน้า) · B5 มี confirm ก่อนลบ (ปุ่มลบสีแดง) · B8 หน้าภาพรวมเรียบง่าย
- 🟡 B1 loading/empty: มี empty state ("ยังไม่มีงานบำรุงรักษา") แต่ยังไม่ได้ทดสอบ error state · B2 ภาษาผสมอังกฤษ (RENTAL-21-10)
- 🟡 B3/B9/B10 ยังไม่ได้ทดสอบ flows สร้าง/แก้/ลบ และข้อความ error

### 8.5 คะแนนความสวยงาม (E1–E8, 1–5)

| ข้อ | คะแนน | เหตุผลชี้จุดบนจอ |
|---|---|---|
| E1 ลำดับสายตา | 4 | H1 + การ์ดสรุป 3 ใบ + รายการชัด รู้ทันทีว่าเป็นภาพรวมทรัพย์สิน |
| E2 layout/grid | 4 | การ์ดขอบตรง จัดกลุ่มเป็นช่วงสม่ำเสมอทั้ง dashboard/assets |
| E3 spacing | 4 | ระยะห่างเป็นระบบ (การ์ดและหัวข้อห่างสม่ำเสมอ) |
| E4 typography | 3 | ข้อความรอง 12–14 px และ contrast ต่ำหลายจุด (RENTAL-21-08) |
| E5 สี | 3 | พาเลตต์น้ำตาล/ครีมเฉพาะตัว แต่สีข้อความรองจางเกินบนพื้นครีม |
| E6 component consistency | 4 | การ์ด/ปุ่ม/ป้ายสถานะหน้าตาเดียวกันทุกหน้า |
| E7 ความประณีต | 4 | ไม่มีภาพแตกหรือ layout กระโดดที่ 320–1440 px |
| E8 เอกลักษณ์ | 4 | แบรนด์เป็นหนึ่งเดียวแล้ว `Rental Suite / MBSuite` (`app/page.tsx:11`) — เดิม 3 เพราะ landing ขัดกับแอป |
| **เฉลี่ย** | **3.75** | ผ่านเกณฑ์ 3.5 (E4/E5 ยังเป็น 3 เพราะ contrast ยังรอวัดซ้ำ) |

### 8.6 สิ่งที่ทำได้ดี

- รองรับ 320–1440 px โดยไม่ overflow, ตารางเปลี่ยนเป็นการ์ดบนมือถือ
- ทุกหน้ามี H1 เดียวและ heading ตามลำดับ, ปุ่มไอคอนมี accessible name, ไม่มีรูปขาด alt
- ฟอร์ม login/register มี label ครบ
- Empty state และป้ายสถานะสื่อความหมายชัด

### 8.7 ต้องแก้ก่อนรับงาน (ปรับตามโค้ด 2026-12-23)

1. RENTAL-21-08 contrast — **วัดซ้ำจาก render จริง** เพื่อยืนยัน ≥4.5 (โค้ดเข้มสีแล้ว)
2. RENTAL-21-06 touch target บนมือถือ — **ทดสอบบนอุปกรณ์สัมผัสจริง** (โค้ดบังคับ 44px ที่ `pointer: coarse` แล้ว)
3. ~~RENTAL-21-09 focus indicator~~ — แก้ในโค้ดแล้ว
4. ~~RENTAL-21-01 Terms/Privacy ใน sidebar~~ — แก้ในโค้ดแล้ว
5. ~~RENTAL-21-10 แปลข้อความสถานะอังกฤษ~~ — แก้ในโค้ดแล้ว

### 8.8 ยังไม่ได้ตรวจ (ต้องตรวจเพิ่ม)

Keyboard flow ทั้งหน้าและ modal · screen reader (NVDA/VoiceOver) · zoom 200% · error/loading/saving states ของฟอร์ม · Safari/Edge · Core Web Vitals จาก field data (LCP/INP/CLS) · PWA/ติดตั้งบนมือถือ

## 9) Web Security Review

> ตรวจเพิ่ม 2026-12-21 ตาม skill `web-security-audit` · เป็น **source review แบบ read-only** ไม่ได้โจมตีหรือทดสอบ production

### 9.1 Scope
- Target: `00-PRODUCTS/Micro-Business-Rental` — Next.js 16 app + API routes (29 route files), `lib/auth`, `lib/rate-limit`, `next.config.ts`, `proxy.ts`
- Review type: source review + static checks (ไม่มี live testing)
- Exclusions: production/Vercel infrastructure, MBS Core hub, ค่า secret ทั้งหมด (ไม่เปิดอ่านค่าใน `.env*`), supply chain เชิงลึก (ตรวจเฉพาะ `pnpm audit`)

### 9.2 Summary
ไม่พบ Critical หรือ High ที่ยืนยันได้ · พบ **Medium 1** · Low 4 · Informational 4
จุดแข็งที่ยืนยันจากโค้ด: ทุก business API ใช้ `requireRole` · tenant scoping ใน query (`companyId`) · RBAC อ่าน role จาก DB ทุกครั้ง ไม่เชื่อ JWT snapshot · bcrypt 12 rounds · JWT cookie `httpOnly` + `secure` ใน production + `sameSite=lax` · rate limit login/register · security headers · ไม่มี `dangerouslySetInnerHTML` · `pnpm audit --prod` = ไม่พบช่องโหว่ที่รู้จัก
ข้อจำกัด: ไม่ได้ทดสอบ live, ไม่ได้อ่าน secret, ไม่ได้ตรวจ infra/Core, ไม่ได้ทำ dependency review เชิงลึก

### 9.3 Findings

| # | ระดับ | ประเด็น | สถานะ | หลักฐาน / ผลกระทบ | วิธีแก้ |
|---|---|---|---|---|---|
| SEC-01 | **Medium** | `/api/images/[...pathname]` เข้าถึง Blob แบบ private ได้โดยไม่ต้องล็อกอิน | ✅ แก้แล้วในโค้ด (`0e176e9`) | เดิม: route ไม่มี `requireRole` เลย — ปัจจุบัน `app/api/images/[...pathname]/route.ts` เรียก `requireRole("admin","cashier","kitchen")` และตรวจ prefix `product-images/<shopId>/` ตาม tenant (ไม่ใช่ของร้านอื่น → 404) พร้อม allowlist content-type + `nosniff` | คงไว้: ยืนยันด้วย live test อีกครั้ง |
| SEC-02 | Low | ไม่มี `Content-Security-Policy` | ✅ แก้แล้วในโค้ด (`01013cb`) | ปัจจุบัน `proxy.ts:5-18` ส่ง CSP ต่อ request: `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; …` และ root layout บังคับ dynamic render (`await connection()`) เพื่อรับ nonce | คงไว้: ตรวจ header production ซ้ำเมื่อ deploy |
| SEC-03 | Low | Rate limit เป็น in-memory ต่อ process | ✅ แก้แล้วในโค้ด (`bd99c19`) | เดิม: `lib/rate-limit.ts` เป็น per-process; ปัจจุบัน login ใช้ `checkSharedRateLimit` จาก `lib/shared-rate-limit.ts` (ตาราง `mbs_rental_rate_limits`, atomic) = 30/5นาที/IP + 10/5นาที/email (`app/api/auth/login/route.ts:28-29`) · `getClientIp` ให้ความสำคัญ `x-vercel-forwarded-for` ก่อน `x-forwarded-for` | ยังเหลือ: register (`/api/register`) ยังใช้ in-memory · **production DB ยังไม่ได้ตรวจอิสระ** |
| SEC-04 | Low | Session JWT ถอนคืนไม่ได้ก่อนหมดอายุ | 🟡 แก้บางส่วนในโค้ด (`fe30c08`) | `app/api/auth/logout/route.ts:10` bump `tokenVersion` และ `lib/auth/rbac.ts:48` เทียบ `session.tokenVersion` กับ DB ทุกครั้ง → token เก่าใช้ไม่ได้หลัง logout · **แต่การเปลี่ยนรหัสผ่าน (`app/api/users/[id]/route.ts`) ยังไม่ bump `tokenVersion`** → session เก่ายังใช้ได้หลังเปลี่ยนรหัส | bump `tokenVersion` เมื่อเปลี่ยนรหัสผ่าน · **production column ยังไม่ได้ตรวจอิสระ** |
| SEC-05 | Low | Login/register เปิดเผยการมีอยู่ของอีเมลบางกรณี | Confirmed | `register` ตอบ `EMAIL_TAKEN` เสมอ; login ตอบ `SHOP_CODE_REQUIRED` เมื่ออีเมลอยู่หลายร้าน (ส่วนอื่นใช้ข้อความกลางถูกต้องแล้ว) | ตอบข้อความกลางหรือทำอีเมลยืนยันก่อนบอกสถานะ |
| SEC-06 | Informational | Health endpoints เปิดสาธารณะ | Confirmed | `/api/health`, `/api/health/ready` เผยสถานะ DB ได้/ไม่ได้ (ไม่มีข้อมูลอ่อนไหว) | จำกัดสิทธิ์หรือแยก metrics ถ้าต้องการ |
| SEC-07 | Informational | Bridge key เข้ารหัสด้วย `SESSION_SECRET` ตัวเดียวกับ JWT | Confirmed | `lib/bridge-credential.mjs` ใช้ AES-256-GCM + scrypt (แข็งแรง) แต่ใช้ key ร่วมกับ JWT | แยก encryption key ต่างหากสำหรับข้อมูล at-rest |
| SEC-08 | Informational | Admin PATCH แก้ role/active/password ของตัวเองได้ | Confirmed | `app/api/users/[id]/route.ts` ป้องกันเฉพาะ DELETE ของตัวเอง (PATCH ไม่มี self-guard) → อาจล็อกเอาต์ตัวเองได้ แต่ไม่ใช่การยกระดับสิทธิ์ข้าม tenant | เพิ่ม self-guard หรือยืนยันก่อนเปลี่ยน role/ปิดใช้งานตัวเอง |
| SEC-09 | Informational | Upload ตรวจจากนามสกุลไฟล์เท่านั้น | Confirmed | `app/api/upload/route.ts` allowlist jpg/png/webp/gif/avif + admin only แต่ไม่ตรวจ magic bytes/ขนาด → polyglot ไฟล์ที่ไม่ใช่ภาพอาจถูกเก็บ (สอดคล้องกับ SEC-01) | ตรวจ magic bytes + จำกัดขนาด และให้ `/api/images` บังคับ `Content-Disposition`/`X-Content-Type-Options` |

### 9.4 Checks performed
- Route inventory 29 API routes: ทุก route ธุรกิจเรียก `requireRole(...)`; `/api/auth/*` และ `/api/health*` เป็น public ตามเจตนา; `/api/images/*` มี `requireRole` + tenant prefix แล้ว (SEC-01 แก้ในโค้ด)
- Tenant isolation: spot-check `assets/[id]`, `rents/[id]` ทุก query มี `companyId` ของ guard; `users/[id]` ใช้ `updateMany where {id, companyId}`
- Authorization: RBAC อ่าน role จาก DB (ไม่เชื่อ JWT) และตรวจ companyId ของ session ตรงกับ user row
- Injection: ใช้ Prisma parameterized ทั้งหมด; มี `$queryRaw` แค่ `SELECT 1` ไม่มี input ผู้ใช้
- XSS sinks: grep ไม่พบ `dangerouslySetInnerHTML`
- Auth/session: bcrypt cost 12, cookie flags, JWT HS256 expiry 7d, generic auth error
- Upload/blob: admin-only upload, private blob, อ่านผ่าน `/api/images` ที่ต้องล็อกอิน + tenant scope (SEC-01 แก้ในโค้ด)
- Headers/config: XFO, nosniff, Referrer-Policy, Permissions-Policy, HSTS; CSP เต็มรูปแบบรวม `script-src` nonce-based (SEC-02 แก้ในโค้ดที่ `proxy.ts`)
- Secrets: `.env*` ถูก gitignore, tracked เฉพาะ `.env.example`; ไม่ได้อ่านค่า secret
- Dependencies: `pnpm audit --prod` → No known vulnerabilities found

### 9.5 Limitations
ไม่มีการทดสอบ live/penetration testing, ไม่ได้อ่านค่า secret, ไม่ได้ตรวจ Vercel/database/Core infrastructure, dependency audit อาศัย database ภายนอก ณ วันนี้, ไม่ได้ตรวจ supply chain ของ build scripts

## 10) ยืนยันการแก้ของ Dev (commit `85d399e`)

> ตรวจเมื่อ 2026-12-21 · ไม่ได้แก้ code · หลักฐาน = git 85d399e ในเครื่อง + HTTP headers/CSS/HTML จาก production จริง `https://micro-business-rental.vercel.app` (ไม่ต้องล็อกอิน) · การทดสอบที่ต้องล็อกอินยังไม่ได้ทำ
>
> **หมายเหตุ (2026-12-23):** ตารางนี้เป็นบันทึกประวัติ ณ commit `85d399e` ข้อความ "ยังไม่แก้" ด้านล่างถูกแทนที่ด้วยสถานะจากโค้ด HEAD `32a0075` ในส่วนบนของไฟล์แล้ว (เช่น manifest, /legal, SEC-01/02, focus, safe area)

| สิ่งที่ Dev บอกว่าแก้ | หลักฐานที่ตรวจได้ | ผล |
|---|---|---|
| ชื่อแบรนด์ FIELDNOTE → Rental Suite / MBSuite | `app/page.tsx` ใน 85d399e เปลี่ยนแล้ว · HTML production ไม่มี `FIELDNOTE` เหลือ พบ `Rental Suite` + `MBSuite` | ✅ จริง (ยืนยัน production) |
| CSP + X-Frame-Options DENY | `next.config.ts` เพิ่ม CSP · production header: `content-security-policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'` และ `x-frame-options: DENY` | ✅ จริง (ยืนยัน production) |
| Image proxy: raster allowlist + nosniff + cache private | `app/api/images/[...pathname]/route.ts` เพิ่ม allowlist png/jpeg/webp/gif/avif + `nosniff` + `private, max-age=86400` | ✅ จริงบางส่วน — ยัง **ไม่มีการตรวจสิทธิ์** (SEC-01 ยังเปิดอยู่) ใครมี pathname ยังอ่านภาพได้ |
| Focus indicator ทุกปุ่ม | `app/globals.css` เพิ่ม `:focus-visible { outline: 2px solid currentColor; outline-offset: 2px }` · CSS production มีจริง | 🟡 จริงบางส่วน — outline สี `currentColor` บนพื้นครีมอาจกลืนกับปุ่มตัวอักษรสีขาว ยังไม่ได้ตรวจด้วยตา |
| Touch target ≥44px | CSS production: `@media(pointer:coarse){button,[role=button],input,select,textarea{min-height:44px}}` | ✅ จริง (code + production CSS) · ยังไม่ได้ทดสอบบนอุปกรณ์สัมผัสจริง |
| Safe area | `layout.tsx` มี `viewportFit: "cover"` · CSS production มี `safe-area-inset-left/right` เท่านั้น | 🟡 จริงบางส่วน — ไม่มี `safe-area-inset-top/bottom` ให้ fixed top bar/drawer |
| Contrast (RENTAL-21-08) | ไม่มี commit นี้แตะสีข้อความ | ❌ ยังไม่แก้ (ตรงกับที่ Dev แจ้ง) |
| `/staff/login` ฟอร์มซ้อน | ไม่มี commit นี้แตะ | ❌ ยังไม่แก้ |
| `/legal` ไม่มีใน sidebar | sidebar มี Terms/Privacy (5d46f65) แต่ไม่มี `/legal` | ❌ ยังไม่แก้ |
| Rate limit in-memory / revoke JWT | ไม่มี commit นี้แตะ | ❌ ยังไม่แก้ |

**Notes:**
- **ตรวจใหม่รอบ 2 (2026-12-21):** `origin/master` = `85d399e` แล้ว (ก่อนหน้านี้ local นำหน้า 8 commits) จึงสอดคล้องกับที่ Vercel แสดง `x-vercel-id` ของ production ว่าเป็น build ล่าสุด · ไม่มี commit ใหม่หลัง `85d399e` · production headers และ CSS ที่ดึงมาใหม่ยังเหมือนเดิม (CSP, XFO DENY, `:focus-visible`, `pointer:coarse` 44px, safe-area ซ้าย/ขวาเท่านั้น) → สรุปทุกข้อในตารางข้างบนไม่เปลี่ยน
- `d827e91` เป็น commit เอกสารใน repo MBSuite (เพิ่ม `Developer-Team/dev-queue/qa-2026-12-20/RENTAL-SITEMAP-FIXES-2026-12-21.md`) ไม่ใช่ commit code ของ Rental
- RENTAL-21-01 (Terms/Privacy ใน sidebar): source ปัจจุบันมีทั้งสองลิงก์แล้ว (5d46f65) และ **ทดสอบ live แล้ว** ดูด้านล่าง
- **Live verification 2026-12-21:** สมัครร้านใหม่ผ่าน UI จริง (`/register`) ได้ร้าน `RWUR3VK` (อีเมล `qa.master.rental.1797863138409@example.com`, dev DB port 54334) แล้วล็อกอินด้วยอีเมล/รหัสผ่าน/รหัสร้านสำเร็จ → sidebar มีครบ Terms · Legal · Privacy · Help (ไม่มี `/legal` ค้างอีกแล้ว) · หลักฐานภาพ (ชุดเดิม 2026-12-21 ถูกลบและแทนที่ด้วยชุด 2026-12-23 ด้านล่าง)
- **Live verification 2026-12-23 (รีวิวใหม่ คลิก/กรอกจริง, local dev 3108):** สมัครร้านใหม่ผ่าน UI จริง (`/register`) ได้ร้าน `R86EJWH` (อีเมล `qa.rental.audit.1798009101033@example.com`, dev DB `mbs-rental-dev-pg:54334`) → กรอกฟอร์ม/กดยืนยัน/ล็อกอินจริง → เปิดทุกหน้า staff และสร้างข้อมูลจริง (asset "ห้อง 101", contract "สมชาย ใจดี", rent, maintenance "แอร์ไม่เย็น") · หลักฐานภาพ: [`register-filled.png`](screenshots-live/register-filled.png), [`register-result.png`](screenshots-live/register-result.png), [`login-filled.png`](screenshots-live/login-filled.png), [`asset-form-filled.png`](screenshots-live/asset-form-filled.png), [`asset-created.png`](screenshots-live/asset-created.png), [`contract-form-filled.png`](screenshots-live/contract-form-filled.png), [`contract-created.png`](screenshots-live/contract-created.png), [`rent-form-filled.png`](screenshots-live/rent-form-filled.png), [`rent-created.png`](screenshots-live/rent-created.png), [`maintenance-form-filled.png`](screenshots-live/maintenance-form-filled.png), [`maintenance-created.png`](screenshots-live/maintenance-created.png), [`dashboard-after-data.png`](screenshots-live/dashboard-after-data.png) · หมายเหตุ: รหัสผ่านไม่บันทึกในเอกสาร (ข้อมูลทดสอบใน dev DB)
- การทดสอบ master test data (U11 `owner.rental@exb.example.test` / ร้าน `RRBCAA` จาก `TEST-DATA-MASTER.md`) กับ production ไม่สำเร็จ (401) — บัญชีชุดนั้นไม่ได้อยู่ใน production DB; จึงใช้การสมัครร้านใหม่บน dev แทน

### 10.1 ตรวจใหม่รอบ 3 (หลัง commit `ab83f83`)

> `origin/master` = `ab83f83` "fix(ux,legal): drop phone placeholder, 44px touch targets, /legal sidebar link, PWA manifest" · ตรวจ production ซ้ำแล้ว
>
> **หมายเหตุ (2026-12-23):** เป็นบันทึกประวัติ ณ `ab83f83` สถานะล่าสุดตามโค้ด HEAD `32a0075` อยู่ที่ส่วนบนของไฟล์ (manifest มี icons 192/512 แล้ว, touch target มีใน `globals.css:39-44`, safe area ครบ top/bottom, SEC-01/02 แก้แล้ว)

| รายการ | สถานะล่าสุด | หมายเหตุ |
|---|---|---|
| `/legal` ใน sidebar หลัก | ✅ แก้ในโค้ด (`components/staff/shell.tsx` เพิ่ม `/legal` ใน NAV) | หน้า live เคยเห็น `/legal` ใน sidebar แล้วจากกลุ่มลิงก์กฎหมายด้านล่าง |
| PWA manifest | 🟡 มีในโค้ด (`app/manifest.ts`) แต่ **ยังไม่ขึ้น production** | `https://micro-business-rental.vercel.app/manifest.webmanifest` → **404** และ HTML ไม่มี `<link rel="manifest">` → deployment ปัจจุบันยังเป็น `85d399e`; manifest ยังไม่มี `icons` (192/512) จึงยังติดตั้งเป็นแอปไม่ได้เต็มรูปแบบ |
| เบอร์โทร placeholder | ✅ แก้ในโค้ด (`phone: ""`) | ยังไม่ขึ้น production |
| Touch target 44px | ❌ ไม่มี CSS เปลี่ยนใน `ab83f83` แม้ commit message ระบุ | globals.css ยังเป็นเวอร์ชัน `85d399e` (ครอบแค่ button/input/select/textarea) |
| Contrast (RENTAL-21-08) | ❌ ยังไม่แก้ | ไม่มี commit ไหนแตะสีข้อความ |
| `/staff/login` ซ้อนใน StaffShell (RENTAL-21-04) | ❌ ยังไม่แก้ | `app/staff/layout.tsx` ยังครอบทุก `/staff/*` |
| Focus indicator (RENTAL-21-09) | 🟡 ยังคงเดิม | outline `currentColor` ยังเสี่ยงกลืนพื้นหลัง |
| Safe area ด้านบน/ล่าง (RENTAL-21-07) | 🟡 ยังคงเดิม | มีแค่ซ้าย/ขวา |
| ข้อความอังกฤษ `available`/`standard` (RENTAL-21-10) | ❌ ยังไม่แก้ | ยังอยู่ในหน้า dashboard/assets |
| SEC-01 image proxy ไม่มี auth | ❌ ยังไม่แก้ | ไฟล์ route ไม่เปลี่ยนตั้งแต่ `85d399e` |
| SEC-03 rate limit / SEC-04 revoke JWT | ❌ ยังไม่แก้ | ไฟล์ไม่เปลี่ยนตั้งแต่ `a967d70` |

**สรุปรอบ 3:** Dev แก้เพิ่มจริง 3 เรื่อง (legal nav, manifest, phone) แต่ **production ยังไม่ได้รับ `ab83f83`** (ยืนยันจาก manifest 404 + CSS hash เดิม) และ touch target ตามที่ commit message อ้างยังไม่มีการเปลี่ยนแปลงจริง

### 10.2 ผลการล็อกอินและตรวจข้อมูล (2026-12-21)

> ทดสอบบน dev server ที่ HEAD = `ab83f83` (`http://localhost:3108`, DB `mbs-rental-dev-pg:54334`) ด้วยบัญชีทดสอบที่สมัครผ่าน UI: ร้าน `RWUR3VK` / `qa.master.rental.1797863138409@example.com` · ภาพชุดเดิมถูกแทนที่ด้วยชุด 2026-12-23: [`screenshots-live/dashboard-after-data.png`](screenshots-live/dashboard-after-data.png)

**ผลล็อกอิน:** ✅ สำเร็จ (กรอกอีเมล + รหัสผ่าน + รหัสร้าน) → redirect ไป `/staff/dashboard`

| หน้า | ผล | ข้อมูลที่เห็น | เทียบกับ DB |
|---|---|---|---|
| `/staff/dashboard` | ✅ | ทรัพย์สินพร้อมเช่า 0 · สัญญา active 0 · ค่าเช่ารอรับ 0 · ยังไม่มีรายการ | ตรงกัน |
| `/staff/assets` | ✅ | "ยังไม่มีทรัพย์สินในระบบ" | `mbs_rental_assets` = 0 |
| `/staff/contracts` | ✅ | "ยังไม่มีสัญญาเช่า" | `mbs_rental_contracts` = 0 |
| `/staff/rents` | ✅ | "ยังไม่มีงวดค่าเช่า" + ปุ่มสร้าง | `mbs_rental_rents` = 0 |
| `/staff/maintenance` | ✅ | "ยังไม่มีงานบำรุงรักษา" | `mbs_rental_maintenance` = 0 |
| `/staff/users` | ✅ | ใช้ 1/2 บัญชี · QA Master (admin) | users = 1 (ตัวเลข 2 คือ seat limit ไม่ใช่จำนวนบัญชี) |
| `/staff/settings` | ✅ | ยังไม่มีหมวดหมู่ · แก้ "เพิ่ม" ได้ | ตรงกัน |

**Tenant isolation:** ร้านใหม่ `RWUR3VK` เห็นข้อมูลเป็น 0 ทั้งหมด ขณะที่ร้าน `1` ใน DB เดียวกันมี 3 users · 1 asset · 1 contract · 1 rent → ไม่มีข้อมูลข้ามร้านรั่วใน UI

**Manifest:** บน dev (HEAD `ab83f83`) `/manifest.webmanifest` = 200 และมี `<link rel="manifest">` · บน production ยัง 404 → ยืนยันว่า `ab83f83` ยังไม่ deploy

## 11) รีวิวจริง (คลิก/กรอกข้อมูลจริง) — 2026-12-23

> MODE: ตรวจด้วย Playwright+Chromium (headless) บน local dev `http://localhost:3108` (HEAD `32a0075`, dev DB `mbs-rental-dev-pg:54334`) · คลิก/กรอกจริงทุก flow หลัก · ภาพหลักฐานถูกถ่ายใหม่ทั้งชุด (ภาพชุด 2026-12-21 ถูกลบแล้ว)

### สิ่งที่ทดสอบจริง (ผ่าน)

| Flow | ผล | หลักฐาน |
|---|---|---|
| เปิดทุกหน้าสาธารณะ (`/`, `/login`, `/register`, `/terms`, `/privacy`, `/legal`, `/help`) | ✅ เปิดได้ | `screenshots/home.png` … `screenshots/help.png` |
| สมัครร้านใหม่ (กรอกฟอร์มจริง) | ✅ ได้ร้าน `R86EJWH` | `screenshots-live/register-filled.png`, `register-result.png` |
| ล็อกอิน (กรอกอีเมล/รหัส/รหัสร้านจริง) | ✅ เข้า `/staff/dashboard` | `screenshots-live/login-filled.png`, `screenshots/staff__dashboard.png` |
| `/staff/login` เมื่อมี session | ✅ redirect ไป dashboard | `screenshots/staff__login.png` (2026-12-23) |
| เปิดทุกหน้า staff (dashboard/assets/contracts/rents/maintenance/users/settings) | ✅ เปิดได้ | `screenshots/staff__*.png` |
| สร้างทรัพย์สิน "ห้อง 101" (กรอก+บันทึกจริง) | ✅ | `screenshots-live/asset-form-filled.png`, `asset-created.png` |
| สร้างสัญญา "สมชาย ใจดี" (เลือกทรัพย์สิน+กรอก+บันทึกจริง) | ✅ | `screenshots-live/contract-form-filled.png`, `contract-created.png` |
| สร้างงวดค่าเช่า (เลือกสัญญา+กรอก+บันทึกจริง) | ✅ | `screenshots-live/rent-form-filled.png`, `rent-created.png` |
| สร้างงานบำรุงรักษา "แอร์ไม่เย็น" (กรอก+บันทึกจริง) | ✅ | `screenshots-live/maintenance-form-filled.png`, `maintenance-created.png` |
| Mobile 390×844 ทุกหน้าหลัก + เปิด drawer | ✅ | `screenshots-mobile/*` รวม `staff__menu-drawer.png` |

### ปัญหาที่พบ (หลักฐานจริง)

| ID | ระดับ | สิ่งที่พบ | หลักฐาน |
|---|---|---|---|
| RENTAL-23-DEV-01 | 🟡 Dev-only | Console error ทุกหน้า staff: `eval() is not supported...` เพราะ CSP `script-src` แบบ nonce ไม่อนุญาต `unsafe-eval` แต่ Next.js dev mode ต้องใช้ eval สำหรับ debug stack — ทำให้ Next dev overlay แสดงปัญหา ("Issue") บนหน้า dev | ตรวจ console ด้วย Playwright 2026-12-23 (ซ้ำทุกหน้า `/staff/*`) |
| RENTAL-23-DATA-01 | ✅ แก้แล้ว (ยืนยันใหม่ 2026-12-24) | ฟอร์มสัญญาเดิมไม่มีช่อง "เบอร์โทรผู้เช่า/เงินมัดจำ" → MBA เพิ่ม schema/migration/API/UI แล้ว (`tenant_phone`, `deposit_amount`) · รีเทส: กรอกจริง บันทึกสำเร็จ ค่าเข้า DB ถูกต้อง (`0899998888` / `12000.00`) · เปิดฟอร์มแก้ไขแสดงค่าที่บันทึกไว้ถูกต้อง · ค่ามัดจำติดลบถูก validation บล็อก | `screenshots-live/retest-contract-form-filled.png`, `retest-contract-created.png`, `retest-contract-edit-prefilled.png`, `retest-contract-validation-negative.png`, `retest-contract-updated.png` · handoff เดิม: `../AUDIT-Micro-Business-Admin/RENTAL-HANDOFF-2026-12-23-contract-fields-db.md` |
| RENTAL-24-UI-01 | 🟢 หมายเหตุ | การ์ดรายการสัญญาแสดงแค่ ทรัพย์สิน/ผู้เช่า/ค่าเช่า/สถานะ — ไม่แสดงเบอร์โทร/เงินมัดจำ (ข้อมูลบันทึกครบแต่เห็นเฉพาะตอนกดแก้ไข) | `screenshots/staff__contracts.png` (2026-12-24) |

### ตรวจล็อกอินด้วย TEST-DATA-MASTER (U11 + U12 Rental) — 2026-12-23 (TESTER)
- ใช้ข้อมูลจาก `TEST-DATA-MASTER.md` ข้อ 4 กรอกหน้า `/login` จริงบน local dev `localhost:3108` (ทั้ง 2 account ของโมดูล Rental)
- **U11 `owner.rental@exb.example.test` (admin, RRBCAAX):** กดเข้าสู่ระบบ → เข้า `/staff/dashboard` สำเร็จ เห็นชื่อ "เจ้าของธุรกิจเช่า EXB" และ "ผู้ดูแล" · เมนูเห็นครบ (รวมทีมงาน/ตั้งค่าธุรกิจ/บำรุงรักษา) · **ล็อกอินผ่าน**
  - หลักฐาน: `screenshots-live/tester-login-page.png`, `screenshots-live/tester-login-filled-u11.png`, `screenshots-live/tester-login-result-u11.png`
- **U12 `staff.rental@exb.example.test` (cashier, RRBCAAX):** กดเข้าสู่ระบบ → เข้า `/staff/dashboard` สำเร็จ เห็นชื่อ "พนักงานเช่า EXB" และ "แคชเชียร์" · เมนูแสดงตามสิทธิ์ (ไม่มีบำรุงรักษา/ทีมงาน/ตั้งค่าธุรกิจ) · **ล็อกอินผ่าน**
  - หลักฐาน: `screenshots-live/tester-login-filled-u12.png`, `screenshots-live/tester-login-result-u12.png`
- **สรุป:** ตรวจครบทั้ง 2 account ของโมดูล Rental — ไม่พบปัญหาการล็อกอิน

### ยังไม่ได้ตรวจยืนยัน
- Contrast จาก render จริง (ยังไม่ได้วัดซ้ำ)
- Touch target บนอุปกรณ์สัมผัสจริง
- Production DB: `token_version` / `mbs_rental_rate_limits` apply จริงหรือไม่
- Production login ด้วยบัญชีจริง

## 12) รอบ TESTER sweep (คลิกทุกหน้า/กรอกจริง) — 2026-12-23

> MODE: TESTER · สภาพแวดล้อม: local dev `http://localhost:3108` (HEAD `32a0075`, dev DB `mbs-rental-dev-pg:54334`) — ยังไม่ใช่ production deploy · บัญชีทดสอบ: U11 `owner.rental@exb.example.test` (admin, TEST-DATA-MASTER)

### Coverage (ทำจริง)
- ล็อกอิน U11 สำเร็จ (เห็นชื่อ “เจ้าของธุรกิจเช่า EXB” / ผู้ดูแล)
- เปิดทุกหน้าสาธารณะ: `/`, `/login`, `/register`, `/terms`, `/privacy`, `/legal`, `/help` — เปิดได้ทุกหน้า
- เปิดทุกหน้า staff: `/staff/dashboard`, `/staff/assets`, `/staff/contracts`, `/staff/rents`, `/staff/maintenance`, `/staff/users`, `/staff/settings` — เปิดได้ทุกหน้า
- `/staff/login` เมื่อมี session → redirect ไป dashboard
- คลิกปุ่ม “เพิ่ม/สร้าง” และกรอก+บันทึกจริง: ทรัพย์สิน “ห้อง TEST-201” · สัญญา “ผู้เช่าทดสอบ ระบบ” · งวดค่าเช่า · งานบำรุงรักษา “ทดสอบงานซ่อม” — บันทึกสำเร็จ เห็นรายการบนจอ
- Mobile 390×844: เปิดหน้าหลักทุกหน้าหลังล็อกอิน + เปิดเมนู drawer ได้

### หลักฐานภาพ (ชุดรอบนี้)
- Desktop: `screenshots/home.png`, `login.png`, `register.png`, `terms.png`, `privacy.png`, `legal.png`, `help.png`, `staff__login.png`, `staff__dashboard.png`, `staff__assets.png`, `staff__contracts.png`, `staff__rents.png`, `staff__maintenance.png`, `staff__users.png`, `staff__settings.png`
- Mobile: `screenshots-mobile/*` (รวม `staff__menu-drawer.png`)
- Live flow: `screenshots-live/review-login-filled.png`, `review-dashboard.png`, `review-asset-form-filled.png`, `review-asset-created.png`, `review-contract-form-filled.png`, `review-contract-created.png`, `review-rent-form-filled.png`, `review-rent-created.png`, `review-maintenance-form-filled.png`, `review-maintenance-created.png`

### สิ่งที่เห็น/ปัญหา
- ไม่พบปัญหาการล็อกอิน (U11/U12 ผ่าน — ดู section 11)
- ~~ฟอร์มสัญญาไม่มีช่องเบอร์โทร/เงินมัดจำ~~ → **แก้แล้ว 2026-12-24** (MBA เพิ่ม DB/schema/API/UI) และรีเทสผ่าน: กรอก/บันทึก/แก้ไข/validation ทำงานจริง (RENTAL-23-DATA-01)
- หมายเหตุเล็ก: การ์ดรายการสัญญาไม่แสดงเบอร์โทร/เงินมัดจำ (เห็นเฉพาะฟอร์มแก้ไข) — RENTAL-24-UI-01
- ยังไม่ใช่ production deploy จึง “ยังไม่ผ่าน” ตามเกณฑ์ deploy-to-customer; รอบนี้เป็นหลักฐานรีวิวบน dev/local

## 13) รอบ TESTER เต็ม (ทุก account / ทุกฟีเจอร์ / คลิก+กรอกจริง) — 2026-12-24

> MODE: TESTER · สภาพแวดล้อม: local dev `http://localhost:3108` (repo HEAD ขณะทดสอบ `32a0075` + มี commit MBA บน working tree: `294be71`, `5fa38d3`; dev server restart ด้วย env DB `127.0.0.1:54329/mbs_master_test`) — **ไม่ใช่ production deploy** · ข้อมูลทดสอบ 100%

### บัญชีที่ทดสอบ (ครบทุก account ตาม TEST-DATA-MASTER)

| Account | Role | ผลล็อกอิน | สิ่งที่เห็น |
|---|---|---|---|
| U11 `owner.rental@exb.example.test` | admin (`ผู้ดูแล`) | ✅ ผ่าน | เข้า `/staff/dashboard` เห็นชื่อ “เจ้าของธุรกิจเช่า EXB” / “ผู้ดูแล” · เมนูครบ (dashboard/ทรัพย์สิน/สัญญาเช่า/งวดค่าเช่า/บำรุงรักษา/ทีมงาน/ตั้งค่าธุรกิจ) |
| U12 `staff.rental@exb.example.test` | cashier (`แคชเชียร์`) | ✅ ผ่าน | เข้า `/staff/dashboard` เห็นชื่อ “พนักงานเช่า EXB” / “แคชเชียร์” · เมนูซ่อนทีมงาน/ตั้งค่าธุรกิจ (แต่ดูข้อพบปัญหา RENTAL-24-PERM-01) |

หลักฐาน: `screenshots-live/u11-dashboard.png`, `screenshots-live/u12-dashboard.png`, `screenshots-live/tester-login-*.png`

### U11 — ฟีเจอร์ที่ทดสอบจริง (คลิก/กรอก/บันทึก)

| ฟีเจอร์ | การกระทำจริง | ผลที่เห็นบนจอ | หลักฐาน |
|---|---|---|---|
| Public pages (`/`, `/login`, `/register`, `/terms`, `/privacy`, `/legal`, `/help`) | เปิดทุกหน้า | เปิดได้ | `screenshots/*.png` |
| `/staff/login` (ไม่มี session) | เปิดหน้า | อยู่หน้า staff login (มีฟอร์ม) | `screenshots/staff__login.png` |
| `/staff/login` (มี session) | เปิดหน้า | redirect ไป `/staff/dashboard` | `screenshots/staff__login_redirect.png` |
| Dashboard | เปิดหลังล็อกอิน | แสดงสรุป | `screenshots-live/u11-dashboard.png` |
| ทรัพย์สิน — สร้าง | กดเพิ่มทรัพย์สิน กรอก `ห้อง FULLTEST-301` ประเภท/ราคา 7000 กดบันทึก | แสดงรายการใหม่บนหน้า | `screenshots-live/u11-asset-form.png`, `u11-asset-created.png`, `screenshots/staff__assets.png` |
| สัญญา — สร้าง | กดสัญญาใหม่ เลือกทรัพย์สิน กรอกชื่อ `ผู้เช่า ครบวงจร` เบอร์ `0811112222` วันเริ่ม ค่าเช่า 7000 มัดจำ 14000 กดบันทึก | “เพิ่มสัญญาสำเร็จ” + รายการใหม่ | `screenshots-live/u11-contract-form.png`, `u11-contract-created.png`, `screenshots/staff__contracts.png` |
| งวดค่าเช่า — สร้าง + บันทึกชำระ | สร้างงวด (เลือกสัญญา/7000/วันครบกำหนด) แล้วกด “บันทึกการชำระ” | งวดถูกสร้างและสถานะเปลี่ยนเป็นชำระแล้ว | `screenshots-live/u11-rent-form.png`, `u11-rent-created.png`, `u11-rent-paid.png`, `screenshots/staff__rents.png` |
| บำรุงรักษา — สร้าง | กดงานใหม่ เลือกทรัพย์สิน กรอกหัวข้อ/รายละเอียด กดบันทึก | รายการงานใหม่แสดงบนหน้า | `screenshots-live/u11-maintenance-form.png`, `u11-maintenance-created.png`, `u11-maintenance-check.png`, `screenshots/staff__maintenance.png` |
| ทีมงาน/ผู้ใช้ | เปิดหน้า | เปิดได้ แสดงผู้ใช้ | `screenshots-live/u11-users.png`, `screenshots/staff__users.png` |
| ตั้งค่าธุรกิจ | เปิดหน้า | เปิดได้ | `screenshots-live/u11-settings.png`, `screenshots/staff__settings.png` |
| Mobile 390×844 | เปิดหน้าหลัก public+staff หลังล็อกอิน + เปิด drawer | เปิดได้/เมนูเปิดได้ | `screenshots-mobile/*.png` (รวม `staff__menu-drawer.png`) |

### U12 — การเข้าถึงตามบทบาท (ตรวจจริง)

| หน้า | ผลที่เห็น | หลักฐาน |
|---|---|---|
| `/staff/dashboard` | เข้าได้ | `screenshots-live/u12-__staff__dashboard.png` |
| `/staff/assets` | เข้าได้ | `screenshots-live/u12-__staff__assets.png` |
| `/staff/contracts` | เข้าได้ | `screenshots-live/u12-__staff__contracts.png` |
| `/staff/rents` | เข้าได้ | `screenshots-live/u12-__staff__rents.png` |
| `/staff/maintenance` (URL ตรง) | **เข้าได้โดยตรง** (เมนูไม่ได้โชว์ลิงก์) | `screenshots-live/u12-__staff__maintenance.png` |
| `/staff/users` (URL ตรง) | **เข้าได้โดยตรง** (เมนูไม่ได้โชว์ลิงก์) ไม่มีข้อความ 403/ไม่มีสิทธิ์ | `screenshots-live/u12-__staff__users.png` |
| `/staff/settings` (URL ตรง) | **เข้าได้โดยตรง** (เมนูไม่ได้โชว์ลิงก์) ไม่มีข้อความ 403/ไม่มีสิทธิ์ | `screenshots-live/u12-__staff__settings.png` |

### ปัญหาที่พบ (รอบนี้)

| ID | ระดับ | ปัญหา | หลักฐาน |
|---|---|---|---|
| RENTAL-24-PERM-01 | ✅ แก้แล้ว/รีเทสผ่าน (2026-12-24) | เดิม U12 (cashier) เข้า `/staff/users`,`/staff/settings` ตรงได้ · แก้ด้วย server-side role guard layout (`admin` only) ใน `app/staff/users/layout.tsx`, `app/staff/settings/layout.tsx` · รีเทส: U12 เข้า users/settings → redirect `/staff/dashboard`; เข้า maintenance ได้ (ถูกต้องตาม role); U11 เข้า users/settings ได้ปกติ | ก่อนแก้: `screenshots-live/u12-__staff__users.png`, `u12-__staff__settings.png` · หลังแก้: `screenshots-live/retest-u12-users-blocked.png`, `retest-u12-settings-blocked.png` |
| RENTAL-24-UI-01 | 🟢 หมายเหตุ | การ์ดรายการสัญญาไม่แสดงเบอร์โทร/เงินมัดจำ (เห็นเฉพาะฟอร์มแก้ไข) | `screenshots/staff__contracts.png` |

### ไม่พบปัญหา DB ใหม่
- ไม่พบ error DB/constraint/migration ระหว่างทดสอบรอบนี้ (สร้าง/บันทึก/ชำระ ทำงานปกติ) — **ไม่มีรายงาน DB ส่ง MBA รอบนี้**

### ยังไม่ยืนยัน
- Contrast จาก render จริง / touch target บนอุปกรณ์จริง
- Production DB / Production login / พฤติกรรม production

## 14) ตรวจ logic เพิ่มเติม (real click/fill) — 2026-12-24

> MODE: TESTER→DEV→TESTER-RETEST (เฉพาะ bug ที่พบ) · local dev `localhost:3108`

### สิ่งที่ตรวจเพิ่มและผล

| รายการ | ผล | หลักฐาน |
|---|---|---|
| แก้ไขทรัพย์สิน (เปลี่ยนชื่อแล้วบันทึก) | ❌ พบรอบแรก: API 400 “ข้อมูลทรัพย์สินไม่ถูกต้อง” เพราะ UI ส่ง `price` เป็น string (Decimal จาก API) → แก้แล้ว ✅ รีเทสผ่าน “อัปเดตทรัพย์สินสำเร็จ” | `logic-asset-edit-filled2.png`, `logic-asset-edited2.png`, `retest-asset-edit-filled.png`, `retest-asset-edited.png` |
| แก้ไขสัญญา (เปลี่ยนเบอร์/มัดจำแล้วบันทึก) | ❌ พบรอบแรก: PATCH API ไม่รับ/ไม่บันทึก `tenantPhone/depositAmount` (หลุดจาก schema/update) → แก้แล้ว ✅ รีเทสผ่าน ค่า persist (`0811119999` / `15000`) | `retest-contract-edit-filled2.png`, `retest-contract-edited2.png`, `retest-contract-edit-persisted.png` |
| เปลี่ยนสถานะงานบำรุงรักษา | ✅ คลิก “เปลี่ยนสถานะ” ได้ | `logic-maintenance-status.png` |
| ออกจากระบบ (logout) | ✅ logout สำเร็จ → redirect `/login` และเข้า `/staff/dashboard` ถูกเด้งไป login (หมายเหตุ: ปุ่มถูก Next.js dev overlay บัง pointer ใน automation; ต้องเอา overlay ออกก่อนคลิก — dev-only) | `retest-logout.png`, `retest-after-logout-guard.png` |
| U12 สร้างงวดค่าเช่า (role ที่อนุญาต) | ✅ ทำได้ | `logic-u12-rent-form.png`, `logic-u12-rent-created.png` |

### Bug ที่แก้ในรอบนี้ (ไม่ใช่ DB)
- `RENTAL-24-LOGIC-01` (🟠 UI/API logic) — แก้ไขทรัพย์สินล้มเหลวเพราะส่งราคาเป็น string; แก้ไขสัญญาไม่ persist เบอร์/มัดจำเพราะ PATCH ไม่รองรับฟิลด์ → แก้ใน `app/staff/assets/page.tsx`, `app/staff/contracts/page.tsx`, `app/api/contracts/[id]/route.ts` (Rental repo commit `e41bcff`) และรีเทสผ่าน

### ความชัวร์/ขอบเขตที่ยังไม่ครบ (ต้องพูดตรง)
- ✅ ทดสอบจริงด้วยการคลิก/กรอกบน local dev และมีหลักฐานภาพ + ตรวจ DB บางจุด
- ❗ ยัง **ไม่ใช่การรับประกัน 100% ส่งมอบลูกค้า** เพราะยังไม่ได้ทดสอบ: delete ทุกชนิด, settings save, user management CRUD, filter/tab ทุกอัน, validation ทุกฟอร์มครบทุก case, mobile touch จริง, **production deploy/login/DB จริง**, API RBAC ทุก endpoint, back/refresh/edge cases, และผลกระทบ Next dev overlay (dev-only)
- สรุป: “ผ่านบน local dev ตามที่ทดสอบ” ไม่เท่ากับ “ชัวร์ 100% production”

## 15) ปิดช่องว่างที่เหลือ (ทดสอบเพิ่ม) — 2026-12-24

> MODE: TESTER (+ DEV fix เล็กน้อย) · local dev `localhost:3108`

| รายการ | ผล | หลักฐาน |
|---|---|---|
| Login รหัสผ่านผิด | ✅ แสดง error, ไม่เข้าระบบ | `gap-login-wrong-password.png` |
| Validation ฟอร์มทรัพย์สินว่าง | ✅ แสดง “กรุณาระบุ…” | `gap-asset-validation-empty.png` |
| Settings: เพิ่มหมวดหมู่ | ✅ บันทึกและแสดงรายการ | `gap-settings-filled.png`, `gap-settings-saved.png` |
| Settings: แก้ชื่อธุรกิจ + บันทึก | ✅ แสดง “บันทึกแล้ว” | `gap-settings-business-filled.png`, `gap-settings-business-saved2.png` |
| Settings: แท็บข้อมูลธุรกิจ/เชื่อมต่อ Core | ✅ เปิดได้ | `gap-settings-business2.png`, `gap-settings-core.png` |
| Users: ปุ่มเพิ่มพนักงานเมื่อ 2/2 | ✅ แสดงสถานะ limit/ฟอร์มตามระบบ (ไม่เพิ่มเกิน) | `gap-users-add-form.png` |
| Rents filter (รอชำระ/ชำระแล้ว/ค้างชำระ) | ✅ เปลี่ยนแท็บได้ | `gap-rents-filter-*.png` |
| Maintenance filter (รอดำเนิน/กำลังดำเนิน/เสร็จสิ้น) | ✅ เปลี่ยนแท็บได้ | `gap-maintenance-filter-*.png` |
| ลบทรัพย์สินที่มีสัญญา | ✅ ถูกบล็อก (“ไม่สามารถลบ…”) | `gap-asset-delete-blocked.png` |
| ลบสัญญาที่มีงวดค่าเช่า | ✅ ถูกบล็อก (API 409 ข้อความชัด) | `retest-contract-delete-blocked.png` |
| ลบสัญญาที่ไม่มีงวดค่าเช่า | ✅ ลบสำเร็จ | `gap-contract-temp-created.png`, `gap-contract-deleted-ok.png` |
| API RBAC spot check (U12) | ✅ `GET /api/users` = 403, `GET /api/contracts` = 200; `GET /api/settings` = 200 (อ่านได้) | ตรวจด้วย session U12 จริง |

### Bug/UX ที่พบและแก้เพิ่ม
- `RENTAL-24-LOGIC-02` (🟢/🟠 UI) — ลบสัญญาที่มีงวดค่าเช่าคืน 500/ข้อความไม่ชัด → เปลี่ยนเป็น 409 ข้อความชัด; placeholder settings เป็น “ชื่อร้านอาหาร” (copy ผิด) → แก้เป็น “ชื่อร้าน/ธุรกิจเช่า” (Rental commit `8f87182`)

### ยังคงไม่ได้ทดสอบ (จำกัดจริง)
- Production deploy/login/DB จริง, mobile touch device จริง
- Delete งวดค่าเช่า (ไม่มีปุ่ม/flow ใน UI ที่เห็น), user CRUD เต็ม (ติด seat limit), full API RBAC ทุก endpoint/ทุก method
- Regression อัตโนมัติ/โหลดจริง/เบราว์เซอร์หลายตัว

## 16) ปิดช่องว่างเพิ่มรอบสุดท้าย (local) — 2026-12-24

| รายการ | ผล | หลักฐาน |
|---|---|---|
| User toggle ปิดใช้งาน/เปิดใช้งาน U12 | ✅ toggle ได้จริง (ปิดแล้วเปิดกลับ) | `gap-user-u12-disabled.png`, `gap-user-u12-reenabled.png` |
| U12 login หลังเปิดกลับ | ✅ login ได้ | ตรวจจริงหลัง re-enable |
| Rent delete UI | ไม่มีปุ่มลบใน UI (มี API `DELETE /api/rents/[id]` ในโค้ด) — ไม่ได้ทดสอบผ่าน UI | `gap-rents-no-delete-ui.png` |
| API RBAC (U12 session จริง) | `GET/POST /api/users`=403, `GET /api/settings`=200(read), `GET /api/assets`=200, `POST /api/assets`=400(validation ไม่ใช่ 403), `GET /api/contracts|rents|maintenance`=200 | ตรวจด้วย Playwright request + session U12 |

### สิ่งที่ยังทำไม่ได้ในสภาพแวดล้อมนี้ (ต้องพี่ฆังทำ/อนุมัติ)
- **Production Vercel + DB จริง + login จริงบน prod** — ผมทำไม่ได้ (กฎห้าม login Vercel/ห้ามแตะ prod DB/ห้าม deploy/push; ต้อง TOTP+คำสั่งชัดเจนสำหรับงานเสี่ยง) → เสี่ยงลูกค้าตีกลับสูงสุดอยู่ตรงนี้
- Touch device จริง / browser หลายตัว (มี Chromium headless เท่านั้น)
- Regression อัตโนมัติ (ยังไม่มีชุด test อัตโนมัติ)

### สถานะความชัวร์ (ตรงไปตรงมา)
- **Local dev:** ผ่านตามเคสที่ทดสอบจริง (มีหลักฐาน) และแก้บั๊กที่เจอแล้ว
- **Production ส่งลูกค้า:** ยังไม่ชัวร์ 100% จนกว่าจะทดสอบบน production จริง
