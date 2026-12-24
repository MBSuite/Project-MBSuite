# Mobile / Modern Web Guidance Audit — Micro-Business-Service

> อัปเดตล่าสุด 2026-12-25 · URL: https://micro-business-service.vercel.app
> เกณฑ์: Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`) + skill `webapp-ux-ui-acceptance` + `ui-ux-responsive-audit`
> หลักฐานภาพ: `screenshots/mobile-*.png` (390×844)

## ผลตัดสิน (สถานะล่าสุด)

- ✅ ยืนยัน deployed แล้ว: SVC-M-01 (ลิงก์ dashboard 44px), SVC-M-03, SVC-M-04 (theme-color/viewport-fit), SVC-M-06, SVC-M-07, SVC-M-10
- ✅ แก้ในโค้ด local (รอ deploy/retest): SVC-M-02 (ตาราง a11y wrapper), SVC-M-05 (safe-area top header/bottom), SVC-M-08 (text-wrap), SVC-M-09 (`text-xs` ยังเห็นบน deployed ใน shell → commit `e0022aa` ยังไม่สะท้อน)
- ⚠️ ค้างจริง: ไม่มีบั๊กโค้ดใหม่; ที่เหลือคือ deploy ให้ครบ commit ล่าสุด + รีเทสบน deployed
- หมายเหตุ: รายการที่ระบุ "แก้ในโค้ด local รอ deploy/retest" = โค้ดแก้แล้ว (commit local) แต่ยังต้องรีเทสบน deployed จริงหลัง deploy

## ขอบเขตที่ตรวจ

- 14 หน้า ที่ 3 ความกว้าง: **320px, 390px, 1440px** (Chrome mobile emulation, touch)
- เมนู drawer ที่ 390px: เปิด/ปิด, คลิก backdrop, ESC
- ยังไม่ได้ตรวจ: contrast จริง, keyboard tab order ทั้งหน้า, screen reader, zoom 200%, Safari/iOS จริง, INP ผู้ใช้จริง

## ผลวัดจริง 3 ความกว้าง

| ความกว้าง | หน้าทั้งหมด | horizontal overflow | หมายเหตุ |
|---|---|---|---|
| 320px | 13 | ไม่พบ (0 หน้า) | WCAG 1.4.10 |
| 390px | 13 + login | ไม่พบ (0 หน้า) | ภาพ `screenshots/mobile-*.png` |
| 1440px | 13 | ไม่พบ (0 หน้า) | desktop ไม่กระทบ |

## Checklist ตาม Modern Web Guidance (สถานะล่าสุด)

| ข้อ (MWG) | สถานะล่าสุด | หมายเหตุ |
|---|---|---|
| viewport meta | ✅ ผ่าน | `width=device-width, initial-scale=1, viewport-fit=cover` (แก้ local) |
| ไม่มี horizontal overflow | ✅ ผ่าน | ทุกหน้า 320/390/1440 ไม่ล้น |
| mobile-first navigation (hamburger + drawer) | ✅ ผ่าน | drawer ใช้งานได้ |
| drawer เปิด/ปิด + backdrop | ✅ ผ่าน | ใช้งานได้ |
| ESC ปิด drawer | ✅ แก้แล้ว | ยืนยัน deployed 2026-12-23 |
| เป้ากด ≥ 44×44 บนจอ touch | ✅ แก้แล้ว (local, รอ deploy/retest) | มี min-h 44px rule + ปรับลิงก์ dashboard เป็น min-h-11 |
| เป้ากด ≥ 24×24 (WCAG 2.5.8) | ✅ แก้แล้ว (local, รอ deploy/retest) | ปรับลิงก์ dashboard |
| ตาราง scroll container โฟกัสได้ + มีชื่อ | ✅ แก้แล้ว (local, รอ deploy/retest) | bookings/contracts มี `tabIndex/role/aria-label` |
| กันรอยบาก/system bar (safe-area) | ✅ แก้บางส่วน (local, รอ deploy/retest) | `viewport-fit=cover` + safe-area bottom/left/right; top bar ยังไม่ใส่ safe-area top แยก |
| ใช้ `dvh` แทน `vh` | ✅ แก้แล้ว | `min-h-screen` map เป็น `100dvh` |
| เคารพ `prefers-reduced-motion` | ✅ แก้แล้ว | มี media query reduce motion |
| `text-wrap: balance` / `pretty` | ✅ แก้แล้ว (local, รอ deploy/retest) | เพิ่มใน globals.css |
| container queries สำหรับ component | ℹ️ ข้อเสนอแนะ (ไม่ใช่บั๊ก) | ยังใช้ viewport breakpoint `lg:` |
| ปุ่มไอคอนมีชื่อ | ✅ ผ่าน | มี aria-label |
| ติดตั้งเป็น mobile app (PWA) / theme-color | ✅ แก้แล้ว (local, รอ deploy/retest) | manifest/icons มีอยู่แล้ว; เพิ่ม meta theme-color |

## ตารางข้อบกพร่อง (สถานะล่าสุด)

| ID | ระดับ | สถานะล่าสุด | หมายเหตุ |
|---|---|---|---|
| SVC-M-01 | S2 Major | ✅ ยืนยัน deployed | dashboard links วัด 44px สูงบน deployed (390px) |
| SVC-M-02 | S2 Major | ✅ แก้ในโค้ด (รอ deploy+ยืนยัน) | โค้ดใส่ `tabIndex/role/aria-label` แล้ว; บน deployed 2026-12-25 ไม่พบ `overflow-x-auto`/ตารางใน bookings/contracts (หน้าว่าง/markup เปลี่ยน) — ต้องยืนยันอีกครั้งหลัง deploy ล่าสุดบนหน้าที่มีข้อมูล |
| SVC-M-03 | S3 Minor | ✅ แก้แล้ว | ESC ปิด drawer (ยืนยัน deployed 2026-12-23) |
| SVC-M-04 | S3 Minor | ✅ ยืนยัน deployed | `meta theme-color=#171717`, `viewport-fit=cover` เห็นบน deployed |
| SVC-M-05 | S3 Minor | ⚠️ บางส่วน (รอ deploy เต็ม) | viewport-fit=cover deployed แล้ว; safe-area top header อยู่ใน commit `e0022aa` (ยังไม่สะท้อนบน deployed) |
| SVC-M-06 | S4 Polish | ✅ แก้แล้ว | `100dvh` |
| SVC-M-07 | S4 Polish | ✅ แก้แล้ว | prefers-reduced-motion |
| SVC-M-08 | S4 Polish | ✅ แก้ในโค้ด (รอ deploy/retest) | อยู่ใน commit local; ต้องยืนยันหลัง deploy |
| SVC-M-09 | S3 Minor | ⚠️ แก้ในโค้ดแต่ยังไม่ขึ้น deployed | `e0022aa` แก้แล้ว แต่ deployed ยังเห็น `text-xs` ใน shell (Suite/role/avatar) |
| SVC-M-10 | S2 Major | ✅ แก้แล้ว | Terms/Privacy/Legal/Help ใน sidebar (ยืนยัน deployed 2026-12-23) |

## งานค้างจริง

- Deploy ให้ครบ commit ล่าสุด (`e0022aa` ยังไม่สะท้อนบน deployed จากการตรวจจริง) แล้วรีเทส SVC-M-05 (safe-area top) / SVC-M-09 (`text-xs` shell)
- รีเทส SVC-M-02 บนหน้าที่มีข้อมูลตาราง/overflow จริง (deployed ตอนตรวจไม่พบตารางใน bookings/contracts)
