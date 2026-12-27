# Audit Context — Micro-Business-Service

> อัปเดต 2026-12-21 · ใช้เป็นบริบทส่งต่อให้ session/agent อื่นที่ทำ audit ต่อ
> เอกสารหลัก: [`Micro-Business-Service-SITEMAP.md`](Micro-Business-Service-SITEMAP.md) · [`Micro-Business-Service-MOBILE-AUDIT.md`](Micro-Business-Service-MOBILE-AUDIT.md) · [`Micro-Business-Service-SECURITY-REVIEW.md`](Micro-Business-Service-SECURITY-REVIEW.md)

## Phase A / S1–S5 (Policy v1.0) — 2026-12-27

- Phase A: จัดทำ Gap Report เทียบ Policy v1.0: `GAP-REPORT-POLICY-v1.0-2026-12-27.md` (Docs-Only)
- S1–S5 (local, commit `08fefa9` ใน service repo): เพิ่ม `lib/shop-mode.ts`, gate outbox/sync เฉพาะ Franchise, Settings UI แสดงโหมด/รหัสร้าน/คำเตือน Link Code≠License/การ์ดส่งข้อมูล, retry/backoff 30s→2m→5m→15m cap หยุดหลัง 10 ครั้ง, UAT local Docker+mock hub ผ่าน (screenshots ใน `screenshots/uat-s1-s5-2026-12-27/`)
- ปิด GAP-SVC-SYNC-01 ระดับโค้ด local (ยังไม่ push/deploy)

## Drift Report (Code vs Doc) — 2026-12-26 (อัปเดตเอกสาร)

- โค้ดอ้างอิง: `00-PRODUCTS/Micro-Business-Service` (git repo แยก) HEAD `ea93d42` (2026-12-26). Docs อ้างอิง: MBSuite repo commit ล่าสุดขณะตรวจ `df7eb0c`.
- **SVC-M-09:** เอกสารเดิมระบุแก้ในโค้ดแล้ว แต่ `components/staff/shell.tsx` ยังมี `text-xs` 3 จุด (lines ~80,95,97) → ยังไม่แก้ในโค้ดจริง.
- **SVC-M-02:** โค้ดมี `tabIndex={0} role="region" aria-label` ที่ bookings/contracts แล้ว; เอกสารบางส่วนเคยเขียนว่าไม่มี → ขัดกันเอง.
- **PWA/theme-color/safe-area:** โค้ดมี manifest/themeColor/viewportFit/safe-area/text-wrap/dvh/reduced-motion แล้ว; ข้อความ "ยังไม่มี/ขาด meta theme-color" บางจุดในเอกสารเดิมไม่ตรงโค้ด.
- **CSP / /api/auth/me no-store / DB-backed rate limit / shopCode required / acceptTerms:** โค้ดมีแล้ว; deployed เคยยืนยันบางส่วนรอบ 2026-12-25 แต่รอบนี้ไม่ได้รีเทส.
- **Commit hash ปะปน repo:** บาง hash (`fa2ce0e`, `9eb5868` ฯลฯ) ไม่พบใน service repo log ปัจจุบัน — ต้องระบุ repo ให้ชัดเมื่ออ้างอิง.

## 1. เป้าหมายและกติกา

- แอป: `00-PRODUCTS/Micro-Business-Service` (Next.js 16.4 App Router, Prisma 7 + Postgres, Node 26)
- Deployed: https://micro-business-service.vercel.app
- สถานะงาน: **audit + เอกสารเท่านั้น** — ห้ามแก้โค้ดเว็บ `00-PRODUCTS/...` เว้นเจ้าของสั่งชัดเจน
- ใช้ของ **deployed** เป็นหลัก (ของในเครื่องไม่นับจนกว่าจะ deploy)
- ข้อมูล MBSuite ทั้งหมดเป็น **ข้อมูลทดสอบ 100%** ลบ/แก้/สร้างซ้ำได้
- งานทำลายระบบ/มีผลภายนอก (push, deploy, prod DB, login ระบบนอก) ต้องมีคำสั่งเจ้าของ + TOTP
- ตรวจ UX ต้องคลิกจริง ไม่เดา

## 2. โครงเว็บ

- **14 หน้า** (`app/**/page.tsx`):
  - หน้าหลัก/สาธารณะ: `/`
  - Staff 7: `/staff/dashboard`, `/staff/bookings`, `/staff/contracts`, `/staff/reminders`, `/staff/products`, `/staff/users`, `/staff/settings`
  - Legal & Support 4: `/terms`, `/privacy`, `/legal`, `/help`
  - Auth/Public: `/login`, `/register`
