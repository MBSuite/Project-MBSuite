# Audit Context — Micro-Business-Rental

> บริบทตั้งต้นสำหรับสานงาน audit ต่อ · ปรับปรุงล่าสุด 2026-12-23
> ห้ามเดา: ทุกสถานะด้านล่างยืนยันด้วยโค้ด/production ณ วันที่ระบุ ถ้าจะใช้ต่อให้ตรวจซ้ำก่อน

## ระบบ
- แอป: Micro-Business-Rental (โมดูลธุรกิจให้เช่า) — repo `Micro-Business-Rental`
- URL: https://micro-business-rental.vercel.app
- สภาพแวดล้อม: production (Vercel) + local dev
- บัญชีทดสอบ: `admin@menu.local` ร้าน `1` (dev) · master U11/U12 มีอยู่ใน disposable/master DB เท่านั้น (production = 401) — *รอบนี้ยังไม่ได้ทดสอบ login ด้วยบัญชีจริง*

## ขอบเขตที่ตรวจแล้ว
15 route patterns · mobile 390/320 ทุกหน้า · UX acceptance (WCAG 2.2 AA) · security source review · contrast วัดจากสีที่ render จริง

## สถานะ findings ล่าสุด (Rental)

| ID | เรื่อง | สถานะ | หลักฐาน |
|---|---|---|---|
| RENTAL-21-01 | Terms/Privacy/Help ใน sidebar | ✅ | sidebar มี terms, legal, privacy, help |
| RENTAL-21-03 | ชื่อแบรนด์ | ✅ | production เป็น `Rental Suite / MBSuite` ไม่มี FIELDNOTE |
| RENTAL-21-04 | `/staff/login` ซ้อนใน StaffShell | ✅ | เปลี่ยนเป็น `redirect("/login")` |
| RENTAL-21-05 | `/legal` ใน sidebar | ✅ | NAV มี `/legal` |
| RENTAL-21-06 | Touch target | 🟡 | ปุ่ม/input/ลิงก์ nav ≥44px บน `pointer: coarse`; ตัวควบคุมเล็กอื่นผ่าน AA 24px |
| RENTAL-21-07 | Safe area | ✅ | fixed top bar + drawer ใช้ `env(safe-area-inset-*)` (`0183f32`) |
| RENTAL-21-08 | Contrast | 🟡 | โค้ดปรับสีเข้มขึ้นแล้ว (`d2dba50`, `7c2436b` → `emerald-700`, `neutral-600`, `#66604f`) · **ยังไม่ได้วัด contrast จาก render ซ้ำรอบนี้** |
| RENTAL-21-09 | Focus indicator | ✅ | two-tone ring `0 0 0 2px #fff, 0 0 0 4px #111827` (`a006bd7`) |
| RENTAL-21-10 | EN labels | ✅ | dashboard แปลเป็นไทย (`a006bd7`) |
| Drawer focus | focus trap / Escape / restore | ✅ | `fb361a0` |
| PWA | manifest + icons 192/512 | ✅ | production manifest 200 และ icon ทั้งสอง 200 (PNG 192×192, 512×512) |
| SEC-01 | Image proxy ต้องมี auth + tenant scope | ✅ | production `/api/images/test.png` ไม่มี cookie → 401 · `0e176e9` |
| SEC-02 | CSP เต็มรูปแบบ (script-src) | ✅ | production header มี `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'` และสคริปต์มี nonce (`01013cb`) |
| SEC-03 | Login rate limit แบบ shared | ✅ code | DB-backed `lib/shared-rate-limit.ts` (`bd99c19`) · production table: เอกสารระบุว่า apply แล้ว แต่ยังไม่ได้ตรวจอิสระ · dev DB `mbs-rental-dev-pg:54334` มีตาราง `mbs_rental_rate_limits` จริง |
| SEC-04 | JWT revoke | 🟡 | logout bump `token_version` และ RBAC เทียบกับ DB (`fe30c08`) · **เปลี่ยนรหัสผ่านยังไม่ bump** · production column: เอกสารระบุว่า apply แล้ว แต่ยังไม่ได้ตรวจอิสระ · **dev DB `mbs-rental-dev-pg:54334` ไม่มีคอลัมน์ `token_version`** → ต้องตรวจ production DB ก่อนเชื่อ |
| SEC-05 | Register/login email enumeration | ❌ | `/api/register` ตอบ `EMAIL_TAKEN`; ต้องมี flow ยืนยันอีเมลก่อนจึงปิดได้ |

