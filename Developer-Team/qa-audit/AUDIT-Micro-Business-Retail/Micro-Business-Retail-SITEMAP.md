# Site Map ละเอียด — Micro-Business-Retail

> อัปเดตเอกสารล่าสุด: 2026-12-26 (จัดให้ตรงกับโค้ด/หลักฐานที่มี) · รีวิวคลิกจริงล่าสุด: 2026-12-24 (Playwright Chromium headless 390x844 + overflow 320/390/768/1280) และ 2026-12-23 (คลิก/กรอกจริง) · local dev `http://localhost:3106` (DB `mbs_master_test` @ 127.0.0.1:54329)
> หลักฐานภาพ: `screenshots/*.png` (มีทั้งชุด `full-*`, `fix-*`, `human-*` และชื่อ route เดิม)
> รอบก่อนหน้า: 2026-12-21 ตรวจด้วย browser 390/768/1280 ที่ `localhost:3011` (db `mbs-retail-dev-pg` port 54332) บัญชี `admin@retail.local` — เก็บเป็นบริบทประวัติด้านล่าง
> หมายเหตุ: เป็นการตรวจบน local dev ไม่ใช่ deployed Vercel — ยังไม่ถือว่าผ่านบน production จนกว่าจะคลิกยืนยันที่ deployed

## สรุป

- **16 route patterns** (นับจาก `app/**/page.tsx` — ตรวจเทียบโค้ดจริง 2026-12-26) แบ่งเป็น หน้า public/landing 3 · หน้า workspace พนักงาน 8 · ใบเสร็จ 1 · หน้ากฎหมาย/ช่วยเหลือ 4
- API routes (32 ไฟล์ใต้ `app/api/**`) ไม่มีหน้าจอ จึงไม่ถูกถ่ายภาพในรายงานนี้
- ทดสอบด้วย role `admin` เป็นหลัก (มีตรวจ role staff U14 แยก) — เมนู admin เห็นครบทุกตัว (role `staff` เห็นเมนูน้อยกว่า: ไม่มีสินค้า/โปรโมชัน/พนักงาน/ตั้งค่าตาม `components/staff/shell.tsx`)
- ผลรวมรีวิวล่าสุด (local 3106 / DB `mbs_master_test`):
  - 2026-12-23 (คลิก/กรอกจริง): ล็อกอิน U13/U14/U20 ผ่าน · เปิด 16/16 route ได้โดยไม่ error · ทดสอบ flow หลัก (สินค้า/โปรโมชัน/สต็อก/POS/ใบเสร็จ/ตั้งค่า) · แก้แล้วและคลิกยืนยัน: UX-09 modal ยืนยันก่อนชำระ, UX-10 ปุ่มเปิดใบเสร็จหลังชำระ, UX-04 anchor dashboard 44px, UX-07 label ฟอร์มสินค้า+สต็อก (บางส่วน)
  - 2026-12-24 (รีเทสต์/คลิกจริง): 21/21 ข้อผ่านตามบันทึกรีเทสต์, POS modal+ใบเสร็จใช้งานได้, overflow 320/390/768/1280 ไม่พบบน `/staff/pos` (พร้อมตะกร้า), **PROMO-01 แก้แล้ว** (`51a00c1`) ส่วนลดคำนวณจริง, **CART-OVERSELL-01 แก้แล้ว** (`51a00c1`) กันกดเกิน on-hand
- ค้างเดิม (ไม่ใช่ blocker ตามรีเทสต์ล่าสุด): UX-05 (320px internal scroll บาง toolbar/แถวปุ่ม), UX-06 (rail 72px ที่ 768px ยังไม่ยืนยันกับเจ้าของ), UX-07 (label ฟอร์มอื่นที่เหลือ), security residual (SEC-01..10)
- **ข้อสรุป 3 หน้าที่สำคัญ (รีเทสต์):** มีทั้ง 3 หน้า (`/terms`, `/privacy`, `/help`) และ **ทั้ง 3 มีลิงก์อยู่ใน sidebar แล้ว** (commit `9689e7b`) → **ผ่านเงื่อนไข**

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะ 2026-12-21 |
|---|---|---|---|---|---|
| RETAIL-21-01 | sidebar ทุกหน้าของพนักงาน | เดิม: มีเพียง "ช่วยเหลือและสนับสนุน" (`/help`) — ไม่มีลิงก์ Terms/Privacy | 🟠 Friction | ลิงก์ 3 หน้าสำคัญต้องอยู่ใน sidebar | ✅ **FIXED** (รีเทสต์: มี `/help`, `/terms`, `/privacy` ครบ) |
| RETAIL-21-02 | `/terms`, `/privacy`, `/legal` | เดิมมี placeholder หลายค่า — ตอนนี้กรอกชื่อนิติบุคคล ที่อยู่ เลขผู้เสียภาษี อีเมล เว็บไซต์ เขตอำนาจศาล ระยะเวลาเก็บแล้ว และ `[เบอร์โทร]` ที่หน้า `/legal` ถูกลบแล้ว (`0599a31`; `phone: ""` + `.filter(Boolean)`) | 🟠 Friction | เอกสารกฎหมายต้องกรอกข้อมูลจริงครบก่อนเผยแพร่ | ✅ **FIXED** (ไม่มี `[เบอร์โทร]` และไม่มีตัวคั่นซ้ำ) |
| RETAIL-21-03 | `/help` | เดิมไม่มีช่องทางติดต่อที่กดได้ — ตอนนี้มีฟอร์มแจ้งปัญหา (ส่งเข้า Core inbox) + อีเมล fallback `grids@microtronic.biz` | 🟠 Friction | ต้องมีช่องทางติดต่อที่กดได้จริงอย่างน้อยหนึ่งช่อง | ✅ **FIXED** |
| RETAIL-21-04 | `/login` | เมื่อล็อกอินอยู่ การเปิด `/login` จะ redirect ไป `/staff/dashboard` ทันที — ไม่เห็นฟอร์ม login จนกว่าจะออกจากระบบ | 🟢 หมายเหตุ | ใช้สำหรับเข้าสู่ระบบใหม่เท่านั้น | ✅ พฤติกรรมถูกต้องตามที่ออกแบบ |

## 1) Public / Landing

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | Landing ของ retailsuite — hero "ขายไวขึ้น เห็นสต็อกชัดขึ้น" + การ์ดฟีเจอร์ 4 ด้าน + ปุ่ม "ไปที่หน้าร้าน" | ✅ |
| [`/login`](screenshots/login.png) | เข้าสู่ระบบพนักงาน (อีเมล / รหัสผ่าน / รหัสร้าน + ลิงก์ Terms & Privacy + สมัครเปิดร้าน) | ✅ |
| [`/register`](screenshots/register.png) | สมัครเปิดร้าน Retail (ชื่อร้าน / ผู้ดูแล / อีเมล / รหัสผ่าน + ยอมรับ Terms & Privacy) | ✅ |

## 2) Staff Workspace (sidebar)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ภาพรวมการขายและสินค้า — จำนวนสินค้า, โปรโมชัน, สต็อกต่ำ, ทางลัด POS | ✅ |
| [`/staff/pos`](screenshots/staff__pos.png) | ขายหน้าร้าน (POS) — ค้นหา/สแกนบาร์โค้ด, การ์ดสินค้าตามหมวด, ตะกร้า | ✅ |
| [`/staff/products`](screenshots/staff__products.png) | สินค้าและบาร์โค้ด — เพิ่ม/แก้ไข/ปิดใช้งาน, จุดสั่งซื้อ | ✅ |
| [`/staff/promotions`](screenshots/staff__promotions.png) | จัดการโปรโมชัน (สร้าง/แก้ไข/เปิด-ปิด/ปิดใช้งาน/ลบ) | ✅ |
| [`/staff/stock`](screenshots/staff__stock.png) | สต็อกสินค้า — ยอดคงเหลือจาก ledger, บันทึกการเคลื่อนไหว, ประวัติ | ✅ |
| [`/staff/reports`](screenshots/staff__reports.png) | รายงานยอดขายรายวัน (ตามเวลาไทย UTC+7) + ดาวน์โหลด CSV | ✅ |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงาน (2 บัญชี: ผู้ดูแลร้าน / พนักงานขาย) | ✅ |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าร้าน — แท็บ หมวดหมู่สินค้า / ข้อมูลร้าน / เชื่อมต่อ Core / License | ✅ |

