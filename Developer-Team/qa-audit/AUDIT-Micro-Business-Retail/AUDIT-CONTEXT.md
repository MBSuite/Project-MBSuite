# Audit Context — Micro-Business-Retail (อัปเดตเอกสารให้ตรง 2026-12-26)

> ใช้เป็นบริบทตั้งต้นเวลาสานงาน audit ต่อ (ห้ามเดา: ยืนยันสถานะล่าสุดด้วยการคลิก/ทดสอบทุกครั้ง)
> อัปเดตล่าสุดในเอกสารนี้: 2026-12-26 (จัดให้ตรงกับสถานะโค้ด+หลักฐานที่มี) · รีวิวคลิกจริงล่าสุด: 2026-12-24 (local dev) / 2026-12-23 (local dev)

## ระบบ
- แอป: Micro-Business-Retail (โมดูลค้าปลีก/มินิมาร์ท) — repo `00-PRODUCTS/Micro-Business-Retail`
- URL: https://micro-business-retail.vercel.app (deployed) · local dev `http://localhost:3106` (DB `mbs_master_test` @ 127.0.0.1:54329)
- บัญชีทดสอบ master (TEST-DATA-MASTER): U13 `owner.retail@exc.example.test` / `Test@EX2613` / shop `RTCCAAX` (admin), U14 staff (`RTCCAAX`), U20 standalone (`RTUAAAX`)
- สถานะโค้ดที่ตรวจเทียบ (local repo): HEAD `448e760` (`docs(agents): align with root MBSuite register/license policy`, 2026-12-23) · route จริง 16 หน้า (`app/**/page.tsx`) ตรง sitemap

## รีวิวล่าสุด 2026-12-23 (คลิกจริง/กรอกจริง)
- วิธี: Playwright browser จริง (Chromium headless) 390x844 · local `http://localhost:3106` (DB `mbs_master_test`)
- ล็อกอินบัญชี master (TEST-DATA-MASTER): U13 `owner.retail@exc.example.test`/RTCCAAX (admin) ✅, U14 `staff.retail@exc.example.test`/RTCCAAX (staff) ✅, U20 `owner.retail.standalone@exu.example.test`/RTUAAAX (admin) ✅ — รหัสร้านตรง ล็อกอินผ่านทั้ง 3
- เปิดทุกหน้า public+staff+receipt (16 route) โดย U13: ✅ ไม่พบ 404/error
- คลิก/กรอกจริง: เปิดฟอร์มเพิ่มสินค้า (กรอก+ยกเลิก), เปิดฟอร์มโปรโมชัน (เปิด+ยกเลิก), เปิดฟอร์มบันทึกสต็อก (เปิด+ยกเลิก), POS เลือกสินค้าเข้าตะกร้า+ชำระเงิน (ขายสำเร็จ สต็อกตัด), เปิดใบเสร็จจากรายงาน, สลับแท็บตั้งค่า 3 แท็บ ✅
- Flow เพิ่มเติมที่ทำได้จริงก่อนหน้า (session เดียวกัน): สมัครร้านใหม่ → ล็อกอิน → เพิ่มหมวด/สินค้า/รับสต็อก/ขาย POS/ออกใบเสร็จ ✅
- หลักฐานภาพ: `screenshots/*.png` (ดู `Micro-Business-Retail-SITEMAP.md`)

## รีเทสต์ 2026-12-24 (หลังอัปเดตข้อมูล/DB)
- 21/21 ข้อผ่าน: public 7 หน้า 200 · ล็อกอิน U13/U14/U20 ผ่าน · anchor 44px · label ฟอร์มสินค้า/สต็อกครบ · เพิ่มสินค้าจริงสำเร็จ · POS modal ยืนยัน + ปุ่มเปิดใบเสร็จทำงาน · เปิดใบเสร็จจากรายงานได้ · แท็บตั้งค่า 3 แท็บ
- ตรวจ DB `mbs_master_test`: ledger สต็อกไม่มียอดติดลบ
- หลักฐาน: `screenshots/retest-*.png`

## ปัญหาที่พบ (สถานะล่าสุด)