## ประวัติ CSP nonce (ย่อ)
พยายามทำ nonce CSP หลายรอบ: รอบแรก production build ไม่ใส่ nonce ให้ inline bootstrap → revert (`d464275`) · สาเหตุจริงคือหน้า static ถูก prerender ตอน build จึงไม่มี CSP request header · แก้โดยบังคับ dynamic render ที่ root layout + ตั้ง CSP ทั้ง request/response (`01013cb`) → ยืนยันบน production ว่า script มี nonce ครบและแอปโหลดได้

## รีวิวจริงเพิ่มเติม (2026-12-23)
- ลบภาพเก่าและถ่ายใหม่ทั้งชุดบน local dev (`localhost:3108`, HEAD `32a0075`, dev DB `mbs-rental-dev-pg:54334`) ด้วย Playwright+Chromium (คลิก/กรอกจริง): สมัครร้าน `R86EJWH` → ล็อกอิน → เปิดทุกหน้า staff → สร้าง asset/contract/rent/maintenance จริง
- หลักฐานใหม่: `screenshots/` (15), `screenshots-mobile/` (16), `screenshots-live/` (12) — ชื่อไฟล์ตรงกับที่ `Micro-Business-Rental-SITEMAP.md` อ้าง
- ปัญหาที่พบจากรันจริง: console error `eval() is not supported...` ทุกหน้า `/staff/*` บน dev mode (CSP nonce ไม่อนุญาต unsafe-eval ใน dev) → Next dev overlay; ฟอร์มสัญญาไม่มีช่องเบอร์โทร/เงินมัดจำ (ยืนยัน DOM)

## ข้อจำกัดการตรวจ
- รอบ 2026-12-23 ตัดสินสถานะจาก **โค้ด HEAD `32a0075`** เป็นหลัก (ไฟล์+บรรทัด) ไม่ได้ใช้ production/DB เป็นตัวตัดสินรอบนี้
- ไม่ได้ทดสอบ production ด้วยบัญชีจริง (master U11 = 401 ตามเอกสารเดิม) จึงยืนยันพฤติกรรมหลัง logout บน production ไม่ได้
- ไม่ได้อ่านค่า secret และไม่ได้เข้าถึง Vercel/Neon dashboard
- Migration ของ production (`token_version`, rate-limit table) เชื่อตามเอกสารที่บันทึกไว้ ไม่ได้ตรวจ DB โดยตรง · ที่ตรวจได้คือ dev DB: มี `mbs_rental_rate_limits` แต่ไม่มี `token_version`
- Contrast (`RENTAL-21-08`), touch target บนอุปกรณ์จริง และ PWA บนเครื่องจริง ยังไม่ได้ตรวจยืนยัน
- Retail เป็นแอปแยก: ตรวจ contrast ที่ HEAD `7d94c7e` = 0 จุด ทั้ง 15 หน้า (ยังไม่ได้ทำ full UX acceptance) — เป็นหมายเหตุข้ามโมดูล ไม่ใช่ผลตรวจ Rental รอบนี้

## ไฟล์อ้างอิง
`Micro-Business-Rental-SITEMAP.md` (ไฟล์เดียวกันในโฟลเดอร์นี้) · `RENTAL-SITEMAP-FIXES-2026-12-21.md`
