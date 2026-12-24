# Mobile / Modern Web Guidance Audit — Micro-Business-Service

> ตรวจ 2026-12-21 · หลักฐานภาพ mobile: `screenshots/ (mobile-*.png) <route>.png` (390×844, Chrome mobile emulation, touch enabled) · เกณฑ์: Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`) + skill `webapp-ux-ui-acceptance` + `ui-ux-responsive-audit`
> URL: https://micro-business-service.vercel.app

## ผลตัดสิน

**อัปเดต 2026-12-25 (แก้ในโค้ด local, รอ deploy+รีเทสบน deployed)** — ทุกหน้าเปิดได้บนมือถือจริง (viewport ถูก, ไม่มี horizontal overflow, เมนูเป็น drawer แบบ mobile-first) · แก้แล้วในโค้ด: SVC-M-02 table wrapper a11y, SVC-M-04 theme-color meta, SVC-M-05 viewport-fit=cover + safe-area bottom, SVC-M-08 text-wrap, SVC-M-01 ปรับลิงก์การ์ด dashboard เป็น min-h-11 (และเดิมมี touch target rule) · ของที่แก้ก่อนหน้าแล้วยืนยัน deployed: ESC/focus trap, PWA manifest/icons, 100dvh, reduced-motion, focus-visible

> **หมายเหตุ:** ตาราง "Checklist ตาม MWG" และ "ตารางข้อบกพร่อง" ด้านล่างเป็น snapshot เริ่มต้น **2026-12-21**; สถานะล่าสุดดูหัวข้อ **"สถานะล่าสุด 2026-12-25"** ด้านล่าง

## ขอบเขตที่ตรวจ

- 14 หน้า (13 route + /login ตอนหลุด session) ที่ 3 ความกว้าง: **320px, 390px (Chrome headless mobile emulation, touch 5 จุด), 1440px (desktop)**
- เมนู drawer ที่ 390px: เปิด/ปิด, คลิก backdrop, ESC
- ยังไม่ได้ตรวจ: contrast จริง, keyboard tab order ทั้งหน้า, screen reader, zoom 200%, Safari/iOS จริง, INP จากผู้ใช้จริง, ตารางข้อมูลจริงบนมือถือ (headless ข้อมูลยังไม่ขึ้นตอนวัด — ตรวจจากโค้ดแทน)

## ผลวัดจริง 3 ความกว้าง

| ความกว้าง | หน้าทั้งหมด | horizontal overflow | หมายเหตุ |
|---|---|---|---|
| 320px | 13 | ไม่พบ (0 หน้า) | ความกว้างต่ำสุดตาม WCAG 1.4.10 |
| 390px | 13 + login | ไม่พบ (0 หน้า) | ภาพหลักฐาน `screenshots/ (mobile-*.png) ` |
| 1440px | 13 | ไม่พบ (0 หน้า) | desktop ไม่กระทบ layout |

## Checklist ตาม Modern Web Guidance

| ข้อ (MWG form-factor-adaptation / responsive-design / navbar) | ผล | หลักฐาน |
|---|---|---|
| viewport meta | ✅ ผ่าน | `width=device-width, initial-scale=1` ทุกหน้า |
| ไม่มี horizontal overflow | ✅ ผ่าน | ทุกหน้า `scrollWidth = clientWidth = 390` |
| mobile-first navigation (hamburger + drawer) | ✅ ผ่าน | top bar `lg:hidden`, aside off-canvas, backdrop, ปุ่มปิด |
| drawer เปิด/ปิด | ✅ ผ่าน | x: -280 → 0 → -280 |
| คลิกพื้นหลังปิด drawer | ✅ ผ่าน | หลังคลิก overlay x = -280 |
| ESC ปิด drawer | ❌ ไม่ผ่าน | กด ESC แล้ว drawer ยังเปิด (x = 0) |
| เป้ากด ≥ 44×44 บนจอ touch | ✅ แก้แล้ว (local, รอ deploy) | เพิ่ม min-h 44px rule + ปรับลิงก์การ์ด dashboard เป็น `min-h-11`; ต้องรีเทสวัดจริงบน deployed |
| เป้ากด ≥ 24×24 (WCAG 2.5.8) | ✅ แก้แล้ว (local, รอ deploy) | ปรับลิงก์การ์ด dashboard ให้ min-h-11; ต้องรีเทสวัดจริง |
| ตารางกว้างบนมือถือ = scroll container ที่โฟกัสได้ + มีชื่อ | ✅ แก้แล้ว (local, รอ deploy) | เพิ่ม `tabIndex={0} role="region" aria-label` ให้ตาราง bookings/contracts |
| กันรอยบาก/system bar (safe-area) | ✅ แก้แล้ว (local, รอ deploy) | เพิ่ม `viewport-fit=cover` + safe-area bottom/left/right ใน body (top bar ยังใช้ layout เดิม) |
| ใช้ `dvh` แทน `vh` | ✅ แก้แล้ว (deployed ก่อนหน้า) | `.min-h-screen { min-height: 100dvh }` |
| เคารพ `prefers-reduced-motion` | ✅ แก้แล้ว (deployed ก่อนหน้า) | media query ลด animation/transition |
| `text-wrap: balance` / `pretty` | ✅ แก้แล้ว (local, รอ deploy) | เพิ่ม `h1,h2,h3{text-wrap:balance}` และ `p,li,td,th{text-wrap:pretty}` |
| container queries สำหรับ component | ❌ ยังไม่ได้ใช้ | ใช้ viewport breakpoint `lg:` (ข้อเสนอแนะ) |
| ปุ่มไอคอนมีชื่อ | ✅ ผ่าน | `aria-label="เปิดเมนู" / "ปิดเมนู" / "ออกจากระบบ" |
| ติดตั้งเป็น mobile app (PWA) | ✅ แก้แล้ว (local, รอ deploy) | manifest/icons มีอยู่แล้ว; เพิ่ม `meta theme-color` ใน layout viewport |