| ID | ระดับ | รายการ | สถานะ | หลักฐาน |
|---|---|---|---|---|
| RETAIL-UX-09 | 🟠 | กด "ชำระเงิน" แล้วตัดบิลทันที ไม่มีขั้นยืนยัน/แสดงยอดรับเงินก่อนตัดบิล (เสี่ยงกดพลาด) | ✅ แก้แล้ว 2026-12-23 (modal ยืนยันก่อนตัดบิล, คลิกจริงผ่าน) | `screenshots/fix-pos-confirm-modal.png` |
| RETAIL-UX-10 | 🟠 | หลังชำระสำเร็จไม่มีลิงก์/ปุ่มไปใบเสร็จบนหน้าผลลัพธ์ ต้องไปหน้า Reports แล้วกดลิงก์ใบเสร็จ | ✅ แก้แล้ว 2026-12-23 (ปุ่มเปิดใบเสร็จหลังชำระ, คลิกจริงผ่าน) | `screenshots/fix-pos-after-pay-receipt-link.png` |
| RETAIL-UX-04 | S3 | anchor ทางลัด dashboard 4 จุดสูง 20px (<24px, ไม่อยู่ใน prose) | ✅ แก้แล้ว 2026-12-23 (min-h 44px, วัดจริง 44px) | `screenshots/fix-dashboard-anchors.png` |
| RETAIL-UX-05 | S3 | 320px internal scroll ใน toolbar/แถวปุ่ม | ค้างเดิม | รอบ 2026-12-21 |
| RETAIL-CART-OVERSELL-01 | 🟠 | ตะกร้า: กด `+` ของตะกร้าได้จนกว่าจะเกิน on-hand (backend block ทีหลัง) | ✅ แก้แล้ว 2026-12-24 (กด + ถูกต้องไม่เพิ่ม + แสดงข้อความ "ไม่เพียงพอ") | `screenshots/human-oversell-blocked.png` |
| RETAIL-UX-06 | S3 | ไม่มี rail 72px ที่ 768px | ค้างเดิม (ยังไม่ยืนยันกับเจ้าของ) | — |
| RETAIL-UX-07 | S3 | ฟอร์ม staff ใช้ placeholder แทน label หลายช่อง | 🟠 บางส่วน (เพิ่ม label ฟอร์มสินค้า+stock movement; ฟอร์มอื่นค้าง) | `screenshots/fix-products-form-labels.png` |
| RETAIL-PROMO-01 | 🟠 | โปรโมชันถูกสร้างได้แต่ไม่นำส่วนลดลงยอดรวมของบิล (ตะกร้า/ยืนยัน/ใบเสร็จยังแสดง total = sum ราคาขั้นสินค้า) | ✅ แก้แล้ว 2026-12-24 (server คำนวณ total ของออเดอร์ + แสดง "ส่วนลดโปรโมชัน" ใน POS/modal/ใบเสร็จ) | `screenshots/human-pos-promo-cart.png`, `screenshots/human-pos-promo-confirm.png`, `screenshots/human-promo-receipt.png` |
| RETAIL-SEC-01 | Medium | upload: magic bytes + size จริงแล้ว แต่ชื่อไฟล์ยัง `Math.random` และ blob namespace เดียวทุก tenant | บางส่วน | โค้ด `app/api/upload/route.ts` |
| RETAIL-SEC-02 | Medium | `/api/images`: มี content-type allowlist+nosniff แล้ว แต่ยังไม่มี tenant auth | บางส่วน | โค้ด `app/api/images/[...pathname]/route.ts` |
| RETAIL-SEC-03 | Medium | login rate limit DB-backed (`f3a87a5`) ใช้งานได้ แต่ fail-open ถ้าตารางไม่มี/DB ล่ม, IP จาก `X-Forwarded-For`, ไม่มี cleanup, ตาราง `mbs_retail_rate_limits` ยังไม่ apply production | บางส่วน | โค้ด `lib/shared-rate-limit.ts` |
| RETAIL-SEC-04..10 | Low | JWT revoke/CSP/dev secret fallback/license key plaintext+fail-open/email enumeration/password policy 6vs8/health endpoint | เปิด | ตรวจ source 2026-12-21 |

## สิ่งที่ผ่าน/แก้แล้ว (ยืนยันจากโค้ด+หลักฐาน)
- contrast AA ผ่าน (0 failures ที่ 390px, `7800159`/`7d94c7e`)
- drawer focus trap/Escape/aria (`0599a31`) — เหลือ scroll lock/inert
- touch target ปุ่ม/input ≥44px บนจอสัมผัส (`0599a31`/`b929bf0`)
- legal/help: ข้อมูลนิติบุคคลจริง, ไม่มี `[เบอร์โทร]` (`0599a31`), ฟอร์มแจ้งปัญหา
- Terms/Privacy/Help อยู่ใน sidebar ครบ
- POS: modal ยืนยันก่อนชำระ (`8e5a9cd`/หลักฐานรีวิว 2026-12-23) + ปุ่มเปิดใบเสร็จหลังชำระ (`8e5a9cd`)
- Dashboard: anchor ทางลัด min-h 44px (`8e5a9cd`)
- โปรโมชันคำนวณลดยอดจริง + กันกดเกิน on-hand ในตะกร้า (`51a00c1`) — ยืนยันคลิกจริง 2026-12-24
- security: shared login rate limit (DB), upload magic bytes, image content-type allowlist+nosniff (`f3a87a5`)

