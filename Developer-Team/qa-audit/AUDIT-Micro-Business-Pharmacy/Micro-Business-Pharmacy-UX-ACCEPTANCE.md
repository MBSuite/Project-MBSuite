# UX/UI Acceptance Report — Micro-Business-Pharmacy

> ตรวจรับ 2026-12-21 · Webapp UX/UI Acceptance (WCAG 2.2 AA · Nielsen heuristics · Core Web Vitals · คุณภาพงานออกแบบ)
> URL: https://micro-business-pharmacy.vercel.app · บัญชีทดสอบสดรีวิวรอบใหม่ 2026-12-23: `qa.pharm.audit.1798009005084@example.com` ร้าน `RY6YD33` (สมัครใหม่/ข้อมูลทดสอบ) + คลิก/กรอกจริงทุกหน้าหลัก
> Viewport: 375×812 และ 320×740 (Playwright/Chromium) · ภาพ: `screenshots/` + `screenshots-mobile/` · แผนที่หน้า: `Micro-Business-Pharmacy-SITEMAP.md`
> รีเฟรชหลักฐานภาพ 2026-12-23 (ภาพเก่า 2026-12-21 ลบแล้ว) — code ไม่เปลี่ยนในรอบรีเฟรชนี้; ผล finding ด้านล่างยังอ้างอิงรอบ 2026-12-21 + สถานะเทียบ HEAD ตามหมายเหตุ.

> **สถานะเทียบกับ CODE ที่ HEAD `c8f1c82` (เพิ่ม 2026-12-23):** ผลด้านล่างเป็นของ 2026-12-21 หลายข้อถูกแก้ในโค้ดแล้วภายหลัง:
> - UX-21-01 (reports toolbar) — แก้แล้ว `app/staff/(workspace)/reports/page.tsx` (flex-wrap)
> - UX-21-04 (drawer) — แก้แล้ว `components/staff/shell.tsx` (focus trap, Escape, aria-expanded, inert)
> - UX-21-06 (input 16px) — แก้แล้ว `app/globals.css` (`@media max-width:640px`)
> - UX-21-08 (dvh/safe-area) — แก้บางส่วน: `100dvh` + safe-area left/right (ยังไม่มี top/bottom; ไม่มี `viewport-fit=cover`)
> - UX-21-02 (contrast) — `#6d8270` ถูกแทนหมด (0 จุด); แต่ปุ่ม "เพิ่ม" `/staff/settings` ยังตก AA จริง (3.65)
> - UX-21-05 (touch 44px) — มี CSS `@media (pointer: coarse)` ในโค้ด แต่ยืนยันบนจอสัมผัสจริงไม่ได้
> - UX-21-03 (table scroll semantics) — **ยังไม่แก้ในโค้ด**
> - UX-21-07 (latency) — วัดจริง 2026-12-23: prescriptions ≈ 3.1s · reports ≈ 4.1s

## 1) ผลตัดสิน

**ไม่ผ่านตามเกณฑ์เข้มของ checklist (พบ S2 4 ข้อ)** แต่ระบบใช้งานหลักได้จริงทุกหน้า ไม่มี S1: ไม่มีหน้าพัง ไม่มีข้อมูลหาย และไม่มี horizontal overflow ของหน้า (375px = 0 ทุกหน้า, 320px เกิน 1px เฉพาะ `/login`). ปัญหาทั้งหมดเป็นเรื่อง layout/accessibility ที่แก้ได้ในโค้ดชุดเดียว.

## 2) ขอบเขตที่ตรวจ

- ครบ 19 route: `/` · `/login` · `/owner/login` · `/staff/login` · `/register` · `/terms` · `/privacy` · `/help` · `/legal` · `/owner/dashboard` · `/staff/dashboard` · `/staff/pos` · `/staff/prescriptions` · `/staff/stock-batches` · `/staff/products` · `/staff/users` · `/staff/settings` · `/staff/reports` · `/receipt/[id]`
- วัดจริง: horizontal overflow ที่ 375/320, ตำแหน่ง/ขนาด element ที่ล้นจอ, touch target, font-size ของ input, contrast จาก computed style, Tab order, ความสูงของหน้า, table scroll container
- **ยังไม่ได้ตรวจ:** screen reader (NVDA/VoiceOver), hover/active/disabled/error states ทั้งหมด, form validation ครบทุกฟอร์ม, LCP/INP จากผู้ใช้จริง (field data), Safari/iOS บนเครื่องจริง, dark mode, การลาก/แตะ gesture, หน้ากดซ้ำ/refresh/back
- ภาพ Terms/Privacy เป็น viewport แรก (การจับภาพเต็มหน้าของหน้าที่ยาวกว่าจอซ้ำภาพจากตัวจับภาพเอง ไม่ใช่เนื้อหาซ้ำในหน้า)

