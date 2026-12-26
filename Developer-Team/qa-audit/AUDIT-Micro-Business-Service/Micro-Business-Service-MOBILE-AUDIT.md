# Mobile / Modern Web Guidance Audit — Micro-Business-Service

> อัปเดตล่าสุด 2026-12-26 (อัปเดตเอกสารให้ตรงโค้ดจริง + git log; ไม่ได้รีเทส deployed รอบนี้) · URL: https://micro-business-service.vercel.app
> เกณฑ์: Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`) + skill `webapp-ux-ui-acceptance` + `ui-ux-responsive-audit`
> หลักฐานภาพเดิม: `screenshots/mobile-*.png` (390×844) — ภาพชุด 2026-12-23/25 ตามที่บันทึกไว้

## ผลตัดสิน (สถานะล่าสุด — code truth 2026-12-26)

- ✅ ยืนยันจากโค้ด local (service HEAD `ea93d42`): SVC-M-02 (bookings/contracts มี `tabIndex/0 role="region" aria-label`), SVC-M-04 (viewport มี `viewportFit: "cover"` + `themeColor: "#171717"` และมี `manifest.ts`/icons), SVC-M-05 (header มี `pt-[env(safe-area-inset-top)]` + body มี safe-area left/right/bottom ใน `globals.css`), SVC-M-06 (`100dvh`), SVC-M-07 (`prefers-reduced-motion`), SVC-M-08 (`text-wrap: balance/pretty`)
- ✅ ยืนยัน deployed จากรอบก่อน (ยังไม่รีเทสรอบนี้): SVC-M-03 (ESC ปิด drawer), SVC-M-10 (sidebar มี Terms/Legal/Privacy/Help)
- ⚠️ Drift/ยังไม่ตรงโค้ด: SVC-M-09 — commit `e0022aa` ระบุแก้ text-xs แต่ **โค้ดจริง `components/staff/shell.tsx` ยังมี `text-xs` 3 จุด** (บรรทัด ~80/95/97: "Suite", avatar initial, role label) → ถือว่ายังไม่แก้ในโค้ด
- ⚠️ SVC-M-01: โค้ดมี touch-target rule (`min-height:44px` สำหรับ button/nav a) และ dashboard มีปรับ `min-h-11` ใน commit ล่าสุด แต่ยังต้องรีเทสบน deployed/อุปกรณ์จริงยืนยันลิงก์การ์ดที่เล็กเดิม
- ⚠️ ค้างจริง: ไม่มีการรีเทส deployed รอบนี้; สถานะ "ยืนยัน deployed" ข้างต้นอ้างอิงหลักฐานรอบ 2026-12-23/25 เท่านั้น
- หมายเหตุ: "แก้ในโค้ด local" = ยืนยันจาก source HEAD ปัจจุบัน (`ea93d42`) ไม่ได้แปลว่า deploy แล้ว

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
| viewport meta | ✅ โค้ดผ่าน | `app/layout.tsx`: `width=device-width, initialScale=1, viewportFit="cover"`, `themeColor="#171717"` |
| ไม่มี horizontal overflow | ✅ ผ่าน (รอบ 2026-12-23) | ทุกหน้า 320/390/1440 ไม่ล้น (อ้างอิงรอบก่อน; ไม่ได้วัดซ้ำ) |
| mobile-first navigation (hamburger + drawer) | ✅ ผ่าน | drawer ใช้งานได้ (รอบก่อน) |
| drawer เปิด/ปิด + backdrop | ✅ ผ่าน | ใช้งานได้ (รอบก่อน) |
| ESC ปิด drawer | ✅ แก้แล้ว (deployed รอบ 2026-12-23) | ยังไม่รีเทสรอบนี้ |
| เป้ากด ≥ 44×44 บนจอ touch | ⚠️ บางส่วน (โค้ดมี rule / deployed ต้องรีเทส) | `globals.css` มี min-height 44px สำหรับ button/nav a; dashboard มี `min-h-11`; รอบ 2026-12-23 ยังพบลิงก์การ์ด dashboard ~20px บน deployed |
| เป้ากด ≥ 24×24 (WCAG 2.5.8) | ⚠️ บางส่วน | เหตุผลเดียวกับข้อบน (ลิงก์การ์ด dashboard) |
| ตาราง scroll container โฟกัสได้ + มีชื่อ | ✅ โค้ดผ่าน / รอรีเทส deployed บนหน้าที่มีข้อมูล | `bookings/page.tsx:403` และ `contracts/page.tsx:566` มี `tabIndex={0} role="region" aria-label` |
| กันรอยบาก/system bar (safe-area) | ⚠️ บางส่วน (โค้ดมี แต่ต้องรีเทส deployed) | มี `viewport-fit=cover` + safe-area top ที่ header (`shell.tsx`) + safe-area left/right/bottom ที่ `body` (`globals.css`) |
| ใช้ `dvh` แทน `vh` | ✅ โค้ดผ่าน | `globals.css`: `.min-h-screen { min-height: 100dvh; }` |
| เคารพ `prefers-reduced-motion` | ✅ โค้ดผ่าน | มี media query reduce motion ใน `globals.css` |
| `text-wrap: balance` / `pretty` | ✅ โค้ดผ่าน | มีใน `globals.css` |
| container queries สำหรับ component | ℹ️ ข้อเสนอแนะ (ไม่ใช่บั๊ก) | ยังใช้ viewport breakpoint `lg:` |
| ปุ่มไอคอนมีชื่อ | ✅ ผ่าน | มี aria-label (ตรวจรอบก่อน) |
| ติดตั้งเป็น mobile app (PWA) / theme-color | ✅ โค้ดผ่าน | มี `app/manifest.ts`, icons 192/512, `metadata.manifest`, `viewport.themeColor` |

## ตารางข้อบกพร่อง (สถานะล่าสุด)

| ID | ระดับ | สถานะล่าสุด | หมายเหตุ |
|---|---|---|---|
| SVC-M-01 | S2 Major | ⚠️ โค้ดมี mitigation / ต้องรีเทส deployed | โค้ดมี global min-height 44px + `min-h-11` บน dashboard links (`085c762`) แต่ deployed รอบ 2026-12-23 ยังวัดลิงก์การ์ด dashboard 20px สูง |
| SVC-M-02 | S2 Major | ✅ โค้ดแก้แล้ว / รอรีเทส deployed บนหน้าที่มีข้อมูล | `bookings/page.tsx:403`, `contracts/page.tsx:566` มี `tabIndex={0} role="region" aria-label` (ยืนยันโค้ด 2026-12-26) |
| SVC-M-03 | S3 Minor | ✅ แก้แล้ว (deployed รอบ 2026-12-23) | ESC ปิด drawer + focus trap/คืนโฟกัส (ยังไม่รีเทสรอบนี้) |
| SVC-M-04 | S3 Minor | ✅ โค้ดผ่าน / deployed รอบก่อนยืนยัน | `viewport-fit=cover` + `themeColor=#171717` + manifest/icons ครบในโค้ด |
| SVC-M-05 | S3 Minor | ⚠️ โค้ดมี safe-area ครบด้านหลัก / รอรีเทส deployed | header มี top safe-area (`shell.tsx`) และ body มี left/right/bottom (`globals.css`) — ต้องคลิกจริงบนอุปกรณ์/notch เพื่อยืนยัน |
| SVC-M-06 | S4 Polish | ✅ โค้ดผ่าน | `100dvh` |
| SVC-M-07 | S4 Polish | ✅ โค้ดผ่าน | prefers-reduced-motion |
| SVC-M-08 | S4 Polish | ✅ โค้ดผ่าน | `text-wrap: balance/pretty` ใน `globals.css` |
| SVC-M-09 | S3 Minor | ❌ ยังไม่แก้ในโค้ด (Drift) | `shell.tsx` ยังมี `text-xs` 3 จุด (บรรทัด ~80,95,97) แม้ commit `e0022aa` อ้างข้อความแก้ text-xs; ต้องแก้โค้ดจริงก่อนแล้วค่อย deploy/retest |
| SVC-M-10 | S2 Major | ✅ แก้แล้ว (deployed รอบ 2026-12-23) | Terms/Privacy/Legal/Help ใน sidebar |