## 3) ใบเสร็จ

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/receipt/[id]`](screenshots/receipt__4ebc79aa.png) | ใบเสร็จรับเงิน (ถ่ายใหม่ 2026-12-23 จาก flow จริง U13/RTCCAAX: POS → ชำระเงิน → เปิดใบเสร็จจากรายงาน) — รายการ, ยอดรวม, วิธีชำระ, ปุ่มพิมพ์/กลับร้าน | ✅ (หลักฐานใหม่) |

## 4) กฎหมาย / ช่วยเหลือ

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ (12 หัวข้อ) | ✅ เปิดได้ · รีเทสต์: ข้อมูลนิติบุคคลจริงแล้ว |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัวตาม PDPA (ผู้ควบคุมข้อมูล, ข้อมูลที่เก็บ, วัตถุประสงค์, ฐานทางกฎหมาย, การเปิดเผย, ระยะเวลาเก็บ, สิทธิ, Cookies, DPO, การแก้ไข) | ✅ เปิดได้ · รีเทสต์: ข้อมูลนิติบุคคลจริงแล้ว |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย (ผู้ให้บริการ, เอกสารที่เกี่ยวข้อง, สิทธิ์การใช้งาน) | ✅ เปิดได้ · ภาพใหม่ 2026-12-23 ไม่มี `[เบอร์โทร]` |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน — ฟอร์มแจ้งปัญหา (ส่งเข้า Core inbox), อีเมล fallback, คำถามที่พบบ่อย, เอกสารที่เกี่ยวข้อง | ✅ |

## 4.1) รีวิวล่าสุด 2026-12-23 — คลิกจริง/กรอกข้อมูลจริง (local dev) — ผู้ตรวจสอบ

> บริบท: Playwright browser จริง (headless Chromium) 390x844 · `http://localhost:3106` (DB `mbs_master_test` @ 127.0.0.1:54329) · วันที่ 2026-12-23
> บัญชี master (TEST-DATA-MASTER): U13 `owner.retail@exc.example.test` / `RTCCAAX` (admin), U14 `staff.retail@exc.example.test` / `RTCCAAX` (staff), U20 `owner.retail.standalone@exu.example.test` / `RTUAAAX` (admin)
> วิธี: ล็อกอินด้วยบัญชี master → เปิดทุกหน้า public+staff+receipt → คลิกปุ่ม/กรอกฟอร์มจริง (เพิ่มสินค้า/โปรโมชัน/สต็อก เปิดฟอร์ม+กรอก+ยกเลิก, POS เลือกสินค้า+ชำระเงิน) → ถ่ายภาพทุกขั้น

### ผลทดสอบล็อกอิน (ข้อมูล TEST-DATA-MASTER)

| บัญชี | รหัสร้าน | บทบาท | ผล | หลักฐาน |
|---|---|---|---|---|
| U13 `owner.retail@exc.example.test` | `RTCCAAX` | admin | ✅ ผ่าน → `/staff/dashboard` | [filled](screenshots/u13-login-filled.png) [result](screenshots/u13-login-success.png) |
| U14 `staff.retail@exc.example.test` | `RTCCAAX` | staff | ✅ ผ่าน → `/staff/dashboard` (เมนูจำกัดตามบทบาท) | [filled](screenshots/login-U14-filled.png) [result](screenshots/login-U14-result.png) |
| U20 `owner.retail.standalone@exu.example.test` | `RTUAAAX` | admin | ✅ ผ่าน → `/staff/dashboard` | [filled](screenshots/login-U20-filled.png) [result](screenshots/login-U20-result.png) |

**ปัญหาการล็อกอิน:** ไม่พบ (3/3 ผ่าน รหัสร้านตรง)

### ผลการคลิก/กรอกจริงทุกหน้า (U13 admin)

| ลำดับ | การกระทำจริง | ผล | หลักฐาน |
|---|---|---|---|
| 1 | เปิด public `/`, `/login`, `/register`, `/terms`, `/privacy`, `/legal`, `/help` | ✅ โหลดได้ ไม่มี 404/error | [home](screenshots/home.png) [login](screenshots/login.png) [register](screenshots/register.png) [terms](screenshots/terms.png) [privacy](screenshots/privacy.png) [legal](screenshots/legal.png) [help](screenshots/help.png) |
| 2 | ล็อกอิน U13 (กรอกอีเมล+รหัสผ่าน+รหัสร้าน RTCCAAX) | ✅ เข้า `/staff/dashboard` | [filled](screenshots/login-filled-u13.png) [success](screenshots/login-success-u13.png) |
| 3 | เปิด `/staff/dashboard` | ✅ แสดงภาพรวม + ทางลัด | [dashboard](screenshots/staff__dashboard.png) [desktop](screenshots/staff__dashboard-desktop.png) |
| 4 | เปิด `/staff/pos` → คลิกสินค้าเข้าตะกร้า → กดชำระเงิน | ✅ ขายสำเร็จ (ตะกร้าถูกล้าง/สต็อกตัด) | [pos](screenshots/staff__pos.png) [cart](screenshots/staff__pos-cart.png) [after-pay](screenshots/staff__pos-after-pay.png) |
| 5 | เปิด `/staff/products` → กดเพิ่มสินค้า → กรอกข้อมูล → ยกเลิก | ✅ ฟอร์มเปิด/กรอก/ยกเลิกได้ | [list](screenshots/staff__products.png) [form](screenshots/staff__products-form-open.png) [filled](screenshots/staff__products-form-filled.png) |
| 6 | เปิด `/staff/promotions` → กดสร้างโปรโมชัน → ยกเลิก | ✅ ฟอร์มเปิด/ยกเลิกได้ | [list](screenshots/staff__promotions.png) [form](screenshots/staff__promotions-form.png) |
| 7 | เปิด `/staff/stock` → กดบันทึกการเคลื่อนไหว → ยกเลิก | ✅ ฟอร์มเปิด/ยกเลิกได้ | [list](screenshots/staff__stock.png) [form](screenshots/staff__stock-movement-form.png) |
| 8 | เปิด `/staff/reports` และคลิกเปิดใบเสร็จ | ✅ รายงานแสดง, เปิดใบเสร็จได้ | [reports](screenshots/staff__reports.png) [receipt](screenshots/receipt__4ebc79aa.png) |
| 9 | เปิด `/staff/users` | ✅ แสดงรายชื่อพนักงาน | [users](screenshots/staff__users.png) |
| 10 | เปิด `/staff/settings` และสลับแท็บ ข้อมูลร้าน/เชื่อมต่อ Core/License | ✅ ทุกแท็บสลับได้ | [settings](screenshots/staff__settings.png) [store](screenshots/staff__settings-ข้อมูลร้าน.png) [core](screenshots/staff__settings-เชื่อมต่อ_Core.png) [license](screenshots/staff__settings-License.png) |

### ปัญหาที่พบ (จากการคลิกจริงรอบนี้)

