# Mobile Audit — Micro-Business-Pharmacy

> ตรวจซ้ำด้วย Playwright (Chromium) บน deployed 2026-12-21 · viewport **375×812** (iPhone-ish) และ **320×700** (ขั้นต่ำตาม WCAG 1.4.10) · URL: https://micro-business-pharmacy.vercel.app · บัญชี: QA Owner `qa.test.pharm.1797109152166@example.com` ร้าน `RYTZ5YJ` (portal owner)
> หลักฐานภาพมือถือ 19/19 หน้า: `screenshots-mobile/<route>.png` · แผนที่หน้าเต็ม: `Micro-Business-Pharmacy-SITEMAP.md`
> มาตรฐานอ้างอิง: Modern Web Guidance — `form-factor-adaptation`, `responsive-design`, `navbar`, `responsive-table`, `forms`
> รีเฟรชหลักฐานภาพ 2026-12-24 (375×812, บัญชี master U15/RPCDAAX): `screenshots-mobile/home.png`, `staff__dashboard.png`, `staff__pos.png`, `staff__reports.png`, `staff__settings.png`, `owner__dashboard.png` — ผล finding ด้านล่างยังเป็นของรอบ 2026-12-21 + สถานะเทียบ HEAD

> **สถานะเทียบกับ CODE ที่ HEAD `c8f1c82` (เพิ่ม 2026-12-23):** ผลด้านล่างเป็นของ 2026-12-21
> - MOB-21-01 (reports toolbar) — แก้แล้ว `app/staff/(workspace)/reports/page.tsx`
> - MOB-21-03 (input 16px) — แก้แล้ว `app/globals.css`
> - MOB-21-05 (drawer) — แก้แล้ว `components/staff/shell.tsx`
> - MOB-21-06 (dvh/safe-area) — บางส่วน: `100dvh` + safe-area left/right; ยังไม่มี top/bottom และ `viewport-fit=cover`
> - MOB-21-08 (contrast) — `#6d8270` = 0 จุดแล้ว; ปุ่ม "เพิ่ม" `/staff/settings` ยังตก (3.65)
> - MOB-21-02 (touch 44px) — มี CSS `pointer: coarse` แต่ยืนยันบนจอสัมผัสจริงไม่ได้
> - MOB-21-04 (table scroll semantics) — **ยังไม่แก้**
> - MOB-21-07 (checkbox register) — ไม่ได้ยืนยันซ้ำ

## คำตอบสั้น

**ทุกหน้าเป็น "mobile app" ได้จริงหรือไม่?** → **ใช่ในเชิง responsive** ทั้ง 19 หน้า: มี `<meta name="viewport" content="width=device-width, initial-scale=1">`, ใช้ breakpoint `lg` เปิด/ปิด sidebar เป็น drawer, และ **ไม่มี horizontal overflow ของทั้งหน้า** ที่ 375px (ที่ 320px มี 1px ที่ `/login` เท่านั้น) ทุกหน้าอ่านและกดใช้งานได้บนจอแคบ

**แต่ยังไม่ผ่านมาตรฐานครบทุกข้อ** → พบ 1 Blocker · 5 Friction · 2 ข้อควรปรับ (รายละเอียดด้านล่าง)

## Findings