## 3) ตารางข้อบกพร่อง (S2 → S4)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| UX-21-01 | **S2 Major** | `/staff/reports` | แถบวันที่ + ปุ่ม "ดาวน์โหลด CSV" ไม่ wrap: 375px ปุ่ม CSV อยู่ x=351–442 (จอ 375) ถูกตัดครึ่ง; 320px ช่องวันที่สิ้นสุด right=343 ก็ถูกตัด และหน้าไม่มี scroll ไปถึง | WCAG 1.4.10 Reflow · MWG form-factor-adaptation | ให้แถบเป็น `flex flex-wrap`, date input `min-w-0 flex-1`, ปุ่ม CSV ขึ้นบรรทัดใหม่ | เปิดที่ 375/320 แล้วต้องเห็นปุ่ม CSV ทั้งปุ่ม กดได้ |
| UX-21-02 | **S2 Major** | หลายหน้า | ข้อความรอง Contrast ต่ำกว่า AA: `/owner/dashboard` 3.77–4.14 (14px), `/staff/dashboard` หัวตาราง 3.85 (12px), `/help` 4.14 (14px), ปุ่ม "เพิ่ม" ใน `/staff/settings` ขาวบนพื้นเขียวอ่อน | WCAG 1.4.3 (≥4.5:1 ข้อความปกติ) | เปลี่ยนสีข้อความรองเป็นโทนเข้มขึ้น เช่น `#5b6b60` → `#41574c`; ปุ่ม "เพิ่ม" ใช้พื้นเข้มหรือตัวอักษรเข้ม | วัด contrast ใหม่ทุกคู่ที่ระบุ (DevTools/axe) |
| UX-21-03 | **S2 Major** | `/staff/dashboard` | ตารางล็อตกว้าง 560px ในกล่อง 326px (`overflow-x:auto`) แต่กล่องไม่มี `tabindex`, `role`, accessible name → คีย์บอร์ดเลื่อนตารางไม่ได้ และไม่มีสัญญาณว่ามีคอลัมน์ซ่อน | WCAG 2.1.1 · MWG responsive-table | ใส่ `tabindex="0" role="region" aria-label="ตารางล็อตยา"` หรือทำ stacked layout บนจอแคบ | กด Tab ไปที่กล่องแล้วเลื่อนด้วยลูกศรได้ |
| UX-21-04 | **S2 Major** | Drawer เมนูมือถือ (`components/staff/shell.tsx`) | Tab 8 ครั้งแรกเข้าไปที่ลิงก์ใน sidebar ที่ปิดอยู่ (x=8, ไม่มี `aria-expanded/aria-controls`, ไม่มี Escape, ไม่มี focus trap, ไม่ล็อก scroll) แทนที่จะเข้า "เปิดเมนู" | WCAG 2.4.3 · MWG navbar | ใช้ `<dialog>`/popover, `aria-expanded`, ปิดด้วย Escape, trap focus, `inert`/`hidden` เมื่อปิด | กด Tab จากต้นหน้า: focus ต้องไม่เข้าเมนูที่ปิด; เปิดเมนูแล้ว Escape ปิดได้ |
| UX-21-05 | S3 Minor | ทุกหน้าใน workspace | Touch target < 44×44: เปิดเมนู 40×40, ปิดเมนู 36×36, ออกจากระบบสูง 38, select 41, input 38–42, ปุ่มแก้ไข/ลบสูง 28 (ผ่านขั้นต่ำ WCAG 2.5.8 ที่ 24×24) | WCAG 2.5.5 / MWG แนะนำ 44 บน touch | `min-h-11 min-w-11` และ input/select ≥44px เมื่อ `pointer: coarse` | วัด bounding box ทุก control |
| UX-21-06 | S3 Minor | `/register`, `/staff/settings`, `/staff/reports` | input/select/date font-size 14px (<16px) → iOS Safari auto-zoom เมื่อโฟกัส | MWG forms / มาตรฐานฟอร์มมือถือ | `text-base` (16px) บนมือถือ | เปิดบน iPhone/emulator แล้วโฟกัสช่องกรอก ต้องไม่ซูม |
| UX-21-07 | S3 Minor | `/staff/prescriptions`, `/staff/reports` | หน้าแรกขึ้น "กำลังโหลด..." นาน 4–5 วินาทีก่อนแสดงข้อมูล/empty state | Nielsen B1 (สถานะระบบ) | skeleton/spinner ชัดเจน + ลดเวลาโหลด | จับเวลาโหลดซ้ำ |
| UX-21-08 | S3 Minor | ทุกหน้า | `min-h-screen` (100vh) ไม่ใช่ `dvh`, viewport ไม่มี `viewport-fit=cover` และไม่มี safe-area สำหรับ fixed header | MWG responsive-design / form-factor-adaptation | `min-h-dvh` + `env(safe-area-inset-*)` | ทดสอบบน iPhone ที่มี notch |
| UX-21-09 | S3 Minor | `/register` | checkbox ยอมรับข้อกำหนด 13×16px เล็กกว่ามาตรฐาน touch | MWG form-factor-adaptation | ขยาย label/เป้ากด ≥44px | วัด label bounding box |
| UX-21-10 | S4 Polish | `/staff/reports` | label "ถึง" อยู่ชิดช่องวันที่จนอ่านยากเมื่อแถบแคบ | ความประณีตของ layout | จัดกลุ่ม label + input เป็นก้อนเดียว | ดูภาพ 375px |