## ตารางข้อบกพร่อง (เรียงตามระดับ)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| SVC-M-01 | S2 Major | ทุกหน้า (เมนู/ปุ่ม action) | เป้ากดหลักเล็กกว่า 44px (เดิม) | MWG ≥44px บน touch; WCAG 2.5.8 ≥24px | เพิ่ม min-h 44px rule + ปรับลิงก์การ์ด dashboard `min-h-11` | ✅ แก้แล้ว (local, รอ deploy/retest วัดจริง) |
| SVC-M-02 | S2 Major | `/staff/bookings`, `/staff/contracts` | wrapper ไม่มี tabindex/role/aria-label (เดิม) | MWG: scroll container ต้องมี `tabindex="0"`, `role="region"`, accessible name | เพิ่ม attribute ครบ | ✅ แก้แล้ว (local, รอ deploy/retest) |
| SVC-M-03 | S3 Minor | ทุกหน้า staff | drawer ไม่ปิดด้วย ESC (เดิม) | webapp-ux-ui-acceptance | เพิ่ม keydown handler | ✅ แก้แล้ว (ยืนยัน deployed 2026-12-23) |
| SVC-M-04 | S3 Minor | ทุกหน้า | ขาด meta theme-color (manifest/icons มีแล้ว) | PWA/mobile polish | เพิ่ม theme-color ใน viewport metadata | ✅ แก้แล้ว (local, รอ deploy/retest) |
| SVC-M-05 | S3 Minor | ทุกหน้า staff | safe-area/viewport-fit ไม่ครบ (เดิม) | MWG safe-area | เพิ่ม `viewport-fit=cover` + safe-area bottom/left/right | ✅ แก้แล้วบางส่วน (local, รอ deploy/retest; top bar ยังไม่ใส่ safe-area top แยก) |
| SVC-M-06 | S4 Polish | ทุกหน้า staff | ใช้ vh (เดิม) | MWG responsive-design | ใช้ 100dvh | ✅ แก้แล้ว (deployed ก่อนหน้า) |
| SVC-M-07 | S4 Polish | ทุกหน้า staff | animation ไม่เคารพ reduced motion (เดิม) | MWG navbar | media query reduce motion | ✅ แก้แล้ว (deployed ก่อนหน้า) |
| SVC-M-08 | S4 Polish | หน้ากฎหมาย/การ์ด | ไม่ใช้ text-wrap (เดิม) | MWG typography | เพิ่ม balance/pretty | ✅ แก้แล้ว (local, รอ deploy/retest) |
| SVC-M-09 | S3 Minor | ทุกหน้า (12px meta) | ตัวอักษร meta 12px บางจุด | E4 | ปรับ meta เป็น 13–14px | ⚠️ ยังไม่แก้ |
| SVC-M-10 | S2 Major | sidebar | Terms/Privacy ไม่มีใน sidebar (เดิม) | เงื่อนไข 3 หน้าสำคัญ | เพิ่มลิงก์ใน NAV | ✅ แก้แล้ว (ยืนยัน deployed 2026-12-23) |

## คะแนนความสวยงาม (E1–E8)

| ข้อ | คะแนน | เหตุผล |
|---|---|---|
| E1 ลำดับสายตา | 4 | heading + การ์ดสรุปเด่น อ่าน 5 วิรู้ว่าหน้านี้ทำอะไร |
| E2 layout/grid | 4 | การ์ดชิดขอบสม่ำเสมอ ไม่มีของตกขอบที่ 390px |
| E3 spacing | 4 | ใช้ scale เดียว สม่ำเสมอทุกหน้า |
| E4 typography | 3 | เนื้อความ 14px และ meta 12px เล็กไปนิดบนมือถือ |
| E5 สี | 4 | โทนเขียว Service Suite + สีเตือน/สำเร็จชัด |
| E6 ความสม่ำเสมอ | 4 | component การ์ด/ปุ่ม/มุมโค้งเหมือนกัน |
| E7 ความประณีต | 3 | หลายหน้าค้าง "กำลังโหลด..." หลายวินาที และโหลดข้อมูลช้า |
| E8 เอกลักษณ์ | 4 | แบรนด์ Service Suite ชัดทั้งสาธารณะและหลังบ้าน |