- **29 API routes** ใต้ `app/api/**` (auth, bookings, contracts, categories, products, users, settings, upload, images, core-link, bridge-sync, register, support, health) — `find app/api -name route.ts` = 29 ณ CODE HEAD `bb398c0`
- Tenant model: 1 ร้าน = 1 company · รหัสร้าน `R` + 6 ตัว · role ในระบบนี้มีแค่ `admin` · staff ต้องล็อกอินก่อน

## 3. บัญชีที่ใช้ทดสอบ (ไม่มีรหัสผ่านในเอกสารนี้)

| บัญชี | แหล่ง | สถานะบน deployed |
|---|---|---|
| U18 `owner.service@...` | `TEST-DATA-MASTER.md` ข้อ 4 | ❌ ล็อกอินไม่ได้ — อยู่ในชุดข้อมูล/local แต่ไม่พบใน DB deployed |
| QA Owner เดิม | `Developer-Team/README.md` ชุดเก่า | ⚠️ ยังใช้ได้บาง session แต่ถูกยกเลิกในชุดข้อมูลใหม่ |
| ร้านทดสอบ **`R57D3F8`** | สร้างผ่าน `/api/register` 2026-12-21 | ✅ ล็อกอินผ่าน ใช้เก็บหลักฐานรอบล่าสุด |

- **สมัครผ่านหน้า `/register`:** โค้ด HEAD ส่ง `acceptTerms` แล้ว (`app/register/page.tsx:44`, commit `fa2ce0e`) → สมัครได้; **แต่ `AGENTS.md` ของแอประบุ self-registration เป็น "drift under review, not product design"** (เจ้าของวางทิศทางให้ Core/head office สร้างสาขา + ออก key) จึงไม่ใช่ Blocker ที่ต้องรักษาความสามารถนี้ไว้ แต่เป็นจุดที่รอทบทวน/ลบออก
- สมัครผ่าน API `/api/register` (JSON + `acceptTerms: true`): ✅ `201`

## 4. ผล audit 3 ด้าน (อัปเดตเอกสาร 2026-12-26 — code truth + รอบ deployed ก่อนหน้า)

| ด้าน | ผล |
|---|---|
| Sitemap | ✅ ครบ 14 route + 29 API routes (ยืนยันโค้ด 2026-12-26) · รูปหลักฐานชุดเดิมมีใน `screenshots/` |
| Mobile / Modern Web Guidance @ 320 · 390 · 1440 | ผ่านมีเงื่อนไข (อ้างอิงรอบ 2026-12-23/25) — โค้ดมี manifest/theme-color/viewport-fit/dvh/reduced-motion/text-wrap/safe-area/table a11y/drawer ESC แล้ว; **ยังค้างโค้ดจริง** SVC-M-09 (`text-xs` ใน shell) และต้องรีเทส deployed สำหรับ tap target/SVC-M-02/SVC-M-05 |
| Security (static + live headers) | ไม่พบ Critical/High (static review) · โค้ดมี CSP, `/api/auth/me` no-store, DB-backed rate limit แล้ว (deployed เคยยืนยันบางส่วน 2026-12-25; ไม่ได้รีเทสรอบนี้) · ค้างตามนโยบาย: email verification/reset + session revoke (**พี่ฆังสั่งรอ**) |

## 5. สถานะการแก้ไข (รีเทสต์ 2026-12-21) — HISTORICAL (ก่อน `fa2ce0e` · ถูกแทนที่ด้วยหัวข้อท้ายไฟล์)

### ✅ แก้แล้ว (ยืนยันบน deployed)
- Terms/Privacy/Help อยู่ใน staff sidebar ครบ 3 (commit แอป `9eb5868`)
- Placeholder ใน `/terms`, `/privacy`, `/legal` ถูกกรอกจริงแล้ว