| ID | หน้า | สิ่งที่พบ (วัดจริง) | ระดับ | เกณฑ์ / มาตรฐาน | หลักฐาน |
|---|---|---|---|---|---|
| MOB-21-01 | `/staff/reports` | แถบวันที่ + ปุ่ม "ดาวน์โหลด CSV" ไม่ wrap: ที่ 375px ปุ่ม CSV อยู่ที่ x=351–442 (จอ 375) → **ถูกตัดหายครึ่งปุ่ม**; ที่ 320px ช่องวันที่สิ้นสุด (right=343) ก็ถูกตัด และทั้งหน้าไม่มี scroll (ไม่สามารถเลื่อนไปกดได้) | 🔴 Blocker | WCAG 1.4.10 Reflow · MWG `form-factor-adaptation`: toolbar ต้อง wrap ไม่ clip | [staff__reports.png](screenshots-mobile/staff__reports.png) |
| MOB-21-02 | ทุกหน้าใน staff workspace + owner | touch target ต่ำกว่า 44×44 ที่ guidance แนะนำสำหรับจอสัมผัส: ปุ่ม "เปิดเมนู" 40×40, "ปิดเมนู" 36×36, "ออกจากระบบ" สูง 38, select 41, input 38–42, ปุ่ม "แก้ไข/ลบ" ในตั้งค่า สูง 28 | 🟠 Friction | WCAG 2.5.8 (ขั้นต่ำ 24×24) ผ่าน แต่ WCAG 2.5.5 / MWG แนะนำ 44×44 บน touch | [staff__settings.png](screenshots-mobile/staff__settings.png) · [staff__pos.png](screenshots-mobile/staff__pos.png) |
| MOB-21-03 | `/register`, `/staff/settings`, `/staff/reports` | ฟอนต์ใน input/select/date เป็น **14px** (< 16px) → iOS Safari จะซูมเข้าอัตโนมัติเมื่อโฟกัสช่องกรอก ทำให้เลย์เอาต์กระโดด | 🟠 Friction | มาตรฐานฟอร์มมือถือ: input ต้อง ≥16px เพื่อไม่ให้ iOS auto-zoom (MWG `forms`) | [register.png](screenshots-mobile/register.png) · [staff__settings.png](screenshots-mobile/staff__settings.png) |
| MOB-21-04 | `/staff/dashboard` | ตารางล็อตยา กว้าง 560px ในกล่อง 326px (scroll ได้) แต่กล่องไม่มี `tabindex="0"`, `role="region"`, และ accessible name → ผู้ใช้คีย์บอร์ดเลื่อนตารางไม่ได้ และไม่มีสัญญาณว่ามีคอลัมน์ซ่อนอยู่ขวา | 🟠 Friction | MWG `responsive-table` · WCAG 2.1.1 | [staff__dashboard.png](screenshots-mobile/staff__dashboard.png) |
| MOB-21-05 | Drawer เมนูมือถือ (`components/staff/shell.tsx`) | เป็น off-canvas แบบ `translate-x` ไม่ใช่ `dialog`/popover: ปุ่มเปิดเมนูไม่มี `aria-expanded`/`aria-controls`, ไม่มี Escape ปิด, ไม่มี focus trap, ไม่ล็อกการเลื่อนหลังจอ และลิงก์ในเมนูที่ปิดอยู่ยังอยู่ใน Tab order (ยืนยัน: Tab 8 ครั้งแรกเข้าไปที่ลิงก์ sidebar ไม่ใช่ปุ่ม "เปิดเมนู") | 🟠 Friction | MWG `navbar` (ใช้ popover/dialog + focus management) · WCAG 2.4.3 | [staff__dashboard.png](screenshots-mobile/staff__dashboard.png) |
| MOB-21-06 | ทุกหน้า | ใช้ `min-h-screen` (100vh) แทน `dvh`; viewport ไม่มี `viewport-fit=cover` และไม่มี `env(safe-area-inset-*)` สำหรับ fixed header | 🟡 ปรับปรุง | MWG `responsive-design` + `form-factor-adaptation` (ใช้ dvh, เผื่อ notch/system bars) | ทุกภาพ |
| MOB-21-07 | `/register` | checkbox ยอมรับข้อกำหนด 13×16px (แม้อยู่ใน label) เล็กกว่ามาตรฐาน touch มาก | 🟡 ปรับปรุง | MWG `form-factor-adaptation`: วัดที่ label ≥44px | [register.png](screenshots-mobile/register.png) |
| MOB-21-08 | หลายหน้า | Contrast ข้อความรองต่ำกว่า AA (4.5:1): `/owner/dashboard` 3.77–4.14 · หัวตาราง `/staff/dashboard` 3.85 · `/help` 4.14 (วัดจาก computed style) | 🟠 Friction | WCAG 1.4.3 | [owner__dashboard.png](screenshots-mobile/owner__dashboard.png) · [staff__dashboard.png](screenshots-mobile/staff__dashboard.png) |

## สิ่งที่ผ่านแล้ว (19/19 หน้า)

- ✅ viewport meta ถูกต้อง (`width=device-width, initial-scale=1`) ทุกหน้า
- ✅ ไม่มี horizontal page overflow ที่ 375px (ทุกหน้า = 0px) และที่ 320px (ยกเว้น `/login` เกิน 1px)
- ✅ Sidebar ยุบเป็น drawer ที่จอ < `lg` พร้อม overlay และปุ่มเปิด/ปิดที่มี `aria-label`
- ✅ เนื้อหาหลัก (การ์ด, ฟอร์ม, POS, ใบเสร็จ) ยืดหยุ่นตามจอ ไม่ล้นออกนอกหน้า
- ✅ ภาษาไทยตัดบรรทัดได้สวย ไม่มีคำล้นกรอบ (ยกเว้น toolbar ของ reports ตาม MOB-21-01)
- ✅ หน้า `/receipt/[id]` (ใบเสร็จ) พอดีจอ 375/320 และไม่มี overflow

## ตารางรายหน้า (มือถือ 375×812)