เฉลี่ย **3.75 / 5**

## รีเทสต์ 2026-12-21 → อัปเดต 2026-12-23 (deploy `fa2ce0e`)

> ตรวจ deployed ใหม่ที่ 390px · หลักฐาน: `screenshots/ (ชุดใหม่ 2026-12-23) `

| ID | ผลรีเทสต์ | หลักฐาน |
|---|---|---|
| SVC-M-01 เป้ากด ≥44px | ⚠️ แก้แล้วบางส่วน | โค้ด `globals.css:42-46` ครอบ `button/input/select/textarea` + `aside a[href], nav a[href]` · วัดสด 390px touch: bookings 0 จุดเล็ก · dashboard ยังมีลิงก์การ์ด 132×20, 120×20, 95×20, 99×20 (ปุ่ม/input/nav ผ่าน 44px) |
| SVC-M-02 ตาราง scroll wrapper | ❌ ยังไม่แก้ | วัดสด `/staff/bookings` 390px: table 396px ใน wrapper 356px, `overflow-x: auto`, `tabindex=null`, `role=null`, `aria-label=null` |
| SVC-M-03 ESC ปิด drawer | ✅ แก้แล้ว | ยืนยัน deployed: เปิด x=0 → ESC x=-280 และคืนโฟกัสปุ่มเปิด · Tab วนในเมนู |
| SVC-M-04 PWA | ⚠️ แก้บางส่วน | manifest link + `/manifest.webmanifest` 200 + icons 192/512 200 · **ยังขาด `meta[name=theme-color]`** (theme_color มีแค่ใน manifest JSON) |
| SVC-M-05 Safe area | ⚠️ บางส่วน | วัดสด 390px: body padding ซ้าย/ขวา = 0, top bar padding-top = 0, viewport ไม่มี `viewport-fit=cover` |
| SVC-M-06 `dvh` | ✅ แก้แล้ว | `.min-h-screen { min-height: 100dvh }` |
| SVC-M-07 reduced-motion | ✅ แก้แล้ว | media query ลด animation/transition |
| SVC-M-08 text-wrap | ❌ ยังไม่แก้ | ไม่พบ `text-wrap: balance/pretty` |
| SVC-M-10 Terms/Privacy sidebar | ✅ แก้แล้ว | ทุกหน้า staff มี Terms · Legal · Privacy · Help |

**ยังผ่าน:** ไม่มี horizontal overflow ทั้ง 13 หน้าที่ 320/390/1440 · drawer เปิด/ปิด/backdrop ใช้ได้ · ปุ่มไอคอนมี aria-label

## สิ่งที่ทำได้ดี

- ทุกหน้าไม่ล้นแนวนอนที่ 390px และ layout viewport ถูกต้อง (viewport meta ครบ)
- เมนูเป็น mobile-first จริง: top bar + hamburger + drawer + backdrop ปิดได้
- เมนู sidebar ใช้ `min-h-[44px]` กับลิงก์เมนูครบ
- ปุ่มไอคอนมี `aria-label` ครบ
- หน้า public (`/`, `/help`, `/terms`, `/privacy`, `/legal`, `/register`) ใช้งานบนมือถือได้โดยไม่ต้องล็อกอิน

## สถานะล่าสุด 2026-12-25

- ✅ SVC-M-01 เป้ากด ≥44px — แก้ในโค้ด (local) เพิ่ม min-h 44px rule + ปรับลิงก์ dashboard เป็น min-h-11 (รอ deploy/retest วัดจริง)
- ✅ SVC-M-02 ตาราง scroll container โฟกัสได้ + มีชื่อ — แก้ในโค้ด (local) (รอ deploy/retest)
- ✅ SVC-M-03 ปิด drawer ด้วย ESC — แก้แล้ว (ยืนยัน deployed 2026-12-23)
- ✅ SVC-M-04 PWA theme-color — แก้ในโค้ด (local) เพิ่ม meta theme-color (manifest/icons มีอยู่แล้ว) (รอ deploy/retest)
- ✅ SVC-M-05 Safe area + viewport-fit — แก้บางส่วนในโค้ด (local) เพิ่ม `viewport-fit=cover` + safe-area bottom/left/right (รอ deploy/retest)
- ✅ SVC-M-06 `dvh` — แก้แล้ว (deployed ก่อนหน้า)
- ✅ SVC-M-07 reduced-motion — แก้แล้ว (deployed ก่อนหน้า)
- ✅ SVC-M-08 `text-wrap: balance/pretty` — แก้ในโค้ด (local) (รอ deploy/retest)
- ⚠️ SVC-M-09 meta text 12px บางจุด — ยังไม่แก้
- ✅ SVC-M-10 Terms/Privacy sidebar — แก้แล้ว (ยืนยัน deployed 2026-12-23)

**หมายเหตุ:** รายการที่ทำเครื่องหมาย "แก้ในโค้ด (local)" คือแก้โค้ดแล้วแต่ยังไม่ deploy/retest บน deployed; ต้องรีเทสด้วย browser จริงหลัง deploy.