| ID | ระดับ | สิ่งที่พบ | หลักฐาน | สถานะ |
|---|---|---|---|---|
| RETAIL-UX-09 | 🟠 Friction | กด "ชำระเงิน" แล้วบันทึกขายทันที ไม่มีขั้นยืนยัน/แสดงยอดรับเงินก่อนตัดบิล (เสี่ยงกดพลาด) | [after-pay](screenshots/staff__pos-after-pay.png) | ✅ แก้แล้ว (modal ยืนยันก่อนตัดบิล) + คลิกยืนยันจริง `fix-pos-confirm-modal.png` |
| RETAIL-UX-10 | 🟠 Friction | หลังชำระสำเร็จไม่มีลิงก์/ปุ่มไปใบเสร็จบนหน้าผลลัพธ์ (ผู้ใช้ต้องไปหน้า Reports เอง) | [after-pay](screenshots/staff__pos-after-pay.png) [reports](screenshots/staff__reports.png) | ✅ แก้แล้ว (แสดงปุ่ม "เปิดใบเสร็จ" หลังชำระ) + คลิกยืนยันจริง `fix-pos-after-pay-receipt-link.png` |
| RETAIL-UX-04 | S3 Minor | anchor ทางลัด dashboard สูง 20px (<24px, ไม่อยู่ใน prose) | [dashboard](screenshots/staff__dashboard.png) | ✅ แก้แล้ว (ลิงก์ทางลัด min-h 44px) + วัดจริง 44px `fix-dashboard-anchors.png` |
| RETAIL-UX-07 | S3 Minor | ฟอร์ม staff ใช้ placeholder เป็นหลัก (label ไม่ครบ) | [products-form](screenshots/staff__products-form-filled.png) | 🟠 บางส่วน (เพิ่ม label ชัดเจนในฟอร์มสินค้า+modal สต็อกแล้ว `fix-products-form-labels.png`; ฟอร์มอื่นยังเหลือ) |
| RETAIL-UX-05 | S3 Minor | 320px internal scroll ใน toolbar/แถวปุ่ม | (รอบ 2026-12-21) | ค้างเดิม |
| RETAIL-UX-06 | S3 Minor | ไม่มี rail 72px ที่ 768px | — | ค้างเดิม (ยังไม่ยืนยันกับเจ้าของ) |
| ENV note | ℹ️ | local ไม่ตั้งค่า MBA license → แท็บ License แสดง "ตรวจสอบสิทธิ์ไม่ได้ชั่วคราว" (พฤติกรรมตาม env) | [license](screenshots/staff__settings-License.png) | ข้อมูล env |

> หมายเหตุ: ปัญหาเชิงธุรกิจที่พบ/ปิดในรอบ 2026-12-24 (นอกตารางรอบ 2026-12-23 นี้) = **RETAIL-PROMO-01** (โปรโมชันไม่ลดยอด) และ **RETAIL-CART-OVERSELL-01** (กด + เกิน on-hand) — แก้แล้วในโค้ด `51a00c1` และมีหลักฐานคลิกจริงใน `screenshots/human-*.png` (ดู §10)

## 4.2) ตรวจสอบเต็ม 2026-12-24 (ทุกบัญชี / ทุกฟีเจอร์ / คลิกจริง กรอกจริง / local dev)

> บริบท: Playwright Chromium 390x844 (browser จริง) · `http://localhost:3106` · DB `mbs_master_test` @ 127.0.0.1:54329
> บัญชี (TEST-DATA-MASTER): U13 admin `owner.retail@exc.example.test/RTCCAAX`, U14 staff `staff.retail@exc.example.test/RTCCAAX`, U20 admin standalone `owner.retail.standalone@exu.example.test/RTUAAAX`

### Login ทุกบัญชี (กรอกจริง)
| บัญชี | รหัสร้าน | บทบาท | ผล | หลักฐาน |
|---|---|---|---|---|
| U13 | RTCCAAX | admin | ✅ ผ่าน → /staff/dashboard | `full-login-U13-filled.png`, `full-login-U13-result.png` |
| U14 | RTCCAAX | staff | ✅ ผ่าน → /staff/dashboard (เมนูจำกัด) | `full-login-U14-filled.png`, `full-login-U14-result.png`, `full-U14-dashboard.png` |
| U20 | RTUAAAX | admin (standalone) | ✅ ผ่าน → /staff/dashboard | `full-login-U20-filled.png`, `full-login-U20-result.png`, `full-U20-dashboard.png` |

### ตรวจสิทธิ์ตามบทบาท (U14 staff)
- เมนูที่เห็น: dashboard/pos/stock/reports (+help/terms/legal/privacy) — **ไม่มี** products/promotions/users/settings ✅ (`full-U14-dashboard.png`)
- เปิด POS ได้ ✅ (`full-U14-pos.png`), เปิด Stock ได้ ✅ (`full-U14-stock.png`)
- พยายามเข้า `/staff/settings` → ถูกพาไป `/staff/dashboard` (block) ✅ (`full-U14-settings-attempt.png`)

### U13 admin — ทดสอบทุกฟีเจอร์ (คลิก/กรอกจริง)
| ฟีเจอร์ | การกระทำจริง | ผล | หลักฐาน |
|---|---|---|---|
| Public pages | เปิด / /login /register /terms /privacy /legal /help | ✅ 200 ทุกหน้า | `full-home/login/register/terms/privacy/legal/help.png` |
| Dashboard | เปิดภาพรวม | ✅ | `full-U13-dashboard.png` |
| Settings-หมวดหมู่ | กรอก “หมวดทดสอบเต็ม” กดเพิ่ม | ✅ เพิ่มสำเร็จ | `full-U13-settings-cat-added.png` |
| Settings-ข้อมูลร้าน | เปิดแท็บ กรอก/บันทึก | ✅ บันทึกได้ | `full-U13-settings-shop.png`, `full-U13-settings-shop-saved.png` |
| Settings-Core | เปิดแท็บ | ✅ | `full-U13-settings-core.png` |
| Settings-License | เปิดแท็บ | ✅ (env local ไม่มี MBA license = แสดงตรวจสอบไม่ได้ชั่วคราว ตาม env) | `full-U13-settings-license.png` |
| Products | เปิดฟอร์มเพิ่มสินค้า กรอกจริง (ชื่อ/SKU/บาร์โค้ด/ราคา/ต้นทุน/หน่วย/จุดสั่งซื้อ/หมวด) บันทึก | ✅ สินค้า “กาแฟกระป๋อง” แสดงในรายการ | `full-U13-product-form-filled.png`, `full-U13-product-added.png` |
| Stock | เปิด modal บันทึกการเคลื่อนไหว (รับเข้า) กรอกจำนวน 30 บันทึก | ✅ คงเหลืออัปเดต | `full-U13-stock-modal-coffee.png`, `full-U13-stock-receive-filled.png`, `full-U13-stock-received.png` |
| POS | เลือกสินค้าเข้าตะกร้า กดชำระเงิน → modal ยืนยัน → ยืนยันรับเงิน | ✅ ตัดบิลสำเร็จ + ปุ่ม “เปิดใบเสร็จ” | `full-U13-pos-cart.png`, `full-U13-pos-confirm.png`, `full-U13-pos-paid.png` |
| Reports + Receipt | เปิดรายงาน เปิดใบเสร็จ | ✅ ใบเสร็จแสดง | `full-U13-reports.png`, `full-U13-receipt.png` |
| Promotions | เปิดฟอร์ม สร้างโปรโมชัน กรอก+บันทึก | ✅ | `full-U13-promotion-form.png`, `full-U13-promotion-saved.png` |
| Users | เปิดหน้าพนักงาน | ✅ | `full-U13-users.png` |

### U20 standalone — smoke
- dashboard/products/pos/settings เปิดได้ ✅ (`full-U20-products.png`, `full-U20-pos.png`, `full-U20-settings.png`)

### ปัญหา DB
- **ไม่พบปัญหา DB** ระหว่างการทดสอบ (ไม่มี error relation/column/prisma/P20xx/connection บน UI; flow บันทึก/อ่านข้อมูลทำงาน)