### ❌ ยังไม่แก้ (9 กลุ่ม) — สถานะ ณ 2026-12-21 ก่อน `fa2ce0e` (ดูสถานะล่าสุดท้ายไฟล์)
1. **สมัครผ่านหน้า `/register` ไม่ได้ (Blocker ใหม่)** — SERVICE-21-05
2. หน้า staff โหลดช้าหลายวินาที
3. เป้ากดเล็กกว่า 44px (เมนู 40×40, ปิด 36×36, ปุ่มหลัก 34–38, แท็บ 32–34)
4. ตาราง `overflow-x-auto` ไม่มี `tabindex`/`role="region"`/ชื่อ
5. Drawer ไม่ปิดด้วย ESC
6. ไม่มี PWA manifest / theme-color / ไอคอนติดตั้ง
7. Safe-area · `dvh` · reduced-motion · `text-wrap`
8. Security Medium: ไม่มี CSP · register rate limit เป็น in-memory · ไม่มี email verification/reset
9. Security Low: session revocation · CSRF/Origin · API cache-control · bridge key ใช้ `SESSION_SECRET` ร่วม · ฟิลด์ข้อความไม่จำกัดความยาว

## 6. สิ่งที่ตรวจแล้วแข็งแรง (Security)

- ทุก API ธุรกิจใช้ `requireRole()` และ tenant มาจาก session
- query มี `companyId` ทุกจุด · parameterized SQL ทั้งหมด · ไม่มี `dangerouslySetInnerHTML`
- อัปโหลดไฟล์ตรวจ magic bytes + 5 MB + private blob · เสิร์ฟรูปเฉพาะที่เป็นของร้าน
- bcrypt 12 rounds · login throttle shared DB · generic auth error · cookie httpOnly/secure(prod)/Lax
- headers ถูกส่งจริง: nosniff, X-Frame-Options DENY, HSTS, Referrer-Policy, Permissions-Policy
- ไม่มี secret ใน git · bridge key เข้ารหัส at-rest (scrypt + AES-256-GCM)

## 7. ข้อจำกัด / ยังไม่ได้ตรวจ

- pentest หรือ dynamic exploit บน production
- Safari/iOS จริง · screen reader · zoom 200% · contrast จริง
- ตารางข้อมูลจริงบนมือถือ (headless ข้อมูลยังไม่ขึ้นตอนวัด — ตรวจจากโค้ด)
- X-Forwarded-For spoofing บน Vercel · CSP/CSRF แบบยิงทดสอบ
- MBS Core / Admin และโมดูลอื่น (นอกขอบเขต)

## 8. หลักฐาน

- ภาพหลักฐาน (ชุดใหม่ 2026-12-23, ภาพเก่าถูกลบแล้ว): `screenshots/` — ครอบคลุม 14 route + flow สมัคร/ล็อกอิน/กรอกข้อมูล/booking/settings/mobile drawer
- ร้านทดสอบที่ใช้รอบล่าสุด (ข้อมูลทดสอบ 100%): `R4WVE83` / `qa.final.438279@test.mbsuite.local` (สมัครผ่าน UI จริง)
- Docs commits (ของแอป): `bb398c0` (ล่าสุด) · `fa2ce0e` · `e111f68` · `9eb5868` · `5032d0c` (หมายเหตุ: hash `4d75d13`/`6cd29cc`/`7e0b3b2` ที่เคยอ้างถึง **ไม่มีใน git log ของ repo แอปนี้**)
- Repo แอป: branch `master`, **working tree ไม่สะอาด** ณ 2026-12-23: `## master...origin/master [ahead 1]` + ` D docs/AUDIT-CONTEXT.md`

## อัปเดตโดย DEV (2026-12-21)
- `/help` มีฟอร์ม support → `/api/support/message` → Core `/api/support/inapp` (ticket `SUP-xxxxx`) · ทดสอบ HTTP ปลายทางแล้ว
- sidebar staff มี Terms/Privacy/Help/Legal ครบ (`9eb5868`)
- Bridge `service.contract.paid` E2E ผ่าน (`INV001`-`INV006`)
- ค้าง: image proxy tenant auth, shared rate limit, JWT revoke, contrast

## ตรวจซ้ำโดย QA (2026-12-23) — รอบกลาง HISTORICAL (HEAD `8ea8f67`, ก่อน `fa2ce0e`)

> ตรวจจาก deployed https://micro-business-service.vercel.app + โค้ดที่ HEAD `8ea8f67` (หลัง `e111f68`) · **ตารางนี้ถูกแทนที่ด้วย "ตรวจซ้ำรอบ 2" ท้ายไฟล์ หลัง deploy `fa2ce0e`**

**สรุป ณ รอบนั้น: dev แก้ในโค้ด 4 เรื่อง แต่ยังไม่ deploy ขึ้น production และหลายข้อยังไม่ครบ**