## 4) คะแนนความสวยงาม E1–E8

| ข้อ | คะแนน | เหตุผล (ชี้จุดได้) |
|---|---|---|
| E1 ลำดับสายตา | 4 | ทุกหน้ามี h1 ชัด + hero การ์ดสีเขียวเข้ม ทำให้รู้ว่าหน้านี้คืออะไรภายใน 5 วินาที (ยกเว้น reports ที่แถบเครื่องมือเบียด) |
| E2 layout/grid | 4 | การ์ดและฟอร์มจัดกลุ่มตรงแนว สม่ำเสมอทั้ง owner/staff |
| E3 spacing | 4 | ระยะห่างใช้สเกลเดียวกัน (p-4/p-6, gap-3/4) ไม่มีจุดชนกัน |
| E4 typography | 3 | เนื้อความ/ป้ายรองหลายจุด 12–14px และ input 14px เล็กกว่าที่ควรบนมือถือ |
| E5 สี | 4 | บทบาทสีชัด (เขียวแบรนด์, แดงลบ, เทารอง) แต่ข้อความรองจางเกิน |
| E6 component consistency | 4 | การ์ด/ปุ่ม/มุมโค้ง/ไอคอนชุดเดียวกันทั้งระบบ |
| E7 ความประณีต | 3 | ปุ่ม CSV ถูกตัด, "กำลังโหลด..." ค้างนาน, ตารางถูกตัดโดยไม่มีร่องรอยให้เลื่อน |
| E8 เอกลักษณ์ | 4 | แบรนด์ Pharma Suite ชัดและเหมาะกับร้านยา |
| **เฉลี่ย** | **3.75** | ผ่านเกณฑ์ E ≥ 3.5 แต่ถูกตัดสินด้วย S2 ด้านบน |

## 5) สิ่งที่ทำได้ดี

- Responsive จริงทุกหน้า: drawer + overlay ที่ breakpoint `lg`, ไม่มี horizontal overflow ของหน้า, ภาษาไทยตัดบรรทัดสวย
- Empty state ครบ (เช่น "ยังไม่มีใบสั่งยา", "ไม่มีล็อตที่เข้าเงื่อนไข")
- หน้า `/terms`, `/privacy` มีเนื้อหา PDPA ครบโครง และ contrast ผ่านทั้งหน้า
- ใบเสร็จ `/receipt/[id]` พอดีจอทุกความกว้าง
- ปุ่มไอคอนมี `aria-label` และ nav ใช้ `aria-current="page"`
- ตารางใช้ `<table>/<thead>/<th>` ถูกต้องตาม semantic

## 6) รายการที่ต้องแก้ก่อนรับงาน

1. UX-21-01 reports toolbar (สำคัญสุด)
2. UX-21-04 drawer focus/Escape/aria
3. UX-21-03 table scroll region
4. UX-21-02 contrast ข้อความรอง
5. UX-21-05/06 touch target + input 16px

> หมายเหตุ: S3/S4 และข้อ "ยังไม่ได้ตรวจ" ต้องเก็บเพิ่มก่อนปิดงานรับมอบ