## 5) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ มี (รีเทสต์) | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการ/license · ข้อมูลร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · ทรัพย์สินทางปัญญา · คืนเงิน/ยกเลิก · กฎหมายที่ใช้บังคับ — ข้อมูลนิติบุคคลกรอกจริงแล้ว |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ มี (รีเทสต์) | ครบตาม PDPA checklist: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · การเปิดเผย/ส่งต่อ · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · DPO/ติดต่อ · การแก้ไข — ข้อมูลนิติบุคคล/ระยะเวลาเก็บกรอกจริงแล้ว |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี | ฟอร์มแจ้งปัญหาส่งเข้า Core inbox (ต้องมี bridge key) · อีเมล fallback · FAQ 3 ข้อ · ลิงก์ Terms/Privacy/Legal |

**สรุปให้พี่ฆัง (รีเทสต์ 2026-12-23):** ทั้ง 3 ลิงก์อยู่ใน sidebar ครบ (`/help`, `/terms`, `/legal`, `/privacy`) → **ผ่านเงื่อนไข 3 หน้าที่สำคัญ** · `/legal` ไม่มี `[เบอร์โทร]` แล้ว

## 6) UX/UI Acceptance (ตาม skill `webapp-ux-ui-acceptance`)

> ตรวจ 2026-12-21 · MODE: TESTER · local dev `http://localhost:3011` · Chrome ที่ **320 / 390 / 768 / 1280 px**
> หลักฐาน: `Developer-Team/dev-queue/qa-2026-12-21/evidence/retail-320/` และ `retail-390/` (16 ภาพ/โฟลเดอร์) · รายงานเต็ม: `../../../Developer-Team/dev-queue/qa-2026-12-21/REPORT-RETAIL-MOBILE-2026-12-21.md`

### ผลตัดสิน
- **ณ วันตรวจแรก 2026-12-21:** ยังไม่ผ่าน — มี S2 อยู่ 3 ข้อ (RETAIL-UX-01 contrast, UX-02 drawer a11y, UX-03 ลิงก์ sidebar) ตามตารางด้านล่าง
- **หลังรีเทสต์ 2026-12-23 (HEAD `7d94c7e`):** **ผ่าน** — ไม่เหลือ S1/S2 · คะแนน E 3.75 ≥ 3.5 · ที่เหลือเป็น S3/S4 (ดูตารางรีเทสต์ §6 และสรุป §9)

แอปใช้งานบนมือถือได้จริงทุกหน้า ไม่มี horizontal overflow ที่ระดับหน้า (320–1280px) ไม่มีหน้าพัง มีดีไซน์สม่ำเสมอ

### ขอบเขตที่ตรวจ / ยังไม่ได้ตรวจ

- **ตรวจจริงแล้ว:** ทุกหน้า 16 route ที่ 4 ความกว้าง (320/390/768/1280) · overflow · ขนาด touch target · contrast (คำนวณจริงด้วยสีที่ browser render) · h1 ต่อหน้า · keyboard ใน drawer · ภาพหลักฐาน
- **ยังไม่ได้ตรวจ:** focus indicator, screen reader, Lighthouse/Core Web Vitals (LCP/INP/CLS), ปุ่ม disabled/loading ทุกปุ่ม, double-submit/back/refresh, zoom 200% แบบตั้งค่าจริง, drag alternative, autofill

### ตารางข้อบกพร่อง (S2 → S4)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| RETAIL-UX-01 | S2 Major | ข้อความรองหลายหน้า + POS stock badge + reports empty state | Contrast ต่ำกว่า AA: `/` 4.11–4.48 · `/login` 4.43 · `/register` 4.15 · subtitle staff 4.35 · POS badge "48 กระป๋อง" **2.58** · reports "ยอดขายรวม" 3.65, empty state 2.58 | A1 WCAG 2.2 AA (4.5:1 / 3:1 ข้อความใหญ่) | เข้มสีข้อความรอง/ badge ให้ ≥4.5:1 | วัด contrast ใหม่ทุกหน้าที่มี fail |
| RETAIL-UX-02 | S2 Major | Navigation drawer มือถือ (`components/staff/shell.tsx`) | เปิด drawer แล้ว focus ยังอยู่ที่ปุ่มเปิด (ไม่ย้ายเข้า drawer) · Tab หลุดออกนอก drawer · กด Escape ไม่ปิด · ไม่มี `aria-modal`/`inert` · หน้าเบื้องหลังยังเลื่อนได้ (`body overflow: visible`) | A3 keyboard + MWG `navigation-drawer` | ใช้ `<dialog>`/popover หรือเพิ่ม focus trap + Escape + inert + scroll lock | เปิด drawer ด้วย keyboard แล้ว Tab/Escape ต้องทำงาน |
| RETAIL-UX-03 | S2 Major | Sidebar ทุกหน้าพนักงาน | ลิงก์ Terms/Privacy ไม่มีใน sidebar (มีแค่ Help) | เงื่อนไข 3 หน้าที่สำคัญของเจ้าของ | เพิ่มเมนู Terms และ Privacy (คง Help) | เห็น 3 ลิงก์ใน sidebar |
| RETAIL-UX-04 | S3 Minor | ปุ่ม/รายการที่แตะได้ | ขนาด <44px หลายจุด และมีบางจุด <24px: แก้ไข 28×20 · ซ่อน 24×20 · ประวัติ 36×20 · ± ตะกร้า 28×28 · ปุ่มเปิดเมนู 40×40 · ปิดเมนู 36×36 · แท็บ/ปุ่มชำระ 38–42px | A5 (≥24 บังคับ, 44 แนะนำบนมือถือ) | ขยาย hit area ด้วย padding/pseudo-element เป็นอย่างน้อย 24×24 และ 44×44 บนจอสัมผัส | วัดขนาดใหม่ที่ 390px |
| RETAIL-UX-05 | S3 Minor | POS toolbar, แถวปุ่มสินค้า/สต็อก, แถบวันที่รายงาน, แท็บตั้งค่า | ที่ 320px องค์ประกอบกว้างเกิน viewport ทำให้ `main` เลื่อนแนวนอน (หน้าไม่ overflow ทั้งหน้า) | A9 / D1 (WCAG 1.4.10) | ให้แถบเครื่องมือ `flex-wrap` หรือย่อปุ่มที่ 320px | วัดที่ 320px ว่า main ไม่ scroll แนวนอน |
| RETAIL-UX-06 | S3 Minor | Navigation ที่ 768px | ไม่มี collapsed rail 72px ตามสเปก MBSuite UX (ใช้ hamburger+drawer แทน) | mbsuite-ux-skill §2 | ยืนยันกับเจ้าของหรือทำ rail ที่ tablet | เปิดที่ 768px แล้วเห็น rail 72px |
| RETAIL-UX-07 | S3 Minor | ฟอร์มใน staff | หลายช่องใช้ placeholder แทน `<label>`: products 11 ช่อง/2 label · users 4/0 · reports 2/0 · settings 6/1 · stock 6/1 | A6 form labels | เพิ่ม `<label>` หรือ `aria-label` ที่ผูกกับ input | ตรวจแต่ละช่องมีชื่อที่ผูกจริง |
| RETAIL-UX-08 | S4 Polish | `/` | คำอธิบายการ์ดฟีเจอร์ 4.48 (ขาด 0.02 จาก AA) · badge เลข "01" 4.11 | A1 | ปรับสีเล็กน้อยให้ ≥4.5 | วัด contrast ใหม่ |

**หมายเหตุ:** ปุ่มแถวที่วัดได้ 38px สูง (เช่น "เพิ่ม", date input, ปุ่มชำระ) ผ่านเกณฑ์ AA ขั้นต่ำ 24px แต่ยังไม่ถึง 44px แนะนำสำหรับการแตะบนมือถือ · checkbox 13×16 ของ `/register` อยู่ใน `<label>` ที่มีข้อความกดได้ทั้งข้อความ จึงไม่นับเป็น fail

