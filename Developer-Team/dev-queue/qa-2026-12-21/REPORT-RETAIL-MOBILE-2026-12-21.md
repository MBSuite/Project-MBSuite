# รายงานตรวจ Mobile / Responsive — Micro-Business-Retail

> วันที่ 2026-12-21 · MODE: TESTER · ตรวจกับ dev server ในเครื่อง `http://localhost:3011` (บัญชี `admin@retail.local`)
> วิธี: เปิดด้วย Playwright จริงที่ความกว้าง **320 / 390 / 768 / 1280 px** ทุกหน้า 16 route แล้ววัด `scrollWidth` เทียบ viewport + เก็บขนาดปุ่มที่แตะได้ + ถ่ายภาพหลักฐาน
> หลักฐาน: `evidence/retail-320/` และ `evidence/retail-390/` (อย่างละ 16 ภาพ ครบทุก route)
> มาตรฐานอ้างอิง: `mbsuite-ux-skill` (MBSuite UX Standard) + Modern Web Guidance (`responsive-design`, `form-factor-adaptation`, `navigation-drawer`, `responsive-table`)

## สรุปสั้น

- ✅ **ไม่มี horizontal overflow ที่ระดับหน้า ที่ทั้ง 4 ความกว้าง ทั้ง 16 route** (320/390/768/1280)
- ✅ Mobile-first ทำได้ดี: viewport meta มี, การ์ด/ฟอร์มไหลเป็นคอลัมน์เดียว, ตารางเดียว (โปรโมชัน) ถูกห่อ `overflow-x-auto` ตาม MWG `responsive-table`
- ✅ Sidebar: drawer `min(280px,86vw)`, expanded 270px, header 96px, เมนู 16px และสูง ≥44px, ปุ่มเปิด/ปิดมี `aria-label`, ฟอนต์ Geist
- ✅ ไม่มีฟอนต์ต่ำกว่า 12px, ไม่มี `100vw` สำหรับ layout, ไม่มี `h-screen` ที่เป็นปัญหา (ใช้ `min-h-screen` ซึ่งสูงขั้นต่ำไม่ตัดเนื้อหา)
- 🟠 **7 เรื่องที่ยังไม่ผ่านมาตรฐาน** (ไม่ใช่ broken layout แต่เป็น touch target / a11y / 320px friction) — ดูหัวข้อถัดไป

## Findings

