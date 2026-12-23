# Mobile / Modern Web Guidance Audit — Micro-Business-Service

> ตรวจ 2026-12-21 · หลักฐานภาพ mobile: `screenshots/ (mobile-*.png) <route>.png` (390×844, Chrome mobile emulation, touch enabled) · เกณฑ์: Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`) + skill `webapp-ux-ui-acceptance` + `ui-ux-responsive-audit`
> URL: https://micro-business-service.vercel.app

## ผลตัดสิน

**ผ่านมีเงื่อนไข (อัปเดตหลัง `fa2ce0e`)** — ทุกหน้าเปิดได้บนมือถือจริง (viewport ถูก, ไม่มี horizontal overflow, เมนูเป็น drawer แบบ mobile-first) · แก้แล้ว: drawer ปิดด้วย ESC + focus trap, PWA manifest, `100dvh`, reduced-motion, focus-visible · ยังค้าง: ตารางที่เลื่อนแนวนอนโฟกัสด้วยคีย์บอร์ดไม่ได้ (SVC-M-02), safe-area top/bottom + `viewport-fit=cover`, เป้ากดบางส่วน (ลิงก์การ์ด ~20px), `text-wrap`, meta theme-color

> **หมายเหตุ:** ตาราง "Checklist ตาม MWG", "ตารางข้อบกพร่อง" และ "คะแนน E1–E8" ด้านล่างเป็น snapshot ของ **2026-12-21 (initial)** · สถานะปัจจุบันดูหัวข้อ **"รีเทสต์ 2026-12-21 → อัปเดต 2026-12-23"** ด้านล่าง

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
| เป้ากด ≥ 44×44 บนจอ touch | ❌ ไม่ผ่าน | เปิดเมนู 40×40 · ปิดเมนู 36×36 · ปุ่มหลักสูง 34–38 · แท็บ 32–34 · "แก้ไข" 28×20 |
| เป้ากด ≥ 24×24 (WCAG 2.5.8) | ⚠️ ส่วนใหญ่ผ่าน | ลิงก์ "แก้ไข" สูง 20px ต่ำกว่า 24 |
| ตารางกว้างบนมือถือ = scroll container ที่โฟกัสได้ + มีชื่อ | ❌ ไม่ผ่าน | `overflow-x-auto` มี แต่ไม่มี `tabindex="0"`, `role="region"`, `aria-label` |
| กันรอยบาก/system bar (safe-area) | ❌ ไม่ผ่าน | ไม่มี `env(safe-area-inset-*)` และ viewport ไม่มี `viewport-fit=cover` |
| ใช้ `dvh` แทน `vh` | ❌ ไม่ผ่าน | shell ใช้ `min-h-screen` |
| เคารพ `prefers-reduced-motion` | ❌ ไม่ผ่าน | drawer `transition-transform duration-300` ไม่มี guard |
| `text-wrap: balance` / `pretty` | ❌ ไม่ผ่าน | ไม่ได้ใช้ (ข้อเสนอแนะ ไม่ใช่ข้อบกพร่อง) |
| container queries สำหรับ component | ❌ ยังไม่ได้ใช้ | ใช้ viewport breakpoint `lg:` (ข้อเสนอแนะ) |
| ปุ่มไอคอนมีชื่อ | ✅ ผ่าน | `aria-label="เปิดเมนู" / "ปิดเมนู" / "ออกจากระบบ" |
| ติดตั้งเป็น mobile app (PWA) | ❌ ไม่ผ่าน | ไม่มี `manifest`, `theme-color`, apple-touch-icon |