### คะแนนความสวยงาม E1–E8 (เฉลี่ย 3.75)

| ข้อ | คะแนน | เหตุผล |
|---|---|---|
| E1 ลำดับสายตา | 4 | header → การ์ดสรุป → รายการ ชัดใน 5 วินาทีทุกหน้า |
| E2 Layout/grid | 4 | การ์ด grid สม่ำเสมอ, ขอบตรง, คอลัมน์เดียวบนมือถือ |
| E3 Spacing | 4 | ใช้สเกล 4/8/12/16/24/32/48 ผ่าน Tailwind สม่ำเสมอ |
| E4 Typography | 3 | มีหลายระดับ (text-xs 12px–text-3xl), ข้อความรองเล็กและบางหน้าใช้ 12px เยอะ |
| E5 สี | 3 | แบรนด์เขียวชัด แต่ข้อความรองหลายจุด contrast ไม่ถึง AA |
| E6 Consistency | 4 | การ์ด `rounded-2xl`, ปุ่ม, ป้ายสถานะใช้แบบเดียวกัน |
| E7 Polish | 4 | ไม่มีภาพแตก/เบี้ยว; มีเฉพาะ Next.js dev indicator ในภาพ local (ไม่ขึ้น production) |
| E8 Identity | 4 | แบรนด์ retailsuite เขียว-ขาวตรงกลุ่มร้านค้าปลีก |

### สิ่งที่ทำได้ดี

- Mobile-first จริง: ไม่มี horizontal overflow ที่ระดับหน้า 16/16 route ที่ 320–1280px
- ทุกหน้ามี `<h1>` เพียง 1 ตัว, ภาษาไทยทั้งระบบ, ภาพมี alt, ฟอร์ม login/register แจ้ง error ด้วย `role="alert"`
- ตารางโปรโมชันจัดการแบบ scroll container ตาม MWG · ยืนยันก่อนลบทุกจุด (`confirm()`)
- Empty state/loading state มีให้เห็น (ตะกร้า POS ว่าง, รายงานยังไม่มีข้อมูล) และวันที่/สกุลเงินใช้รูปแบบไทยสม่ำเสมอ

### รายการที่ต้องแก้ก่อนรับงาน

1. RETAIL-UX-01 contrast (โดยเฉพาะ POS stock badge 2.58 และ reports empty state 2.58)
2. RETAIL-UX-02 drawer a11y (focus trap / Escape / aria-modal / scroll lock)
3. RETAIL-UX-03 เพิ่ม Terms + Privacy ใน sidebar
4. RETAIL-UX-04 ขยาย touch target (อย่างน้อยที่สุดคือจุดที่ <24px)
5. RETAIL-UX-05 กัน 320px overflow ใน toolbar/แถวปุ่ม

### รีเทสต์ 2026-12-23 (HEAD `7d94c7e`) — ผลรายข้อ

> ตรวจจริงด้วย Playwright ที่ 390px (`hasTouch` → `pointer: coarse`) และ 1280px · บัญชี master U13 · วัดขนาดและ contrast จาก DOM จริง (canvas color conversion อ่าน `lab()`/`oklch()` ได้)

| ID | สถานะล่าสุด | หลักฐานรีเทสต์ |
|---|---|---|
| RETAIL-UX-01 contrast | ✅ **ผ่าน** | 0 failures ที่ `/login` + 8 หน้า staff (dashboard, POS, products, promotions, stock, reports, users, settings) — commit `7800159`, `7d94c7e` |
| RETAIL-UX-02 drawer a11y | ✅ **ผ่าน** | focus เข้า drawer, Tab ไม่หลุด 20 ครั้ง, Escape ปิด (x: 0 → −280), focus กลับปุ่มเปิด, `role=dialog` + `aria-modal` — ยังไม่มี scroll lock/inert (ข้อสังเกตเล็ก) |
| RETAIL-UX-03 Terms/Privacy ใน sidebar | ✅ **ผ่าน** | มี `/help`, `/terms`, `/legal`, `/privacy` |
| RETAIL-UX-04 touch target | ✅ **แก้แล้ว** | ปุ่ม/input ≥44px บนจอสัมผัส; ลิงก์ทางลัด dashboard ปรับเป็น min-h 44px แล้ว (วัดจริง 44px, 2026-12-23) |
| RETAIL-UX-05 320px overflow | ⚠️ **ยังคงเดิม** | page-level overflow = 0 แต่ toolbar/แถวปุ่มภายในยังกว้างเกิน (main scroll แนวนอน) |
| RETAIL-UX-06 rail 72px | ⚠️ **ยังไม่ยืนยันกับเจ้าของ** | ยังไม่มี rail ที่ 768px |
| RETAIL-UX-07 form labels | ❌ **ยังไม่แก้** | ยังใช้ placeholder แทน label หลายช่อง |
| RETAIL-UX-08 polish | ✅ ผ่าน | หน้าแรก contrast ผ่านแล้วที่ `7d94c7e` |

**ผลตัดสินหลังรีเทสต์ 2026-12-23:** **ผ่าน** — ไม่เหลือ S1/S2 · คะแนน E 3.75 ≥ 3.5 · สิ่งที่เหลือเป็น S3/S4 (anchor 20px, 320px internal scroll, form labels, rail, PWA icons)

## 7) Security Review (ตาม skill `web-security-audit` + `mbsuite-security-audit`)

> ตรวจ source review เดิม 2026-12-21 (ไม่ได้ยิงโจมตี ไม่ได้แตะ production) · branch ที่ตรวจตอนนั้น `08f7448` · ไม่ได้แก้โค้ดใด ๆ
> อัปเดตเอกสาร 2026-12-26: เทียบกับโค้ด HEAD `448e760` (static) — ไม่พบ commit ด้าน security เพิ่มหลังชุด `f3a87a5/0599a31`; สถานะ findings ด้านล่างยังคงเดิม (ยกเว้นรายละเอียด SEC-01/02/03 ที่สะท้อนโค้ดปัจจุบัน)
> ขอบเขต: `app/api/**`, `proxy.ts`, `lib/auth/*`, `lib/tenant-policy.ts`, `lib/rate-limit.ts`, `lib/license.ts`, `lib/core-link.ts`, `lib/bridge-*`, `next.config.ts`, `.gitignore`, dependency audit
> ไม่ได้ตรวจ: Vercel/Neon configuration จริง, penetration test, brute-force จริง, multi-instance behavior, supply chain เชิงลึก

### สรุป

- **ไม่พบช่องโหว่ระดับ Critical/High ในขอบเขตที่ตรวจ (static)**
- พบ **Medium 3** และ **Low 6** (รายละเอียดด้านล่าง)
- การแยก tenant, RBAC, session และ secret handling ทำได้ดีและมีหลักฐานในโค้ดชัดเจน
- `pnpm audit --prod` → **No known vulnerabilities found**
- `.gitignore` กัน `.env*` (เหลือ track เฉพาะ `.env.example`) และ `git ls-files` ไม่พบไฟล์ env จริงหลุด

### Findings