| จาก context | สถานะโค้ด (HEAD) | สถานะ deployed | หลักฐาน |
|---|---|---|---|
| เป้ากด ≥44px | ⚠️ แก้บางส่วน | ✅ deploy แล้ว (`fa2ce0e`) | `globals.css:42-46` `@media (pointer: coarse)` min-height 44px ครอบ `button/[role=button]/input/select/textarea` **และ `aside a[href], nav a[href]`** (บรรทัด 44) · ที่ยังเล็กคือลิงก์การ์ดใน dashboard (~20px) ไม่ใช่ `nav a` |
| PWA manifest | ✅ มี | ✅ deploy แล้ว (`fa2ce0e`) | `app/layout.tsx:21` ตั้ง `manifest: "/manifest.webmanifest"`; deployed `/manifest.webmanifest` = 200, icons 192/512 = 200 · **ยังขาด `meta[name=theme-color]`** (theme_color มีแค่ใน manifest JSON) |
| /legal ใน sidebar | ✅ แก้แล้ว | ✅ deploy แล้ว (`fa2ce0e`) | `components/staff/shell.tsx` NAV มี `/terms`, `/legal`, `/privacy`, `/help` |
| เบอร์โทร placeholder | ✅ แก้แล้ว | ✅ deploy แล้ว (`fa2ce0e`) | `lib/legal-content.ts:17` phone = "" |
| Focus indicator | ✅ ปรับแล้ว | ✅ deploy แล้ว (`fa2ce0e`) | `globals.css:48` `:focus-visible` outline 2px |
| **สมัครผ่านหน้า `/register`** | ✅ แก้แล้ว (drift) | ✅ deploy แล้ว (`fa2ce0e`) | `app/register/page.tsx:44` ส่ง `acceptTerms` แล้ว · **หมายเหตุ:** `AGENTS.md` ของแอประบุ self-registration เป็น drift รอทบทวน ไม่ใช่ product design |
| Drawer ปิดด้วย ESC | ❌ ยังไม่แก้ | ❌ | ไม่มี keydown handler ใน `shell.tsx` |
| ตาราง scroll wrapper โฟกัสได้ | ❌ ยังไม่แก้ | ❌ | `overflow-x-auto` ไม่มี `tabindex`/`role`/`aria-label` |
| Safe-area · dvh · reduced-motion · text-wrap | ❌ ยังไม่แก้ | ❌ | ไม่พบในโค้ด |
| หน้า staff โหลดช้า | ❌ ยังไม่แก้ | ❌ | ไม่มี commit เรื่องความเร็ว |
| Security Medium | ❌ ยังไม่แก้ | ❌ | ไม่มี CSP · register limiter in-memory · ไม่มี email verification/reset |
| Security Low | ❌ ยังไม่แก้ | ❌ | session revoke · CSRF · cache-control · bridge key secret · max length |

**ข้อสรุป (ณ รอบกลาง, ถูกแทนที่):** ตอนนั้นยังไม่ถือว่าแก้หมด — 4 เรื่องที่แก้ยังไม่ขึ้น deployed และอีกหลายกลุ่มยังไม่แตะ · **สถานะล่าสุดดู "ตรวจซ้ำรอบ 2" ด้านล่าง (หลัง `fa2ce0e`)**

## ตรวจซ้ำรอบ 2 โดย QA (2026-12-23) หลัง deploy `fa2ce0e` — ล่าสุด

> ตรวจบน deployed https://micro-business-service.vercel.app ด้วยการคลิกจริง (สมัคร → ล็อกอิน → drawer) ร้านทดสอบที่สมัครใหม่ `RPQQ4YK` (คลิกฟอร์ม) · หมายเหตุ: `Micro-Business-Service-SITEMAP.md` รอบ 2 ใช้ร้าน `RN74RBN` ที่สมัครผ่าน API เป็นคนละร้าน/คนละวิธี แต่เป็นรอบวันเดียวกัน · โค้ดอ้างอิง HEAD `bb398c0`

