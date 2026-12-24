# UX/UI Acceptance Report — Micro-Business-Pharmacy

> ตรวจรับ 2026-12-21 · Webapp UX/UI Acceptance (WCAG 2.2 AA · Nielsen heuristics · Core Web Vitals · คุณภาพงานออกแบบ)
> URL: https://micro-business-pharmacy.vercel.app · บัญชีทดสอบสดรีวิวรอบใหม่ 2026-12-23: `qa.pharm.audit.1798009005084@example.com` ร้าน `RY6YD33` (สมัครใหม่/ข้อมูลทดสอบ) + คลิก/กรอกจริงทุกหน้าหลัก
> Viewport: 375×812 และ 320×740 (Playwright/Chromium) · ภาพ: `screenshots/` + `screenshots-mobile/` · แผนที่หน้า: `Micro-Business-Pharmacy-SITEMAP.md`
> รีเฟรชหลักฐานภาพ 2026-12-23 (ภาพเก่า 2026-12-21 ลบแล้ว) — code ไม่เปลี่ยนในรอบรีเฟรชนี้; ผล finding ด้านล่างยังอ้างอิงรอบ 2026-12-21 + สถานะเทียบ HEAD ตามหมายเหตุ.

> **สถานะเทียบกับ CODE (อัปเดต 2026-12-24, source of truth = code):**
> - UX-21-01 (reports toolbar) — แก้ใน code (`flex-wrap`/responsive) ✅
> - UX-21-02 (contrast) — ข้อความรองหลักเปลี่ยนเป็น `text-neutral-600` แล้วในหน้าหลัก ✅ (ยังควรตรวจจุดตก AA ที่เหลือบนจอจริง)
> - UX-21-03 (table scroll semantics) — แก้ใน code แล้ว (`role="region" aria-label tabIndex=0` บน dashboard table) ✅
> - UX-21-04 (drawer) — แก้ใน code แล้ว (Escape, aria-expanded/controls, inert, focus return) ✅
> - UX-21-05 (touch 44px) — มี CSS `@media (pointer: coarse)` ใน code; ยังไม่ยืนยันบนจอสัมผัสจริง
> - UX-21-06 (input 16px) — มี rule ใน `app/globals.css` (`@media max-width:640px`) ✅ (ยังไม่ทดสอบ iOS จริง)
> - UX-21-07 (latency) — prescriptions/reports ยังขึ้นกับ cold start; products ลด round-trip แล้ว (`98da67d`, local) แต่ต้อง deploy เพื่อวัดบน deployed
> - UX-21-08 (dvh/safe-area) — มี `100dvh` + safe-area insets ใน `app/globals.css` ✅ (ยังไม่ทดสอบ iPhone notch จริง)

## 1) ผลตัดสิน

**รอบ 2026-12-21 พบ S2 4 ข้อ** (toolbar overflow, contrast, table semantics, drawer a11y) — ข้อ S2 เหล่านี้ถูกแก้ใน code แล้ว (ดู §3). ระบบใช้งานหลักได้จริงทุกหน้า ไม่มี S1 (ไม่พัง/ไม่ข้อมูลหาย/ไม่ overflow หน้า 375px). คงเหลือหลักคือการยืนยันบนอุปกรณ์จริง/ deployed หลัง deploy และงาน accessibility เชิงลึก (screen reader).

## 2) ขอบเขตที่ตรวจ

- ครบ 19 route: `/` · `/login` · `/owner/login` · `/staff/login` · `/register` · `/terms` · `/privacy` · `/help` · `/legal` · `/owner/dashboard` · `/staff/dashboard` · `/staff/pos` · `/staff/prescriptions` · `/staff/stock-batches` · `/staff/products` · `/staff/users` · `/staff/settings` · `/staff/reports` · `/receipt/[id]`
- วัดจริง: horizontal overflow ที่ 375/320, ตำแหน่ง/ขนาด element ที่ล้นจอ, touch target, font-size ของ input, contrast จาก computed style, Tab order, ความสูงของหน้า, table scroll container
- **ยังไม่ได้ตรวจ:** screen reader (NVDA/VoiceOver), hover/active/disabled/error states ทั้งหมด, form validation ครบทุกฟอร์ม, LCP/INP จากผู้ใช้จริง (field data), Safari/iOS บนเครื่องจริง, dark mode, การลาก/แตะ gesture, หน้ากดซ้ำ/refresh/back
- ภาพ Terms/Privacy เป็น viewport แรก (การจับภาพเต็มหน้าของหน้าที่ยาวกว่าจอซ้ำภาพจากตัวจับภาพเอง ไม่ใช่เนื้อหาซ้ำในหน้า)

## 3) สถานะข้อบกพร่อง (เทียบ code ปัจจุบัน)

| ID | ระดับเดิม | หน้า/จุด | สถานะ (code truth) |
|---|---|---|---|
| UX-21-01 | S2 Major | `/staff/reports` toolbar overflow มือถือ | ✅ แก้ใน code (`flex-wrap`, responsive width) |
| UX-21-02 | S2 Major | contrast ข้อความรอง/ปุ่ม | ✅ ส่วนใหญ่แก้ใน code (`text-neutral-600`); ยังต้องวัด contrast จุดที่เหลือบนหน้าจอจริง |
| UX-21-03 | S2 Major | ตาราง dashboard scroll semantics | ✅ แก้ใน code (`role="region" aria-label tabIndex=0`) |
| UX-21-04 | S2 Major | Drawer focus/Escape/aria | ✅ แก้ใน code (Escape, aria-expanded/controls, inert, focus return) |
| UX-21-05 | S3 Minor | Touch target < 44px | ⚠️ มี `@media (pointer: coarse)` ใน code แต่ยังไม่ยืนยันบนอุปกรณ์สัมผัสจริง |
| UX-21-06 | S3 Minor | input font-size 14px | ⚠️ มี rule 16px ใน code แต่ยังไม่ยืนยันบน iOS จริง |
| UX-21-07 | S3 Minor | latency prescriptions/reports/products | ⚠️ products ลด round-trip ใน code (`98da67d`) แล้ว; prescriptions/reports ยังขึ้นกับ cold start — วัด deployed หลัง deploy |
| UX-21-08 | S3 Minor | `dvh`/safe-area | ⚠️ มีใน code (`100dvh` + safe-area insets) แต่ยังไม่ยืนยันบน iPhone notch จริง |
| UX-21-09 | S3 Minor | checkbox ยอมรับข้อกำหนดเล็ก | ยังไม่ยืนยันซ้ำหลังแก้รอบล่าสุด |
| UX-21-10 | S4 Polish | label "ถึง" ชิดช่องวันที่ | ยังไม่ยืนยันซ้ำหลังแก้รอบล่าสุด |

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

## 6) คงเหลือที่ต้องยืนยัน/เก็บเพิ่ม

1. ยืนยันบนอุปกรณ์สัมผัสจริง: touch target / input zoom (UX-21-05/06)
2. วัด latency บน deployed หลัง deploy (`98da67d`) โดยเฉพาะ products/prescriptions/reports
3. ยืนยัน contrast จุดตก AA ที่เหลือบนจอจริง (ถ้ามี)
4. ยืนยัน `dvh`/safe-area บน iPhone notch จริง (UX-21-08)
5. เก็บ screen-reader pass (NVDA/VoiceOver) และ full form/error/hover/disabled states

> SITEMAP ห้ามลบ (เป็นจุดอ้างอิงจำนวนหน้า) — ดู `Micro-Business-Pharmacy-SITEMAP.md`