| ID | ระดับ | สถานะ | เรื่อง | หลักฐาน (Location) | ผลกระทบ | วิธีแก้ |
|---|---|---|---|---|---|---|
| RETAIL-SEC-01 | **Medium** | บางส่วน (ยังเปิด) | อัปโหลดตรวจ magic bytes + จำกัดขนาดจาก byte จริงแล้ว แต่ชื่อไฟล์ยัง `Math.random` และ blob namespace เดียวทุก tenant (`product-images/`) ไม่มี tenant prefix | `app/api/upload/route.ts` (magic bytes ~L48-57, ชื่อไฟล์ ~L42) | ลดความเสี่ยงไฟล์ปลอมได้มากแล้ว แต่ยังเสี่ยงเรื่องการจัดแยก/เดา path ระดับ namespace และชื่อไฟล์ไม่แข็งแรงเท่า `randomUUID` | ใช้ `randomUUID`, prefix ต่อ tenant/company, พิจารณา signed URL/metadata ownership |
| RETAIL-SEC-02 | **Medium** | บางส่วน (ยังเปิด) | `/api/images/[...pathname]` มี content-type allowlist + `nosniff` แล้ว แต่ยังเป็น public proxy อ่าน blob `private` โดยไม่มี auth/tenant scope | `app/api/images/[...pathname]/route.ts` | ใครรู้ pathname ก็อ่านไฟล์ private ได้ (ไม่มี listing ให้ enumerate) | จำกัด prefix/tenant, ต้อง auth หรือ signed URL |
| RETAIL-SEC-03 | **Medium** | บางส่วน (ยังเปิด) | Login ใช้ shared rate limit แบบ DB-backed (`lib/shared-rate-limit.ts`) แล้ว แต่ fail-open ถ้าตารางไม่มี/DB ล่ม, อาศัย `X-Forwarded-For`, ไม่มี cleanup, ยังไม่ apply ตาราง `mbs_retail_rate_limits` บน production | `lib/shared-rate-limit.ts`, `proxy.ts`, `app/api/auth/login/route.ts` | ลด brute-force ข้าม instance ได้บางส่วน แต่ยังมีช่องว่างเมื่อ DB/ตารางมีปัญหาหรือ IP ถูก spoof ในบาง topology | per-account + IP backoff, ใช้ IP ที่ platform เชื่อถือ, apply migration/cleanup/monitoring |
| RETAIL-SEC-04 | **Low** | Confirmed | Session JWT อายุ 7 วันไม่มี revocation; logout ลบแค่ cookie | `lib/auth/session.ts:62-70,99-102` | token ที่ถูกขโมยใช้ได้จนหมดอายุ | token version / TTL สั้น + refresh / revoke list |
| RETAIL-SEC-05 | **Low** | Confirmed | ไม่มี CSP header | `next.config.ts:5-21` (มี HSTS, XFO DENY, nosniff, Referrer-Policy) | XSS ที่หลุดจะทำงานได้เต็มที่ขึ้น | CSP พร้อม nonce, จำกัด script-src |
| RETAIL-SEC-06 | **Low** | Confirmed | Dev fallback `SESSION_SECRET` ฝังในโค้ดเมื่อ `NODE_ENV !== production` | `lib/auth/session.ts:12,42-47` | ถ้า deploy โดยไม่ตั้ง `NODE_ENV=production` จะใช้ secret ที่รู้จากโค้ด | ปฏิเสธ fallback เว้นแต่เป็น development ชัดเจน |
| RETAIL-SEC-07 | **Low** | Confirmed | License key เก็บ plaintext และการตรวจ license fail-open เมื่อ MBA ไม่ตอบ | `lib/license.ts:52-61,70-107` | DB รั่ว → ได้ key; ระหว่างตรวจไม่ได้ร้านยังเขียนข้อมูลได้ (ออกแบบไว้เพื่อไม่กันร้านผิด) | เข้ารหัส at rest, จำกัดระยะ/ขอบเขต fail-open |
| RETAIL-SEC-08 | **Low** | Confirmed | บอกได้ว่าอีเมลมีอยู่: `/api/register` ตอบ 409 `EMAIL_TAKEN`; login ต่างสถานะ shared email; bcrypt ทำงานเฉพาะเมื่อพบ user | `app/api/register/route.ts:105-110`, `app/api/auth/login/route.ts:38-60`, `lib/tenant-policy.ts` | account enumeration | ตอบ generic + dummy hash ให้เวลานิ่ง |
| RETAIL-SEC-09 | **Low** | Confirmed | นโยบายรหัสผ่านไม่สม่ำเสมอ: สมัคร ≥8 แต่แก้ผู้ใช้ ≥6 | `app/api/register/route.ts:29` vs `app/api/users/[id]/route.ts:14` | รหัสอ่อนกว่าเกณฑ์ | ใช้ ≥8 + policy เดียวกันทุกจุด |
| RETAIL-SEC-10 | **Low** | Confirmed | Public health endpoint เปิดสถานะ DB | `app/api/health/ready/route.ts:6-14` | ข่าวกรอง availability ให้ attacker | ลดรายละเอียดหรือจำกัดสิทธิ์ |

### การควบคุมที่ดี (ตรวจพบหลักฐานจริง)

- **Tenant isolation:** ทุก query ผูก `companyId` จาก session (เช่น `app/api/orders/route.ts` GET/POST ผูก `companyId` จาก guard, `app/api/orders/[id]/route.ts`), `payments/batch` มี cross-tenant guard ชัดเจน, `updateMany` ผูก tenant (`app/api/users/[id]/route.ts`)
- **RBAC:** ทุก API ธุรกิจเรียก `requireRole` (24 route) ยกเว้น public ที่ตั้งใจ (auth, health, images, register); ตรวจ role จาก DB ปัจจุบัน ไม่เชื่อ JWT เก่า (`lib/auth/rbac.ts`) และ session tenant ต้องตรง user row
- **Auth/session:** JWT HS256 ผ่าน `jose` (`lib/auth/session.ts`), cookie `httpOnly` + `sameSite=lax` + `secure` ใน production, password hash ด้วย `bcryptjs` (`lib/auth/password.ts`)
- **Rate limit (อัปเดต):** มี shared rate limit แบบ DB-backed (`lib/shared-rate-limit.ts`, commit `f3a87a5`) และมี in-memory fallback/ของเดิม (`lib/rate-limit.ts`) — แต่ยังมีข้อจำกัดตาม SEC-03
- **Upload hardened (บางส่วน):** allowlist ชนิดไฟล์ + magic bytes + จำกัดขนาด 5MB (`app/api/upload/route.ts`) — แต่ยังค้างเรื่องชื่อไฟล์/tenant namespace ตาม SEC-01
- **Image proxy (บางส่วน):** ตรวจ content-type allowlist + `X-Content-Type-Options: nosniff` (`app/api/images/[...pathname]/route.ts`) — แต่ยังไม่มี auth/tenant scope ตาม SEC-02
- **Session:** JWT HS256, cookie `HttpOnly` + `SameSite=Lax` + `Secure` ใน production (`lib/auth/session.ts:73-79`); production ปฏิเสธ secret อ่อน/สั้น (<32)
- **Passwords:** bcrypt 12 rounds (`lib/auth/password.ts`)
- **Bridge key at rest:** AES-256-GCM + scrypt ต่อ record (`lib/bridge-credential.mjs`)
- **Injection:** ไม่มี `dangerouslySetInnerHTML`/`eval`; SQL ดิบมีเฉพาะ `$queryRaw` แบบ template `SELECT 1`
- **Outbound URLs** มาจาก env (operator ควบคุม) ไม่ได้มาจาก input ผู้ใช้โดยตรง + มี timeout 8s
- **CSRF:** state-changing API เป็น JSON + cookie `SameSite=Lax` ไม่มี token แยก (ยอมรับได้ ณ ระดับนี้)
- **Error handling:** login ตอบข้อความกลาง ๆ ไม่บอกว่าอีเมล/ร้านมีหรือไม่
- **Confirm ก่อนลบ** ทุกจุดใน UI (`confirm()`)

### Limitations

- เป็น static review + dependency audit เท่านั้น ไม่ใช่ penetration test และไม่รับรองว่าแอปปลอดภัยทั้งหมด
- ไม่ได้ตรวจ production deployment, ค่า env จริง, WAF/CDN, หรือทดสอบ rate limit/brute force จริง
- ยังยืนยันไม่ได้: พฤติกรรมจริงของ Vercel Blob content-type กับ payload แปลกปลอม, ผลของ CSP ที่ยังไม่มีใน production, multi-instance rate limit

### รีเทสต์ 2026-12-23 (HEAD `7d94c7e`) — ด้านความปลอดภัย