| รายการ | สถานะ | หลักฐาน |
|---|---|---|
| **สมัครผ่าน `/register`** (drift) | ✅ **แก้แล้ว (โค้ด)** | กรอกฟอร์ม + ติ๊กยอมรับ + กดปุ่มจริง → "สมัครเปิดร้านสำเร็จ" รหัสร้าน `RPQQ4YK` · ล็อกอินด้วยบัญชีนั้นได้ · **ไม่ใช่ Blocker ตาม `AGENTS.md`** (self-registration = drift รอทบทวน) |
| PWA manifest | ✅ **แก้แล้ว** | `<link rel="manifest">` อยู่ในหน้า, `/manifest.webmanifest` = 200, icons 192/512 = 200 image/png |
| Drawer: ESC + focus trap + คืนโฟกัส | ✅ **แก้แล้ว** | เปิด drawer x=0 โฟกัสเข้า "ปิดเมนู" · ESC → x=-280 และโฟกัสกลับ "เปิดเมนู" · กด Tab 12 ครั้งอยู่แต่ใน aside ครบทุกเมนู |
| Touch target | ⚠️ **บางส่วน** | วัดสด 390px touch: `/staff/bookings` 0 จุดเล็ก · `/staff/dashboard` ยังมีลิงก์การ์ด 132×20, 120×20, 95×20, 99×20 · ปุ่ม/input/nav ผ่าน 44px |
| `100dvh` | ✅ **แก้แล้ว** | deployed CSS `.min-h-screen { min-height: 100dvh }` |
| `prefers-reduced-motion` | ✅ **แก้แล้ว** | deployed CSS มี media query ลด animation/transition |
| Focus indicator | ✅ **แก้แล้ว** | deployed CSS `:focus-visible` outline 2px |
| Sidebar legal links | ✅ **แก้แล้ว** | deployed sidebar มี Terms · Legal · Privacy · Help |
| Safe area | ⚠️ **บางส่วน** | วัดสด 390px: body padding ซ้าย/ขวา = 0, top bar padding-top = 0, viewport ไม่มี `viewport-fit=cover` → กันรอยบากบน/ล่างไม่ได้ |
| ตาราง scroll wrapper โฟกัส/มีชื่อ | ❌ **ยังไม่แก้ (วัดสด)** | `/staff/bookings`: table 396px ใน wrapper 356px, `overflow-x: auto`, `tabindex=null`, `role=null`, `aria-label=null` |
| หน้า staff โหลดช้า | ❌ ยังช้า | navigation duration: bookings ~2.2s · dashboard ~3.9s ที่ 390px |
| Security: CSP เต็ม | ❌ ยังไม่แก้ | dev ระบุเป็นข้อจำกัดของ Next production build; ยังไม่มี CSP |
| Security: register limiter / email verification | ❌ ยังไม่แก้ | ยัง in-memory · ยังไม่มี verification/reset |
| Security: session revoke · CSRF · cache-control · bridge key secret | ❌/❓ | ยืนยันสด: เปลี่ยนรหัสผ่านแล้ว cookie เดิมยังใช้ได้ · API `/api/auth/me` ยัง `cache-control: public` · 10,000-char booking name ถูกเก็บครบ · CSP header = null · CSRF/XFF/bridge key ยังทดสอบสดไม่ได้ |

**สรุป:** deploy นี้ปิดได้ 6 เรื่อง (รวม Blocker) · บางส่วน 2 (touch target, safe area) · ยังเหลือ 5 กลุ่ม: table wrapper · CSP · register limiter/email verification · session revoke/CSRF/API cache-control/bridge key secret/max length · โหลดช้า

## รีวิวใหม่รอบนี้ (2026-12-23, real browser click/fill + รูปใหม่)

- ลบรูปเก่าทั้งหมด (`screenshots/`, `screenshots-mobile/`, `screenshots-retest/`, `screenshots-live-2026-12-23/`) แล้วถ่ายใหม่ที่ `screenshots/`
- เปิด deployed จริงด้วย Playwright (Chromium) คลิก/กรอกจริงครบ flow: สมัครร้าน `R4WVE83` (`qa.final.438279@test.mbsuite.local`) → ล็อกอิน → เปิด staff ทุกหน้า → คลิก tabs Settings → กรอกหมวดหมู่ "ตัดผมชาย QA" → เปิดฟอร์มจอง → กรอกชื่อ/โทร/วันเวลา/หมายเหตุ → บันทึก → กรอกฟอร์ม Help → เปิด mobile 390x844 + drawer เปิด/ESC ปิด
- ผล: flow หลักใช้งานได้จริง (สมัคร/ล็อกอิน/สร้างข้อมูล) · ปัญหาที่ยังคงยืนยันได้จาก code+พฤติกรรม = โหลดช้า, table wrapper ไม่ accessible, safe-area ไม่ครบ, ไม่มี theme-color meta, CSP ไม่มี, register limiter in-memory, ไม่มี email verify/reset, session revoke ไม่ทำ, max-length ไม่จำกัด, /register drift ตาม AGENTS.md
- หลักฐานภาพ: ดู `screenshots/` และตารางใน `Micro-Business-Service-SITEMAP.md` หัวข้อ 10