## Drift Report (Code vs Doc) — 2026-12-26

- SVC-M-09: เอกสารเดิมระบุ "แก้ในโค้ด local" แต่โค้ดจริง `components/staff/shell.tsx` ยังมี `text-xs` 3 จุด (lines ~80,95,97) → **เอกสารเดิมไม่ตรงโค้ด**.
- SVC-M-02: เอกสารบางส่วนระบุ "ยังไม่แก้/ไม่มี tabindex" แต่โค้ดจริงมี `tabIndex/role/aria-label` ที่ bookings:403 และ contracts:566 → **สถานะโค้ดถูกต้องกว่าเอกสารส่วนที่ขัดกัน**.
- SVC-M-05: เอกสารระบุ "safe-area top header ยังไม่สะท้อน" (อ้าง deployed) แต่โค้ดปัจจุบันมี `pt-[env(safe-area-inset-top)]` แล้ว; คงต้องรีเทส deployed.
- Hash อ้างอิงในเอกสารชุดนี้ปะปนระหว่าง MBSuite repo และ service repo บางตัวไม่พบใน `00-PRODUCTS/Micro-Business-Service` git log → ต้องระบุ repo ให้ชัดเวลาลงหลักฐาน.

## งานค้างจริง

- แก้ SVC-M-09 ในโค้ดจริง (`shell.tsx` เปลี่ยน `text-xs` ที่เหลือให้ตามมาตรฐาน) แล้วรีเทส
- รีเทส SVC-M-01 (dashboard card link tap target) บน deployed หลัง deploy
- รีเทส SVC-M-02 บนหน้าที่มีข้อมูลตาราง/overflow จริง (deployed ตอนตรวจไม่พบตารางใน bookings/contracts)
- รีเทส SVC-M-05 บนอุปกรณ์/notch จริง (safe-area top/bottom)