> ตรวจ diff ของ `f3a87a5` + ทดสอบ rate limit จริงบน DB integration (`mbs-integration-pg`) · ไม่ได้ทดสอบ production

- **RETAIL-SEC-01 Upload → 🟠 แก้เกือบครบ:** ตรวจ magic bytes ของ jpg/png/gif/webp/avif และจำกัดขนาดจาก byte จริง (อ่าน `arrayBuffer`) แล้ว → ปิดช่องสตรีมใหญ่/ไฟล์ปลอมได้ · ที่เหลือ: ชื่อไฟล์ยังใช้ `Math.random` และ blob ยังอยู่ namespace เดียวกันทุก tenant
- **RETAIL-SEC-02 `/api/images` → 🟠 แก้บางส่วน:** เพิ่ม content-type allowlist (png/jpeg/webp/gif/avif) + `nosniff` + `Cache-Control: private` → กันการเสิร์ฟเนื้อหาประเภทอื่น · **ยังไม่มี authentication/tenant authorization** (ใครรู้ pathname ยังเปิดได้) ตามที่ dev ระบุว่าค้าง
- **RETAIL-SEC-03 Login throttle → ✅ แก้แล้ว (มี residual):** ใช้ DB counter ร่วม (`mbs_retail_rate_limits`): per-email 10 ครั้ง/5 นาที, per-IP 30 ครั้ง/5 นาที · ทดสอบยิงรหัสผิดจริง → **429 ที่ครั้งที่ 11** · residual: IP มาจาก `X-Forwarded-For` ที่ client ปลอมได้, limiter fail-open ถ้าตารางไม่มี/DB ล่ม (ยืนยันว่าตารางไม่มีใน `mbs-retail-dev-pg` แต่มีใน `mbs-integration-pg`), ยังไม่มี cleanup แถวเก่า
- **RETAIL-SEC-04..10 → ยังเปิดอยู่:** JWT revoke, CSP, dev secret fallback, license key plaintext/fail-open, email enumeration, password policy, health endpoint (ไม่มี commit ที่แตะไฟล์เหล่านี้)
- `.gitignore` ยังกัน `.env*` (track เฉพาะ `.env.example`) ไม่มีไฟล์ env จริงหลุด git

## 8) Login & Test-data Verification (TEST-DATA-MASTER) — 2026-12-21

> ใช้บัญชีจาก `TEST-DATA-MASTER.md` §4 (Retail U13/U14/U20) และ §1 (ร้าน T01/S04) บน **local Docker DB `mbs-retail-dev-pg`** (disposable) เท่านั้น · ไม่แตะ production · ไม่แก้โค้ด
> หมายเหตุ: บัญชีเหล่านี้ไม่มีอยู่ใน local DB เดิม จึงสร้างให้ตรงตาม master ก่อนทดสอบ

### ผลการล็อกอิน (จริง)

| บัญชี | Role | ร้าน | ผล | เมนูที่เห็น |
|---|---|---|---|---|
| U13 `owner.retail@exc.example.test` | admin | RTCCAAA | ✅ เข้าได้ | ครบ 12: dashboard · pos · products · promotions · stock · reports · users · settings · help · terms · legal · privacy |
| U14 `staff.retail@exc.example.test` | staff | RTCCAAA | ✅ เข้าได้ | 8: dashboard · pos · stock · reports · help · terms · legal · privacy (ไม่มี products/promotions/users/settings ถูกต้องตาม RBAC) |
| U20 `owner.retail.standalone@exu.example.test` | admin | RTUAAAA | ✅ เข้าได้ | ครบ 12 |

### ตรวจสอบข้อมูลในฐานข้อมูล local

| ร้าน | ผู้ใช้ | สินค้า | หมวด | ออเดอร์ | สต็อก (movements) |
|---|---|---|---|---|---|
| `1` ร้านค้าปลีกทดสอบ (legacy local) | 2 | 14 | 4 | 1 | receive 15 (+975), sale 2 (−2) |
| RTCCAAA EXC มินิมาร์ท | 2 | **0** | **0** | **0** | **0** |
| RTUAAAA มินิมาร์ท standalone | 1 | **0** | **0** | **0** | **0** |

**ข้อสรุปข้อมูล:** บัญชี/ร้านเข้าได้ครบ แต่ **ข้อมูลธุรกิจตาม master §6.3 (สินค้า Retail 8 รายการ) และ §13 (โปรโมชัน/ออเดอร์/สต็อก) ยังไม่มีใน local** — ถ้าต้องการให้ทดสอบ POS/สต็อกได้จริงต้อง seed ข้อมูลเหล่านี้เพิ่ม

### ความไม่ตรงกันของ TEST-DATA-MASTER ที่พบ (แก้ใน TEST-DATA-MASTER แล้ว ณ 2026-12-23)

1. **รหัสร้าน 7 ตัวอักษร**: เดิม §1/§4 ของ Retail ใช้ `RTCCAA`, `RTUAAA` (6) แต่ §13 ใช้ `RTCCAAX` (7) และแอปบังคับ `R` + 6 = 7 ตัว (`SHOP_CODE_PATTERN = /^R[A-HJ-NP-Z2-9]{6}$/`, `lib/tenant-policy.ts:40`) → **`TEST-DATA-MASTER.md` แก้แล้ว** ใช้ `RTCCAAX` / `RTUAAAX` (7 ตัว) ครบทุก section ตรงกับโค้ด
2. **SG03**: เดิมระบุรหัสผ่าน `Signup@EX2603` แต่ scenario บอก "รหัสผ่านสั้น/ไม่มีอักขระพิเศษ → ถูกปฏิเสธ" → **`TEST-DATA-MASTER.md:671` แก้แล้ว** ให้ใช้ `Sh0rt!` (สั้นกว่า 8 จริง) ตาม scenario

## 9) สรุปสิ่งที่ Dev ยังไม่ได้แก้ (ณ 2026-12-23 · HEAD `7d94c7e`)