## รีวิวเต็ม 2026-12-24 (TESTER sweep)
- ทดสอบทุก account Service ตาม `TEST-DATA-MASTER.md` ผ่าน UI จริงบน deployed
- U18 / `RSUAAAX` (S09): login + ทุกฟีเจอร์หลักผ่าน (dashboard/bookings/contracts/reminders/products/users/settings/category/help/legal/logout) หลักฐาน `screenshots/sweep-u18-*.png`
- U18 / `RSUBBBX` (S10, same owner email): **login ไม่ผ่าน 401** (คาด data/DB ไม่ตรง master) → หยุดและส่งรายงาน MBA: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/SERVICE-S10-LOGIN-DB-HANDOFF-2026-12-24.md` (commit แยก)
- **รีเทส 2026-12-24 หลัง "อัพเดทแล้ว":** S10 (`RSUBBBX`) ยัง login ไม่ผ่าน (API 401 เหมือนเดิม) หลักฐาน `screenshots/retest24-U18-RSUBBBX-login-filled.png`, `retest24-U18-RSUBBBX-after-login.png` → อัปเดตรายงาน MBA แล้ว หยุดตามกฎ DB
- **รีเทส 2026-12-25 หลัง MBA แก้ DB:** S10 (`RSUBBBX`) ✅ ล็อกอินสำเร็จ (API 200 เข้า `/staff/dashboard`) + ตรวจฟีเจอร์หลักผ่าน (dashboard/bookings create/contracts/reminders/products/users/settings tabs/category/logout) หลักฐาน `screenshots/retest25-s10-*.png`
- **รีเทส LOGIN-U18 redirect 2026-12-25 (หลัง deploy):** 6/6 ผ่าน (RSUAAAX 3 รอบ + RSUBBBX 3 รอบ เข้า dashboard ทุกครั้ง) → ปิดข้อค้างหน้า login. แต่พบ UX issue ใหม่: ถ้าไม่ใส่ shopCode (email นี้มี 2 ร้าน) API ตอบ 401 generic ไม่แจ้งให้ใส่รหัสร้าน (`LOGIN-U18-NOSHOPCODE`)
- **แก้ local 2026-12-25 (ยังไม่ deploy):** บังคับรหัสร้านทุกเมล์ (`7709197`, policy+LoginForm) + ชุด UI/a11y/cache/max-length (`a122895`: viewport-fit+theme-color, safe-area bottom, text-wrap, table tabindex/role/aria-label, /api/auth/me no-store, booking schema max length) + ลดซ้ำ session/license ต่อ request (`2343608`, React `cache()`; ลด duplicate แต่ cold start/DB latency ยังอาจเหลือ) + CSP baseline (`17ea5a9`) + max length schema ที่เหลือ + tap target dashboard (`085c762`). typecheck ผ่าน; ตรวจ UI local ด้วย browser จริงได้เฉพาะหน้า login/meta (local DB login 500 จาก env เครื่อง) — ต้องรีเทสบน deployed หลัง deploy
- **วัดความช้า deployed (2026-12-25, ก่อน deploy fix ล่าสุด):** dashboard dom=1103ms/networkidle=2897ms, bookings 2500/6550ms, contracts 442/2665ms, reminders 548/2657ms, products 446/2361ms, users 421/3275ms, settings 552/4195ms (Playwright, หลัง login). สาเหตุหลัก: serverless cold/warm latency + หลาย DB round trips (layout license+session, page requireRole DB, page queries). Dedupe per-request ใส่แล้วในโค้ด แต่ยังไม่ deploy จึงยังไม่วัดผลหลังแก้.

## คำตัดสินพี่ฆัง (บันทึกไว้ — ไม่ต้องถามซ้ำ)

- **Email verification / reset password:** พี่ฆังสั่ง “ยังไม่ทำ จนกว่าจะผ่านเทสทั้งหมด” — ห้ามทำตอนนี้ ห้ามถามซ้ำ
- **Session revoke หลังเปลี่ยนรหัสผ่าน:** ไม่ทำตอนนี้ — รอเทสผ่านหมดถึงทำ
- **Register rate limit in-memory:** ไม่ยอมรับ in-memory เป็นปลายทาง · ไม่ใช้ Upstash · **นโยบาย = ย้ายไปเก็บร่วมแบบ DB (มาตรฐานเดียวกับทุกโมดูล)** เมื่อถึงรอบทำ