## ข้อจำกัดการตรวจ
- รีวิวส่วนใหญ่ทำบน local dev (ไม่ใช่ production deployed) — ยังไม่ถือว่าผ่านบน production จนกว่าคลิกยืนยันบน deployed
- ไม่ได้วัด Lighthouse/CWV/screen reader/zoom 200% จริง
- production หลังรีเซ็ตไม่มีข้อมูล — ตามข้อมูลจาก dev/owner ยังไม่ได้วัดเอง
- เอกสารนี้สรุปจากหลักฐานที่มีในโฟลเดอร์ + ตรวจเทียบโค้ดจริง (static) เมื่อ 2026-12-26 ไม่ใช่การรีเทสต์คลิกใหม่ทุก flow

## ไฟล์อ้างอิง
- `Micro-Business-Retail-SITEMAP.md` (รายละเอียด+ลิงก์ภาพ)
- `screenshots/` (ภาพหลักฐานรีวิว 2026-12-23/2026-12-24)

## รอบพิจารณาเพิ่มเติม 2026-12-24 (PROMO-01 / CART-OVERSELL-01 / สร้างผู้ใช้)

- **สร้างผู้ใช้พนักงาน (re-check):** ร้าน RTCCAAX มี seat limit 2/2 (เจ้าของ+พนักงานขาย = 2 บัญชี) ดังนั้นเพิ่มผู้ใช้ถูกปปกใช้งานด้วย `SEAT_LIMIT` 403 (ถูกต้องตาม design) แต่บนร้าน standalone U20 (`owner.retail.standalone@exu.example.test`) กรอกฟอร์ม "เพิ่มพนักงาน" จริง (ชื่อ/อีเมล/รหัสผ่าน) → POST /api/users **201**, พนักงานแสดงในรายการหน้า `/staff/users` และมี row ใน DB (`human-user-form-filled3.png`, `human-user-after-add2.png`)
- **โปรโมชัน (PROMO-01) แก้แล้ว:** สร้างโปรโมชัน "โปรโมชันทดสอบ" (percent 10) ผ่าน `/staff/promotions` → POS แสดง "ส่วนลดโปรโมชัน" และรวม ฿18.00 (จากสินค้า ฿20.00) → ชำระเงิน (เงินสด/บัตร) → ใบเสร็จ total ฿18.00 (รายการยังรวม ฿20.00) (`human-pos-promo-cart.png`, `human-pos-promo-confirm.png`, `human-promo-receipt.png`, `human-receipt-card.png`)
- **กันตะกร้าเกินสต็อก (CART-OVERSELL-01) แก้แล้ว:** กด `+` ของตะกร้าผ่าน on-hand แล้วแสดง `"... ไม่เพียงพอ (มี 4 ขวด)` จำนวณยังคงที่ on-hand (`human-oversell-blocked.png`)
- **ปิดข้อสังเกตยอดรายงาน (2026-12-24):** เปิด `/staff/reports` (browser จริง, login RTCCAAX) ช่วง 2026-12-24 พบ **ยอดขายรวม ฿228.00 / 6 บิล** ตรงกับ DB (`mbs_retail_payments` 6 รายการรวม 228.00 ในช่วง Bangkok day 00:00:00+07–23:59:59.999+07; รวมรายการ 01:36+07 ที่เป็น 2026-12-23 18:36:03Z ด้วย — ถูกต้องตาม timezone). ตัวเลขก่อนหน้าที่เห็น 183.00/178.00 เป็นภาพก่อนชำระบิลการ์ดใบสุดท้าย (45.00) + การบวกมือพลาด (ขาด 50.00) ไม่ใช่บั๊ก (`human-reports-2026-12-24-recheck.png`)
- ทดสอบ overflow viewport 320/390/768/1280 บน `/staff/pos` (พร้อมตะกร้า): ไม่พบ horizontal overflow
- รายละเอียด: `Micro-Business-Retail-SITEMAP.md` §10