| ID | เรื่อง | หลักฐาน | ระดับ | เกณฑ์ตรวจรับ | สถานะ |
|---|---|---|---|---|---|
| RETAIL-M-01 | **Sidebar ไม่มีลิงก์ Terms & Privacy** มีแค่ Help | navLinks: ภาพรวม · POS · สินค้า · โปรโมชัน · สต็อก · รายงาน · พนักงาน · ตั้งค่า · ช่วยเหลือ | 🟠 Friction | ลิงก์ 3 หน้าที่สำคัญต้องอยู่ใน sidebar | ❌ FAIL |
| RETAIL-M-02 | **Touch target ต่ำกว่า 44×44px** หลายจุด | ปุ่มเปิดเมนู 40×40 · ปิดเมนู 36×36 · แก้ไขสินค้า 28×20 · ซ่อน 24×20 · ปิดใช้งาน 50×20 · แก้ไข/ลบหมวดหมู่ 44×28 / 32×28 · ประวัติสต็อก 36×20 · ปุ่มเคลื่อนไหว 135×32 · ปุ่มโปรโมชัน 46×30 · แท็บตั้งค่า 38px · ปุ่มชำระ/พักบิล 38–42px · ปุ่ม ± ในตะกร้า 28×28 · ปุ่มเพิ่ม 48×38 | 🟠 Friction | ปุ่ม/รายการที่แตะได้ ≥44×44px (mbsuite-ux-skill §4, MWG form-factor-adaptation) | ❌ FAIL |
| RETAIL-M-03 | **Drawer ยังไม่ตรง MWG `navigation-drawer`**: เป็น `<div>` + overlay ไม่ใช่ dialog/popover → ไม่มี focus trap, กด Escape ไม่ปิด, ไม่มี `aria-modal`/`role="dialog"`, ไม่ล็อกการเลื่อนหน้าข้างหลัง | `components/staff/shell.tsx` (div fixed + aside translate) | 🟠 Friction | Drawer แบบ modal ต้องจัดการ focus, Escape, inert, backdrop | ❌ FAIL |
| RETAIL-M-04 | **ที่ 320px บางแถบกว้างเกิน viewport → ต้องเลื่อนแนวนอนใน `main`** | POS แถบสแกนบาร์โค้ด · กลุ่มปุ่มแถวสินค้า/สต็อก · แถบวันที่ของรายงาน · แท็บตั้งค่า | 🟠 Friction (320 เท่านั้น) | เนื้อหาไม่ถูกตัด/ไม่ต้องเลื่อนทั้งหน้า (WCAG 1.4.10) | ❌ FAIL (320px) |
| RETAIL-M-05 | **ไม่มี collapsed rail 72px ที่ 768px** — ต่ำกว่า 1024 ใช้ hamburger + drawer แทน | `lg:w-[270px]`, `lg:hidden` ที่ header; ภาพ `evidence/retail-390/staff__dashboard.png` | 🟠 Deviate | mbsuite-ux-skill: rail 72px ที่ <1024, drawer บนมือถือ | ⚠️ ขอยืนยันกับพี่ฆัง (form factor นี้ใช้ drawer ได้) |
| RETAIL-M-06 | **ไม่ใช่ PWA ที่ติดตั้งได้**: ไม่มี manifest / theme-color; viewport ไม่มี `viewport-fit=cover` | `<meta name="viewport" content="width=device-width, initial-scale=1">` | ℹ️ Info | ถ้าต้องการ "mobile app" แบบติดตั้ง ต้องมี manifest+icons | ⚠️ ขึ้นกับนิยาม "mobile app" |
| RETAIL-M-07 | **ตารางโปรโมชัน** กว้างกว่าจอที่ 320/390 แต่ห่อใน `overflow-x-auto` | `app/staff/promotions/page.tsx:315` | ✅ PASS | MWG responsive-table: 2D content scroll ใน container ได้ | ✅ |

## ต่อหน้า (16 route)

ทุกแถว = วัดจริง 4 ความกว้าง · ลิงก์ภาพคือ `320px` (กดดู `390px` ได้ที่โฟลเดอร์ `evidence/retail-390/`)

