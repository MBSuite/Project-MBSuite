---
name: mbsuite-ux-skill
description: มาตรฐาน UX/UI ของทุกเว็บใน MBSuite (Core + 6 modules + Admin + MBSuite.Dev) — ต้องโหลดก่อนทำงาน UI ใด ๆ หรือก่อนตรวจรับงานหน้าจอ กำหนดขนาดฟอนต์, ความกว้าง sidebar/rail, breakpoints แบบ mobile-first, touch target และขั้นตอนตรวจ UX จริง ใช้เมื่อแก้ component, CSS, layout, เมนู, sidebar, ฟอนต์ หรือรายงานผลตรวจ UX
---

# MBSuite UX/UI Standard

> เจ้าของกำหนด: พี่ฆัง, 2026-12-16
> ใช้กับทุกแอปใต้ `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS`
> หลักการ: **mobile-first**, **มาตรฐานเดียวทั้งระบบ**, **ตรวจ UX จริงก่อนส่งงานเสมอ**

## 0. กฎบังคับก่อนลงมือ

1. อ่าน `AGENTS.md` ของโปรเจกต์นั้น (และ MBSuite root) ก่อน
2. ถ้าจะเขียน/แก้ UI ให้ค้น Modern Web Guidance ก่อน (`modern-web-guidance` skill)
3. แก้ code แล้ว **ต้องเปิดเว็บคลิกจริง** ที่ 320 / 390 / 768 / 1280 px และเก็บหลักฐาน
4. อัปเดตเอกสาร + commit ก่อนรายงาน
5. ข้อมูลทั้งหมดในระบบเป็นข้อมูลทดสอบ ลบ/แก้ได้ (ดู `AGENTS.md`)

## 1. ฟอนต์ (Font scale) — มาตรฐานเดียว

ใช้สเกลนี้เท่านั้น (design tokens):

| Token | ขนาด | ใช้กับ |
|---|---|---|
| `--fs-caption` | 12px | badge, caption, helper text (ขั้นต่ำสุดที่อนุญาต) |
| `--fs-label` | 14px | label, secondary, metadata |
| `--fs-body` | 16px | เนื้อหา, **รายการเมนู/sidebar ทุกตัว** |
| `--fs-h3` | 20px | หัวข้อการ์ด |
| `--fs-h2` | 24px | หัวข้อ section |
| `--fs-h1` | 32px | หัวหน้าเพจ (ใช้ `clamp()` ได้ เช่น `clamp(24px, 2vw + 16px, 32px)`) |

**Font family (มาตรฐานเดียว):** `Geist, "Geist Fallback", Arial, Helvetica, sans-serif`
- ใช้กับ sidebar ทุกแอป (6 โมดูล + Core + MBA) และเป็นฟอนต์หลักของหน้า
- ห้ามเปลี่ยนเป็นฟอนต์อื่นใน sidebar (เจ้าของกำหนด 2026-12-18)

ข้อห้าม:
- **ห้ามใช้ฟอนต์ต่ำกว่า 12px** ในเนื้อหาหรือเมนู (ปัจจุบันพบ 10px ใน Retail/Service/Rental — ต้องแก้)
- ห้ามกำหนด `font-size` ด้วย `vw` เดี่ยว ๆ ให้ใช้ `clamp()` (ตาม Modern Web Guidance)
- เมนู/sidebar ต้องเป็น 16px เท่ากันทุกแอป

## 2. Sidebar / Navigation — มาตรฐานเดียว

| สถานะ | ความกว้าง | เงื่อนไข |
|---|---|---|
| Expanded | **270px** | viewport ≥ 1024px |
| Collapsed rail | **72px** | viewport < 1024px (tablet/mobile) |
| Mobile drawer (ถ้าเปิด) | `min(280px, 86vw)` | ต้องมีปุ่มเปิดที่มี `aria-label` |

- Core ต้องลดจาก 320px → **270px** ให้เท่าโมดูลอื่น
- **Header ภายใน sidebar สูง 96px (`h-24`) เท่ากันทุกแอป** (6 โมดูล + Core + MBA; เจ้าของกำหนด 2026-12-18)
- Pharmacy owner ต้องมี sidebar ตามมาตรฐานเดียว (ปัจจุบันตรวจไม่พบ selector sidebar)
- รายการเมนู: สูงอย่างน้อย **44px** ต่อรายการ (touch target)
- Icon ใน rail: 20–24px, ระยะ padding 12–16px
- สถานะ active ใช้สี/แถบเดียวกันทุกแอป
- ปุ่มเปิด/ปิด sidebar บน mobile ต้องมี `aria-label` เสมอ (Core ปัจจุบันเป็นไอคอนล้วน)

## 3. Breakpoints (mobile-first)

เขียนจากเล็กไปใหญ่ (min-width) ตามลำดับ:

```
480px  — มือถือใหญ่
768px  — แท็บเล็ต
1024px — desktop (sidebar ขยายเป็น 270px)
1280px — desktop ใหญ่
```

- ใช้ `dvh`/`svh` แทน `vh` เมื่อเกี่ยวกับความสูงเต็มจอ
- ห้ามใช้ `100vw` ให้ใช้ `100%` หรือ `100dvw` (กัน horizontal scroll)
- Card grid ใช้ `repeat(auto-fit, minmax(min(300px, 100%), 1fr))`

## 4. Spacing / Touch target

- ระยะห่าง: 4 / 8 / 12 / 16 / 24 / 32 / 48 px
- ปุ่มและรายการที่แตะได้: ขั้นต่ำ **44×44px**
- ระยะห่างระหว่างปุ่มขั้นต่ำ 8px

## 5. Checklist ก่อนส่งงาน UI

- [ ] ฟอนต์อยู่ในสเกล (ไม่มี < 12px)
- [ ] Sidebar 270px expanded / 72px rail / drawer บน mobile
- [ ] ปุ่มเปิด sidebar มี aria-label
- [ ] ไม่มี horizontal overflow ที่ 320/390/768/1280
- [ ] คลิกจริงทุกปุ่ม/ฟอร์มในหน้าที่แก้
- [ ] `build` + `lint` ผ่าน
- [ ] เก็บหลักฐานใน `Developer-Team/dev-queue/qa-<วันที่>/evidence/`
- [ ] อัปเดตเอกสาร + commit

## 6. อ้างอิง

- **zod v4 + CSP:** ถ้า CSP ไม่มี `'unsafe-eval'` (ค่าที่ถูกต้องสำหรับ production) ต้องตั้ง `z.config({ jitless: true })` ใน `instrumentation-client.ts` เพื่อไม่ให้ zod พยายาม JIT (`new Function`) — ห้ามแก้ด้วยการเปิด `unsafe-eval`
- **Reference implementation:** `Micro-Business-Admin/components/admin/Sidebar.tsx` (270px / 72px rail, เมนู 16px, ขั้นต่ำ 12px, touch ≥44px) — ใช้เป็นแพทเทิร์นตั้งต้น
- Findings: F-10, F-11, F-12 ใน `Developer-Team/dev-queue/qa-2026-12-16/REPORT-2026-12-16.md`
- กฎโครงการ: `/home/neon13/workspaces/employee1/MBSuite/AGENTS.md`
- Modern Web Guidance: skill `modern-web-guidance`