| กลุ่ม | รายการ | สถานะ |
|---|---|---|
| UX | RETAIL-UX-01 Contrast | ✅ ผ่าน (0 failures ทุกหน้าที่ตรวจ) |
| UX | RETAIL-UX-02 Drawer: focus trap / Escape / aria-modal | ✅ ผ่าน (เหลือ scroll lock/inert เป็นข้อสังเกต) |
| UX | RETAIL-UX-04 Touch target <44px | 🟠 บางส่วน — ปุ่ม/input ผ่าน; anchor ทางลัด 20px |
| UX | RETAIL-UX-05 320px: toolbar/แถวปุ่มกว้างเกิน | ⚠️ ยังคงเดิม |
| UX | RETAIL-UX-06 ไม่มี rail 72px ที่ 768px | ⚠️ ยังไม่ยืนยันกับเจ้าของ |
| UX | RETAIL-UX-07 ฟอร์ม staff ใช้ placeholder แทน label | 🟠 บางส่วน (สินค้า+สต็อก movement มี label แล้ว; ฟอร์มอื่นค้าง) |
| UX | RETAIL-UX-08 Contrast เล็กน้อยหน้าแรก | ✅ ผ่าน |
| UX | RETAIL-UX-09 POS ไม่มีขั้นยืนยันก่อนตัดบิล (ชำระแล้วตัดทันที) | ✅ แก้แล้ว 2026-12-23 (มี modal ยืนยัน + คลิกทดสอบจริง) |
| UX | RETAIL-UX-10 หลังชำระไม่มีลิงก์ไปใบเสร็จบนหน้าผลลัพธ์ | ✅ แก้แล้ว 2026-12-23 (มีปุ่มเปิดใบเสร็จ + คลิกทดสอบจริง) |
| กฎหมาย | RETAIL-21-02 `[เบอร์โทร]` ที่ `/legal` | ✅ ลบแล้ว |
| Security | RETAIL-SEC-01 Upload validation (Medium) | 🟠 บางส่วน — magic bytes/ขนาดจริงแล้ว; ชื่อไฟล์ยัง `Math.random` + namespace เดียวทุก tenant |
| Security | RETAIL-SEC-02 `/api/images` public (Medium) | 🟠 บางส่วน — allowlist/nosniff แล้ว; ยังไม่มี tenant auth |
| Security | RETAIL-SEC-03 Login throttle/IP spoof (Medium) | 🟠 บางส่วน — DB limiter ใช้งานได้ (429 ครั้งที่ 11) แต่ยัง fail-open/XFF/ไม่มี cleanup/ตาราง prod ยังไม่ apply |
| Security | RETAIL-SEC-04 Session ไม่มี revocation | ❌ ยังไม่แก้ |
| Security | RETAIL-SEC-05 ไม่มี CSP | ❌ ยังไม่แก้ |
| Security | RETAIL-SEC-06 Dev fallback SESSION_SECRET | ❌ ยังไม่แก้ |
| Security | RETAIL-SEC-07 License key plaintext / fail-open | ❌ ยังไม่แก้ |
| Security | RETAIL-SEC-08 Email enumeration | ❌ ยังไม่แก้ |
| Security | RETAIL-SEC-09 Password policy 6 vs 8 | ❌ ยังไม่แก้ |
| Security | RETAIL-SEC-10 Health endpoint เปิดสถานะ DB | ❌ ยังไม่แก้ |
| ข้อมูล | TEST-DATA-MASTER รหัสร้าน 6 ตัว vs แอป 7 ตัว | ✅ แก้แล้วใน `TEST-DATA-MASTER.md` (2026-12-23) ให้ตรงโค้ด 7 ตัว |
| ข้อมูล | TEST-DATA-MASTER SG03 รหัสผ่านไม่ตรง scenario | ✅ แก้แล้วใน `TEST-DATA-MASTER.md` (2026-12-23) |
| ข้อมูล | สินค้า/โปรโมชัน/ออเดอร์/สต็อกตาม master ยังไม่มีใน local | ⏳ ณ 2026-12-21 local DB ตอนนั้นยังไม่ seed (ต้องยืนยันซ้ำถ้าจะทดสอบ) |

**ที่ Dev แก้แล้ว (รีเทสต์ผ่าน):** sidebar มี Terms/Privacy/Legal/Help ครบ · ข้อมูลนิติบุคคลใน Terms/Privacy/Legal · Help มีช่องทางติดต่อและฟอร์มแจ้งปัญหา · drawer focus trap/Escape · contrast ผ่าน AA ทุกหน้าที่ตรวจ · touch 44px บนจอสัมผัส (ปุ่ม/input) · upload magic bytes · image content allowlist · shared login rate limit (DB) · manifest PWA
**ค้างจริง:** image proxy tenant authorization · JWT revoke · CSP เต็มรูปแบบ · anchor 20px · PWA icons · production `mbs_retail_rate_limits` table (ต้อง TOTP)

## 10) PROMO-01 (โปรโมชันใช้กับ total ของบิล) / CART-OVERSELL-01 (กันตะกร้าเกินสต็อก) — แก้ไขและผลทดสอบ 2026-12-24

### สาเหตุที่พบ (จากการทดสอบมนุษย์)
- **โปรโมชัน:** สร้าง/จัดการโปรโมชันได้ (รายการใน `/staff/promotions`) แต่ **ยอดรวมของตะกร้า ยืนยัน และใบเสร็จยังไม่รวมส่วนลด** (order total = ผลรวมราคาขั้นสินค้า) → โปรโมชันเป็นแค่รายการ ไม่มีผลต่อยอดขาย
- **ตะกร้า:** กด `+` ของรายการในตะกร้าได้จนกว่าจะเกิน on-hand (เช่น สต็อกจริง 4 ขวด แต่ qty ขยายไป 5+) — backend บล็อกตอน checkout ด้วย error "สต็อก...ไม่เพียงพอ" แต่พนักงานต้องย้อนกลับแก้ตะกร้าหน้าเคาน์เตอร์ (ประสบการณ์ไม่ใช่มืออาชีพ)

### การแก้ไข (Retail repo)
- `lib/promotions.ts` (ใหม่): pure `computePromotion(subtotalCents, promos)` — เอาโปรโมชันที่ช่วงวันถูกต้องมาเลือกโปรโมชันที่ให้ออกด้วยมากที่สุด (percent → ตีราคาจำนวนรวม; amount → ลดจำนวนเงินลงจากยอดรวม) คำนวณเป็น integer cents
- `lib/promotions-server.ts` (ใหม่): `findApplicablePromotions(companyId)` — โปรโมชันที่ `active = true` และช่วงวันถูกต้อง
- `app/api/promotions/active/route.ts` (ใหม่): staff-readable (staff/admin) list ของโปรโมชันที่ใช้ได้ตอนนี้ (POS ใช้ดู; การจัดการเพิ่ม/แก้ไข/ลบยัง admin-only ที่ `/api/promotions`)
- `app/api/orders/route.ts`: หลังรวม subtotal จากรายการแล้วห้ามโปรโมชัน → total ของออเดอร์ = subtotal − ส่วนลด (best single promo)
- `app/staff/pos/page.tsx`: โหลด `/api/promotions/active`; แสดง "ส่วนลดโปรโมชัน ..." ก่อน "รวม" และใน modal ยืนยัน; รวม/ยอดยืนยันใช้ total หลังห้าม (ต้องตรงกับ order total จาก server)
- `app/staff/promotions/page.tsx`: แก้ข้อความ intro ที่เดิมบอก "ยังไม่ผูกคำนวณยอดขายอัตโนมัติ"
- กันตะกร้าเกินสต็อก: ปุ่ม `+` ของตะกร้า (แถวตะกร้า) ตรวจกับ on-hand ของสินค้าที่ `trackStock`; ถ้า `qty + 1 > onHand` จะแสดงข้อความ `"X" ไม่เพียงพอ (มี Y <หน่วย>)` และไม่เพิ่ม

### ผลทดสอบ (คลิก/กรอกจริง, local 3106, U13 admin, ร้าน RTCCAAX)
- สร้างโปรโมชัน "โปรโมชันทดสอบ" (percent 10, ใช้งาน) ผ่าน `/staff/promotions` ด้วยการกรอกจริง — `human-promotion-list.png`
- POS: เพิ่ม "กาแฟกระป๋อง" (ราคา 20.00) → ตะกร้าแสดง "ส่วนลดโปรโมชัน "โปรโมชันทดสอบ" - ฿2.00" และรวม ฿18.00 (ไม่ใช่ ฿20.00) — `human-pos-promo-cart.png`
- Modal ยืนยัน: แสดงส่วนลดและ total 18.00 — `human-pos-promo-confirm.png`
- ชำระเงิน (เงินสด) → ใบเสร็จ total ฿18.00 (รายการยังรวม ฿20.00) — `human-promo-receipt.png`; ตรวจ DB: order total = 18.00, รายการ sum = 20.00
- ชำระด้วยบัตร (สินค้า ฿50.00) → ใบเสร็จแสดงวิธีชำระ "บัตร", total ฿45.00 (ส่วนลด ฿5.00) — `human-receipt-card.png`
- ตะกร้าเกินสต็อก: เพิ่ม "กาแฟกระป๋อง (แก้ไข)" (on-hand 4 ขวด) กด `+` จนถึง 4 → กด `+` อีกครั้ง → แสดง `"กาแฟกระป๋อง (แก้ไข)" ไม่เพียงพอ (มี 4 ขวด)` จำนวนยังคง 4 — `human-oversell-blocked.png`
- ทดสอบ viewport 320/390/768/1280 บน `/staff/pos` (พร้อมตะกร้า) ไม่พบ horizontal overflow