| Route | ภาพ 320px | Overflow 320/390/768/1280 | หมายเหตุ |
|---|---|---|---|
| `/` | [home](evidence/retail-320/home.png) | 0 / 0 / 0 / 0 | Landing อ่านง่าย, hero ปรับได้ |
| `/login` | [login](evidence/retail-320/login.png) | 0 / 0 / 0 / 0 | ฟอร์มกว้างเต็มที่ 320px, input 16px (ไม่ zoom บน iOS) |
| `/register` | [register](evidence/retail-320/register.png) | 0 / 0 / 0 / 0 | checkbox 13×16 แต่อยู่ใน `<label>` ที่มีข้อความ (ยอมรับได้) |
| `/terms` | [terms](evidence/retail-320/terms.png) | 0 / 0 / 0 / 0 | เอกสารอ่านได้ทุกความกว้าง |
| `/privacy` | [privacy](evidence/retail-320/privacy.png) | 0 / 0 / 0 / 0 | เอกสารอ่านได้ทุกความกว้าง |
| `/legal` | [legal](evidence/retail-320/legal.png) | 0 / 0 / 0 / 0 | ลิงก์ในเอกสารเป็นลิงก์ในประโยค (ยกเว้น touch target) |
| `/help` | [help](evidence/retail-320/help.png) | 0 / 0 / 0 / 0 | ลิงก์เอกสารเป็นลิงก์ในประโยค |
| `/staff/dashboard` | [staff__dashboard](evidence/retail-320/staff__dashboard.png) | 0 / 0 / 0 / 0 | เปิดเมนู 40×40 · ทางลัด 20px สูง |
| `/staff/pos` | [staff__pos](evidence/retail-320/staff__pos.png) | 0 / 0 / 0 / 0 | 320px: แถบสแกนกว้างเกิน · ปุ่มชำระ 38–42px · ± ตะกร้า 28×28 |
| `/staff/products` | [staff__products](evidence/retail-320/staff__products.png) | 0 / 0 / 0 / 0 | 320px: กลุ่มปุ่มแถวกว้างเกิน · ปุ่มแถวสูง 20px |
| `/staff/promotions` | [staff__promotions](evidence/retail-320/staff__promotions.png) | 0 / 0 / 0 / 0 | ตารางเลื่อนใน container (ถูกต้อง) · ปุ่มแถวสูง 30px |
| `/staff/stock` | [staff__stock](evidence/retail-320/staff__stock.png) | 0 / 0 / 0 / 0 | 320px: กลุ่มปุ่มแถวกว้างเกิน · ประวัติ 36×20 |
| `/staff/reports` | [staff__reports](evidence/retail-320/staff__reports.png) | 0 / 0 / 0 / 0 | 320/390: แถบวันที่กว้างเกิน · input สูง 38px |
| `/staff/users` | [staff__users](evidence/retail-320/staff__users.png) | 0 / 0 / 0 / 0 | เรียบง่าย ไม่มีปัญหา |
| `/staff/settings` | [staff__settings](evidence/retail-320/staff__settings.png) | 0 / 0 / 0 / 0 | 320px: แท็บกว้างเกิน · แท็บสูง 38px · แก้ไข/ลบ 28px |
| `/receipt/[id]` | [receipt__6cc42fff](evidence/retail-320/receipt__6cc42fff.png) | 0 / 0 / 0 / 0 | สะอาดทุกความกว้าง + พิมพ์ได้ |

## สิ่งที่ทำถูกตามมาตรฐานแล้ว

- Mobile-first ด้วย Tailwind breakpoint (`sm:` / `md:` / `lg:`) ไม่มี fixed width ที่ดันหน้าล้น
- Sidebar ตรงสเปก: 270px บน desktop, drawer `min(280px,86vw)`, header 96px (`h-24`), เมนู 16px + `min-h-[44px]`, `aria-label` ที่ปุ่มเปิด/ปิด, ฟอนต์ Geist เท่านั้น
- ไม่มีฟอนต์ < 12px ทั้งโปรเจกต์ (ตรวจด้วย grep แล้วไม่พบ `text-[10px]`/`text-[11px]`)
- ตารางข้อมูลเดียวจัดการแบบ scroll container ตาม MWG ไม่บีบคอลัมน์จนอ่านไม่ได้
- ภาษามือถือ: main content `min-w-0`, `truncate` เฉพาะชื่อสินค้า, ฟอร์มเป็นคอลัมน์เดียวที่ 320px

## ลำดับการแก้ที่แนะนำ (ถ้าพี่ฆังให้แก้)

1. RETAIL-M-01: เพิ่ม Terms/Privacy ใน sidebar (และคง Help) — ตรงเงื่อนไข 3 หน้าที่สำคัญ
2. RETAIL-M-02: ขยาย touch target เป็น ≥44px (ขยาย hit area ด้วย padding/pseudo-element ไม่ต้องขยายหน้าตาปุ่ม)
3. RETAIL-M-03: ทำ drawer ให้เป็น modal semantics (dialog/popover + Escape + focus trap + inert)
4. RETAIL-M-04: ให้แถบเครื่องมือ/แถวปุ่ม wrap (`flex-wrap`) ที่ 320px
5. RETAIL-M-05/06: ยืนยันกับพี่ฆังเรื่อง rail ที่ 768px และนิยาม "mobile app" ว่าต้องติดตั้งได้ (PWA) หรือไม่

**หมายเหตุ:** การตรวจนี้เป็น MODE: TESTER จึงยังไม่แก้โค้ดใด ๆ — รอพี่ฆังยืนยันก่อนลงมือโหมด DEV