## ตารางข้อบกพร่อง (เรียงตามระดับ)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| SVC-M-01 | S2 Major | ทุกหน้า (เมนู/ปุ่ม action) | เป้ากดหลักเล็กกว่า 44px: hamburger 40×40, close 36×36, ปุ่ม "เพิ่มนัดหมาย" 113×36, แท็บ 114×34, "แก้ไข" 28×20 | MWG ≥44px บน touch; WCAG 2.5.8 ≥24px | เพิ่ม `min-h-11` / padding ให้ปุ่มและแท็บ; ขยาย hit area ลิงก์ "แก้ไข" | วัด bounding box ที่ 390px ต้อง ≥44×44 |
| SVC-M-02 | S2 Major | `/staff/bookings`, `/staff/contracts` | ตารางใหญ่ใช้ `overflow-x-auto` แต่ wrapper โฟกัสด้วยคีย์บอร์ดไม่ได้และไม่มีชื่อ | MWG: scroll container ต้องมี `tabindex="0"`, `role="region"`, accessible name | เพิ่ม attribute ทั้ง 3 กับ div รอบตาราง | Tab ไปที่ตารางแล้วเลื่อนซ้ายขวาด้วยลูกศรได้ |
| SVC-M-03 | S3 Minor | ทุกหน้า staff | drawer ไม่ปิดด้วย ESC (ปิดได้ด้วยปุ่มและ backdrop) | webapp-ux-ui-acceptance: modal/drawer ปิดด้วย ESC | เพิ่ม keydown handler ปิดเมื่อ Escape + คืนโฟกัสปุ่มเปิด | เปิด drawer → กด ESC → ต้องปิด |
| SVC-M-04 | S3 Minor | ทุกหน้า | ไม่มี manifest/theme-color/ไอคอนติดตั้ง → ติดตั้งเป็นแอปไม่ได้ | "mobile app" ต้องเป็น PWA ติดตั้งได้ | เพิ่ม `app/manifest.ts`, `theme-color`, ไอคอน 192/512 | Chrome mobile → "Add to Home screen" ปรากฏ |
| SVC-M-05 | S3 Minor | ทุกหน้า staff | top bar fixed ไม่กัน safe-area; viewport ไม่มี `viewport-fit=cover` | MWG: เผื่อ `env(safe-area-inset-*)` ให้ fixed bar | เพิ่ม padding safe-area ให้ top bar/drawer | ทดสอบบนเครื่องมีรอยบาก/เต็มจอ |
| SVC-M-06 | S4 Polish | ทุกหน้า staff | `min-h-screen` (vh) ไม่ใช่ `min-h-dvh` | MWG responsive-design | เปลี่ยนเป็น `min-h-dvh` | เปิดบนมือถือแล้วเลื่อน address bar ไม่กระตุก |
| SVC-M-07 | S4 Polish | ทุกหน้า staff | drawer animate 300ms ไม่เคารพ reduced motion | MWG navbar | ใช้ `motion-reduce:transition-none` | เปิด reduced motion แล้วไม่มีแอนิเมชัน |
| SVC-M-08 | S4 Polish | หน้ากฎหมาย/การ์ด | ยังไม่ใช้ `text-wrap: balance/pretty` | MWG typography | เพิ่มที่ heading/paragraph | ดูการตัดบรรทัดภาษาไทย |
| SVC-M-09 | S3 Minor | ทุกหน้า (12px meta) | ตัวอักษรเล็กสุด 12px ใน meta/label หลายจุด | E4: เนื้อความ ≥16px | ปรับ meta เป็น 13–14px | วัด computed font-size |
| SVC-M-10 | S2 Major | sidebar | Terms/Privacy ไม่มีใน sidebar (Help มี) | เงื่อนไข 3 หน้าสำคัญ | เพิ่ม 2 ลิงก์ใน NAV | เปิดเมนูมือถือเห็นครบ 3 ลิงก์ |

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

## ต้องแก้ก่อนรับงาน

1. SVC-M-01 เป้ากด ≥44px — ⚠️ บางส่วน (ปุ่ม/input/nav ผ่าน; ลิงก์การ์ด dashboard ~20px ยังเล็ก)
2. SVC-M-02 ตาราง scroll container โฟกัสได้ + มีชื่อ (ยังไม่แก้)
3. ~~SVC-M-10 เพิ่ม Terms/Privacy ใน sidebar~~ ✅ แก้แล้ว 2026-12-21
4. ~~SVC-M-03 ปิด drawer ด้วย ESC~~ ✅ แก้แล้ว 2026-12-23
5. SVC-M-04 PWA — ⚠️ manifest + icons มีแล้ว; ยังขาด `meta theme-color`
6. SVC-M-05 Safe area ด้านบน/ล่าง + `viewport-fit=cover` (ยังมีแค่ left/right)
7. SVC-M-08 `text-wrap: balance/pretty` (ยังไม่แก้)