| หน้า (คลิกดูภาพมือถือ) | Overflow 375 | Overflow 320 | สรุป |
|---|---|---|---|
| [หน้าแรก `/`](screenshots-mobile/home.png) | 0 | 0 | ✅ |
| [เลือกช่องทางเข้าสู่ระบบ `/login`](screenshots-mobile/login.png) | 0 | 1px | ✅ (เกิน 1px ไม่มีอะไรถูกตัด) |
| [เจ้าของร้านเข้าสู่ระบบ `/owner/login`](screenshots-mobile/owner__login.png) | 0 | 0 | ✅ |
| [พนักงานเข้าสู่ระบบ `/staff/login`](screenshots-mobile/staff__login.png) | 0 | 0 | ✅ |
| [สมัครใช้งาน `/register`](screenshots-mobile/register.png) | 0 | 0 | 🟠 MOB-21-03, MOB-21-07 |
| [ข้อกำหนด `/terms`](screenshots-mobile/terms.png) | 0 | 0 | ✅ |
| [ความเป็นส่วนตัว `/privacy`](screenshots-mobile/privacy.png) | 0 | 0 | ✅ |
| [ช่วยเหลือ `/help`](screenshots-mobile/help.png) | 0 | 0 | ✅ |
| [ข้อมูลทางกฎหมาย `/legal`](screenshots-mobile/legal.png) | 0 | 0 | ✅ |
| [Owner dashboard `/owner/dashboard`](screenshots-mobile/owner__dashboard.png) | 0 | 0 | 🟠 MOB-21-02 (drawer/44px ใหม่ `a98180f` ตรวจ local 320/390 แล้ว; ภาพยังเป็นก่อนแก้) |
| [Staff dashboard `/staff/dashboard`](screenshots-mobile/staff__dashboard.png) | 0 | 0 | 🟠 MOB-21-02, MOB-21-04, MOB-21-05 |
| [POS `/staff/pos`](screenshots-mobile/staff__pos.png) | 0 | 0 | 🟠 MOB-21-02 (select 41px) |
| [ใบสั่งยา `/staff/prescriptions`](screenshots-mobile/staff__prescriptions.png) | 0 | 0 | 🟠 MOB-21-02 |
| [คลังยา `/staff/stock-batches`](screenshots-mobile/staff__stock-batches.png) | 0 | 0 | 🟠 MOB-21-02 (input 42px) |
| [ทะเบียนยา `/staff/products`](screenshots-mobile/staff__products.png) | 0 | 0 | 🟠 MOB-21-02 (ปุ่มเพิ่ม 36px) |
| [บุคลากร `/staff/users`](screenshots-mobile/staff__users.png) | 0 | 0 | 🟠 MOB-21-02 |
| [ตั้งค่า `/staff/settings`](screenshots-mobile/staff__settings.png) | 0 | 0 | 🟠 MOB-21-02, MOB-21-03 |
| [รายงานยอดขาย `/staff/reports`](screenshots-mobile/staff__reports.png) | 0 (แต่ปุ่ม CSV ถูกตัด) | 0 (ถูกตัด) | 🔴 MOB-21-01 · 🟠 MOB-21-03 |
| [ใบเสร็จ `/receipt/[id]`](screenshots-mobile/receipt__93d6480b.png) | 0 | 0 | ✅ |

## ข้อเสนอแก้ (เรียงตามความสำคัญ)

1. **`/staff/reports`:** เปลี่ยนแถบตัวกรองเป็น `flex flex-wrap` + ให้ date input `min-w-0 flex-1` และปุ่ม CSV ขึ้นบรรทัดใหม่เมื่อจอแคบ (แก้ MOB-21-01)
2. **Touch targets:** ปุ่มเมนู/ปิดเมนู/ออกจากระบบ ให้ `min-h-11 min-w-11` (44px) และ input/select ให้สูง ≥44px บน `@media (pointer: coarse)`
3. **Input font:** ตั้ง input/select/textarea เป็น `text-base` (16px) บนมือถือ เพื่อกัน iOS zoom
4. **ตาราง dashboard:** ใส่ `tabindex="0" role="region" aria-label="..."` ที่กล่อง scroll (หรือทำ stacked layout บนจอแคบ)
5. **Drawer:** ใช้ `<dialog>`/popover พร้อม `aria-expanded`, ปิดด้วย Escape, trap focus, และซ่อนเมนูที่ปิดจาก tab order (`inert`/`hidden`)
6. **รายละเอียด:** เปลี่ยน `min-h-screen` → `min-h-dvh`, เพิ่ม `viewport-fit=cover` + safe-area padding, ขยาย label ของ checkbox ใน `/register`

> ตรวจด้วย Modern Web Guidance (form-factor-adaptation, responsive-design, navbar, responsive-table, forms) เทียบกับ DOM/CSS จริงของ deployed site
