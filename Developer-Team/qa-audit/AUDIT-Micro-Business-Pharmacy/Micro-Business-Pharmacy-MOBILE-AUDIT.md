# Mobile Audit — Micro-Business-Pharmacy

> ตรวจซ้ำด้วย Playwright (Chromium) บน deployed 2026-12-21 · viewport **375×812** (iPhone-ish) และ **320×700** (ขั้นต่ำตาม WCAG 1.4.10) · URL: https://micro-business-pharmacy.vercel.app · บัญชี: QA Owner `qa.test.pharm.1797109152166@example.com` ร้าน `RYTZ5YJ` (portal owner)
> หลักฐานภาพมือถือ 19/19 หน้า: `screenshots-mobile/<route>.png` · แผนที่หน้าเต็ม: `Micro-Business-Pharmacy-SITEMAP.md`
> มาตรฐานอ้างอิง: Modern Web Guidance — `form-factor-adaptation`, `responsive-design`, `navbar`, `responsive-table`, `forms`
> รีเฟรชหลักฐานภาพ 2026-12-24 (375×812, บัญชี master U15/RPCDAAX): `screenshots-mobile/home.png`, `staff__dashboard.png`, `staff__pos.png`, `staff__reports.png`, `staff__settings.png`, `owner__dashboard.png` — ผล finding ด้านล่างยังเป็นของรอบ 2026-12-21 + สถานะเทียบ HEAD

> **สถานะเทียบกับ CODE (อัปเดต 2026-12-24, source of truth = code):**
> - MOB-21-01 reports toolbar — แก้ใน code ✅
> - MOB-21-02 touch 44px — มี `@media (pointer: coarse)` ใน code; ยังไม่ยืนยันบนจอสัมผัสจริง
> - MOB-21-03 input 16px — มี rule ใน `app/globals.css`; ยังไม่ยืนยัน iOS จริง
> - MOB-21-04 table scroll semantics — แก้ใน code (`role/aria-label/tabIndex`) ✅
> - MOB-21-05 drawer a11y — แก้ใน code (Escape/aria-expanded-controls/inert/focus return) ✅
> - MOB-21-06 dvh/safe-area — แก้ใน code (`100dvh` + safe-area insets) ✅ (ยังไม่ยืนยัน iPhone notch จริง)
> - MOB-21-07 checkbox register — ยังไม่ยืนยันซ้ำ
> - MOB-21-08 contrast — ส่วนใหญ่แก้ใน code (`text-neutral-600`) ✅; ยังต้องวัดจุดที่เหลือบนจอจริง

## คำตอบสั้น

**ทุกหน้าเป็น "mobile app" ได้จริงหรือไม่?** → **ใช่ในเชิง responsive** ทั้ง 19 หน้า (viewport meta, drawer breakpoint `lg`, ไม่พบ horizontal overflow หน้า 375px จากรอบตรวจ). Findings S2/Blocker รอบ 2026-12-21 ถูกแก้ใน code แล้ว; คงเหลือเป็นการยืนยันบนอุปกรณ์จริง/ deployed หลัง deploy.

## Findings (สถานะปัจจุบันเทียบ code)

| ID | หน้า | สถานะ (code truth) | หลักฐานเดิม |
|---|---|---|---|
| MOB-21-01 | `/staff/reports` | ✅ แก้ใน code (toolbar wrap) | [staff__reports.png](screenshots-mobile/staff__reports.png) |
| MOB-21-02 | workspace + owner | ⚠️ มี CSS pointer:coarse แต่ยังไม่ยืนยันจอสัมผัสจริง | [staff__settings.png](screenshots-mobile/staff__settings.png) |
| MOB-21-03 | form inputs | ⚠️ มี rule 16px แต่ยังไม่ยืนยัน iOS จริง | [register.png](screenshots-mobile/register.png) |
| MOB-21-04 | `/staff/dashboard` | ✅ แก้ใน code (scroll region semantics) | [staff__dashboard.png](screenshots-mobile/staff__dashboard.png) |
| MOB-21-05 | Drawer | ✅ แก้ใน code (a11y/focus/Escape/inert) | [staff__dashboard.png](screenshots-mobile/staff__dashboard.png) |
| MOB-21-06 | ทุกหน้า | ⚠️ แก้ใน code (dvh/safe-area) แต่ยังไม่ยืนยัน iPhone จริง | ทุกภาพ |
| MOB-21-07 | `/register` | ยังไม่ยืนยันซ้ำ | [register.png](screenshots-mobile/register.png) |
| MOB-21-08 | หลายหน้า | ✅ ส่วนใหญ่แก้ใน code; เหลือยืนยันจุดตก AA ที่เหลือ | [owner__dashboard.png](screenshots-mobile/owner__dashboard.png) |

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
