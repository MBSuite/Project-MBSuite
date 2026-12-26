# Site Map ละเอียด — Micro-Business-Service

> อัปเดตเอกสาร 2026-12-26 (เช็กโค้ดจริง service repo + git log; **ไม่ได้รีเทส deployed/UI รอบนี้**) · หลักฐานภาพเดิม: `screenshots/` ชุด 2026-12-23 (real click/fill) + screenshot รีเทส 2026-12-24/25 ตามไฟล์ที่อ้างอิง
> URL: https://micro-business-service.vercel.app · โค้ดอ้างอิง: `00-PRODUCTS/Micro-Business-Service` (git repo แยก) HEAD `ea93d42` (2026-12-26)

## Drift Report (Code vs Doc) — 2026-12-26

- **SVC-M-09:** เอกสารเดิมบอก "แก้ในโค้ด local" แต่โค้ดจริง `components/staff/shell.tsx` ยังมี `text-xs` 3 จุด (lines ~80,95,97) — **ยังไม่แก้ในโค้ด**.
- **SVC-M-02:** โค้ดจริงมี `tabIndex={0} role="region" aria-label` ที่ `bookings/page.tsx:403` และ `contracts/page.tsx:566` แล้ว แต่บางส่วนของเอกสารเดิมยังเขียนว่า "ไม่มี" — **ขัดกันเอง/ไม่ตรงโค้ด**.
- **PWA/theme-color:** โค้ดจริงมี `manifest.ts` + icons + `viewport.themeColor="#171717"` + `viewportFit="cover"` (`layout.tsx`) — ข้อความ "ขาด theme-color meta" ในบางส่วนของเอกสารเดิมไม่ตรงโค้ด.
- **Safe-area top header:** โค้ดจริงมี `pt-[env(safe-area-inset-top)]` ใน `shell.tsx` แล้ว; ยังต้องรีเทส deployed/notch จริง.
- **Commit hash ที่อ้างในเอกสารบางจุด** (เช่น `fa2ce0e`, `9eb5868`) ไม่พบใน service git log ปัจจุบัน (service HEAD `ea93d42`) — อาจเป็น hash จาก MBSuite repo หรือรอบก่อนที่อ้างผิดบริบท; รอบนี้ระบุ repo/HEAD ให้ชัด.

## สรุป (สถานะล่าสุด)

- **14 route patterns** (`app/**/page.tsx`) แบ่งเป็น Staff/Operations 7 · Legal & Support 4 · Auth/Public 3 (รวม `/`)
- **29 API route files** ใต้ `app/api/**` (ยืนยันจาก code tree 2026-12-26)
- **ยืนยันจากโค้ด (2026-12-26):** login ส่ง `shopCode` + UI บังคับรหัสร้าน (`LoginForm.tsx`), register ส่ง `acceptTerms` (`register/page.tsx`), `/api/auth/me` no-store, CSP baseline ใน `next.config.ts`, rate limit DB-backed (`mbs_service_rate_limits`/`mbs_service_login_rate_limits` + fallback), manifest/theme-color/viewport-fit/dvh/reduced-motion/text-wrap/safe-area มีในโค้ด
- **ยืนยันจากรอบ deployed ก่อน (ไม่ได้รีเทสรอบนี้):** สมัคร/ล็อกอิน/เข้าหน้า staff ได้จริง (รอบ 2026-12-23/25), sidebar มี Terms/Privacy/Legal/Help, drawer ESC ปิดได้, CSP/me no-store เคยยืนยัน header จริง (2026-12-25)
- **ยังค้างจริง (ต้องทำ/รีเทส):** SVC-M-09 `text-xs` ใน shell ยังอยู่ในโค้ด, tap target ลิงก์การ์ด dashboard ยังต้องรีเทส deployed, SVC-M-02 ต้องรีเทสบนหน้าที่มีข้อมูลตารางจริง, safe-area/notch ต้องรีเทสอุปกรณ์จริง, หน้า staff โหลดช้า (ยังไม่ยืนยันหลัง deploy dedupe), email verification/reset (**พี่ฆังสั่ง: ยังไม่ทำจนกว่าจะผ่านเทสทั้งหมด**), session revoke หลังเปลี่ยนรหัส (**ยังไม่ทำ รอเทสผ่านหมด**)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ | สถานะ |
|---|---|---|---|---|---|
| SERVICE-21-01 | `/staff/bookings`, `/staff/contracts`, `/staff/reminders`, `/staff/products`, `/staff/users` | เปิดครั้งแรกขึ้น "กำลังโหลด..." หลายวินาทีก่อนรายการ/empty state ขึ้น | 🟠 Friction | ต้องขึ้นรายการหรือ spinner ชัดเจนภายในไม่กี่วินาที | 🟠 พบ (รอ ~4 วิ แล้วขึ้นครบ) |
| SERVICE-21-02 | ทั่วทั้งแอป | Terms และ Privacy ไม่มีลิงก์ใน sidebar (Help มี) — มีเฉพาะที่ `/login`, `/register`, `/legal` | 🟠 Friction | ต้องมีลิงก์ Terms/Privacy/Help ใน sidebar ครบ 3 | ✅ แก้แล้ว (รีเทสต์ 2026-12-21 — sidebar มีครบ 3) |
| SERVICE-21-03 | `/terms`, `/privacy`, `/legal` | เอกสารกฎหมายยังมี placeholder ที่ไม่ได้กรอกจริง: `[ชื่อนิติบุคคล]`, `[ที่อยู่]`, `[อีเมลติดต่อ]`, `[X วัน]`, `[X ปี]` | 🟠 Friction | เอกสารที่ผู้ใช้เห็นจริงต้องไม่มี placeholder ค้าง | ✅ แก้แล้ว (รีเทสต์ 2026-12-21 — ไม่พบ placeholder) |
| SERVICE-21-04 | `/login` | เมื่อล็อกอินอยู่แล้วเปิด `/login` จะถูกพาไป `/staff/dashboard` ทันที | ℹ️ ปกติ | พฤติกรรมตามการออกแบบ | ✅ ปกติ |
| SERVICE-21-05 | `/register` | กรอกฟอร์มครบ + ติ๊กยอมรับข้อกำหนดแล้ว กด "สมัครเปิดร้าน" ยังได้ error "ต้องยอมรับข้อกำหนด..." ตลอด (หน้าส่งแค่ shopName/ownerName/email/password ไม่ได้ส่ง acceptTerms แต่ API บังคับ) | 🔴 Blocker | สมัครด้วยฟอร์มจริงต้องสำเร็จเมื่อกรอกครบและติ๊กยอมรับ | ✅ แก้แล้ว (deploy `fa2ce0e` · รีเทสต์ 2026-12-23: สมัครสำเร็จ ร้าน `RPQQ4YK`) |

## 1) หน้าหลัก (Public)

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | หน้าแรกระบบงานบริการ "ให้ทุกนัดหมายพาธุรกิจเดินหน้า" — ปุ่ม "เปิดพื้นที่ทำงาน →" + สรุป 3 เรื่อง (บริการ · นัดหมาย · ต่ออายุและแจ้งเตือน) | ✅ |

## 2) STAFF / OPERATIONS

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/staff/dashboard`](screenshots/staff-dashboard.png) | ภาพรวมงานบริการ — บริการที่เปิดใช้งาน 0 · คิวรอยืนยัน 1 · นัดหมายที่กำลังดำเนินการ · เอกสารและการต่ออายุ | ✅ |
| [`/staff/bookings`](screenshots/staff-bookings.png) | นัดหมาย (รายการ + ปุ่มเพิ่มนัดหมาย · แท็บนัดหมายใช้งาน/ทั้งหมด) | 🟠 SERVICE-21-01 |
| [`/staff/contracts`](screenshots/staff-contracts.png) | เอกสารและการต่ออายุ (รายการเอกสาร + เพิ่มเอกสาร + ส่งข้อมูลบัญชีที่กำลังซ่อม) | 🟠 SERVICE-21-01 |
| [`/staff/reminders`](screenshots/staff-reminders.png) | แจ้งเตือนต่ออายุ — สรุป "รอการจัดการ 0 / เสร็จสิ้น 0" | 🟠 SERVICE-21-01 |
| [`/staff/products`](screenshots/staff-products.png) | จัดการรายการบริการ — empty state "ยังไม่มีหมวดหมู่บริการ" + ลิงก์ไปสร้างหมวดหมู่ | 🟠 SERVICE-21-01 |
| [`/staff/users`](screenshots/staff-users.png) | จัดการพนักงาน — QA Owner 4 (ผู้ดูแล) + ปุ่มปิดใช้งาน | 🟠 SERVICE-21-01 |
| [`/staff/settings`](screenshots/staff-settings.png) | ตั้งค่าธุรกิจ 3 แท็บ: หมวดหมู่บริการ · ข้อมูลธุรกิจ · เชื่อมต่อ Core | ✅ |

## 3) LEGAL & SUPPORT

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ — 12 หัวข้อ (การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการ/license · ข้อมูลร้านค้า · Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไข · ทรัพย์สินทางปัญญา · คืนเงิน/ยกเลิก · กฎหมาย) | ✅ (SERVICE-21-03 แก้แล้ว) |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว (PDPA) — 11 หัวข้อ (ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานกฎหมาย · เปิดเผย · ระยะเวลาเก็บ · สิทธิ · ความปลอดภัย · Cookies · DPO · แก้ไข) | ✅ (SERVICE-21-03 แก้แล้ว) |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมาย — ผู้ให้บริการ · เอกสารที่เกี่ยวข้อง · สิทธิการใช้งาน | ✅ (SERVICE-21-03 แก้แล้ว) |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน — ช่องทางติดต่อ · คำถามที่พบบ่อย · เอกสารที่เกี่ยวข้อง | ✅ |

## 4) Auth / Public

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/login`](screenshots/login.png) | เข้าสู่ระบบพนักงาน (อีเมล · รหัสผ่าน · รหัสสาขา) — ลิงก์ Terms/Privacy อยู่ใต้ฟอร์ม | ✅ |
| [`/register`](screenshots/register.png) | สมัครเปิดร้าน Service — ชื่อร้าน/บริษัท · ชื่อผู้ดูแลร้าน · อีเมล · รหัสผ่าน · ยอมรับ Terms/Privacy | ✅ |

## 5) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ **มี** (sidebar `/terms`) | 12 หัวข้อ ครบทั้งขอบเขตบริการ · กฎห้ามใช้ · ค่าบริการ/license · ทรัพย์สินทางปัญญา · ความรับผิด · คืนเงิน/ยกเลิก · PDPA cross-link — ไม่มี placeholder แล้ว (SERVICE-21-03 แก้แล้ว) |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ **มี** (sidebar `/privacy`) | 11 หัวข้อ ครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานกฎหมาย · เปิดเผย · ระยะเวลา · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · ช่องทาง DPO · การแก้ไข — ไม่มี placeholder แล้ว (SERVICE-21-03 แก้แล้ว) |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ **มี** (sidebar `/help`) | ช่องทางติดต่อ · คำถามที่พบบ่อย 3 ข้อ · ลิงก์ไป Terms / Privacy / Legal |

**สรุปให้พี่ฆัง (อัปเดต):** ทั้ง 3 หน้ามีอยู่จริงและเปิดได้ และ **ลิงก์ทั้ง 3 (รวม Legal) อยู่ใน sidebar แล้ว** (`shell.tsx:20-22`; เดิมขาด Terms/Privacy ตอนตรวจ 2026-12-21, แก้ใน `9eb5868`+`e111f68`) → เงื่อนไขข้อนี้ผ่าน

## 6) Mobile / UX Acceptance (390 · 320 · 1440)

> ตรวจตาม skill `webapp-ux-ui-acceptance` + Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`) · รายงานเต็ม: [`Micro-Business-Service-MOBILE-AUDIT.md`](Micro-Business-Service-MOBILE-AUDIT.md) · ภาพมือถือ: [`screenshots/mobile-*.png`](screenshots/)

**ผลตัดสิน: ผ่านมีเงื่อนไข** (อ้างอิงรอบ 2026-12-23/25; ไม่ได้รีเทส 2026-12-26) — ใช้งานบนมือถือได้จริงในรอบก่อน · โค้ดมี manifest/theme-color/viewport-fit/safe-area/dvh แล้ว · ยังค้าง SVC-M-09 (text-xs ยังอยู่ในโค้ดจริง) และต้องรีเทส deployed สำหรับ SVC-M-01/M-02/M-05

| ตัวชี้วัด | 320px | 390px | 1440px |
|---|---|---|---|
| หน้าไม่มี horizontal overflow | 13/13 | 13/13 | 13/13 |
| viewport meta ถูกต้อง | ✅ | ✅ | ✅ |
| เป้ากดหลัก ≥ 44px บน touch | ⚠️ | ⚠️ | ไม่บังคับ (เมาส์) |

**ข้อบกพร่องเด่น (code truth 2026-12-26):** โค้ดมีแล้ว = manifest/theme-color/viewport-fit, dvh, reduced-motion, text-wrap, safe-area header/body, table a11y wrapper (bookings/contracts), drawer ESC+focus trap, sidebar legal links, focus-visible · **ยังค้างจริง** = SVC-M-09 `text-xs` ยังอยู่ในโค้ด (`shell.tsx`) · **ต้องรีเทส deployed** = SVC-M-01 ลิงก์การ์ด dashboard tap target, SVC-M-02 บนหน้าที่มีข้อมูลจริง, SVC-M-05 notch จริง · โหลดช้า/SEC บางข้อดูหัวข้อสรุปด้านบน

**ยังไม่ได้ตรวจ:** contrast จริง · tab order ทั้งหน้า · screen reader · zoom 200% · Safari/iOS จริง · ตารางข้อมูลจริงบนมือถือ (ใน headless ข้อมูลยังไม่ขึ้นตอนวัด)

## 7) Security Review

> รายงานเต็ม: [`Micro-Business-Service-SECURITY-REVIEW.md`](Micro-Business-Service-SECURITY-REVIEW.md) · static source review + live header check 2026-12-21

- **ไม่พบ Critical/High ที่ยืนยันได้** · Medium 3 · Low 5 · Informational หลายข้อ
- **ผ่าน:** ทุก API ธุรกิจใช้ `requireRole()` + tenant จาก session · query มี `companyId` ทุกจุด · parameterized SQL ทั้งหมด · อัปโหลดตรวจ magic bytes + private blob + เสิร์ฟเฉพาะรูปของร้าน · ไม่มี secret ใน git · `pnpm audit --prod` ไม่พบช่องโหว่ที่รู้จัก · headers (nosniff, frame DENY, HSTS, referrer, permissions) ถูกส่งจริง
- **ควรแก้ (Medium):** ไม่มี CSP · register rate limit เป็น in-memory ต่อ instance · สมัครแล้วไม่ยืนยันอีเมลและไม่มี flow รีเซ็ตรหัสผ่าน
- **ควรพิจารณา (Low):** JWT 7 วันไม่ถูก revoke เมื่อเปลี่ยนรหัสผ่าน/ logout ฝั่ง server · `X-Forwarded-For` ค่าแรกอาจปลอมได้ · ไม่มี CSRF token (พึ่ง SameSite=Lax) · API ตอบ `Cache-Control: public` · bridge key ใช้ `SESSION_SECRET` ร่วมกับ JWT · ฟิลด์ข้อความบางจุดไม่จำกัดความยาว
- **ยังไม่ได้ตรวจ:** pentest/dynamic exploit, MBS Core/Admin, cookie flags จาก Set-Cookie จริง, XFF spoofing บน Vercel

## 8) รีเทสต์สถานะการแก้ไข (2026-12-21) — HISTORICAL (ก่อน `fa2ce0e` · ถูกแทนที่ด้วยหัวข้อ 9)

> (historical) ตรวจ 2026-12-21 · หลักฐานภาพเดิมถูกแทนที่ด้วย `screenshots/` ชุดใหม่ (2026-12-23)
> หมายเหตุ: `/staff/dashboard` ในรอบ headless รีเทสต์เด้งไป `/` จึงทดสอบ drawer ซ้ำในรอบนี้ไม่ได้; ข้อ drawer ใช้ผลคลิกจริงรอบก่อน + ตรวจโค้ด

| ID | ปัญหาเดิม | ผลรีเทสต์วันนี้ | หลักฐาน |
|---|---|---|---|
| SERVICE-21-02 | Terms/Privacy ไม่อยู่ใน sidebar | ✅ **แก้แล้ว** | deployed staff ทุกหน้า: `nav a[href="/terms"]`, `[href="/privacy"]`, `[href="/help"]` = true · commit `9eb5868` |
| SERVICE-21-03 | Placeholder ในเอกสารกฎหมาย | ✅ **แก้แล้ว** | `/terms`, `/privacy`, `/legal` ไม่พบ `[ชื่อ...]`, `[อีเมล...]`, `[X วัน]` · commits `44618e4`, `e37ce20`, `9903399`, `12830ba`, `4c83b2a` |
| SERVICE-21-05 | สมัครผ่านหน้า `/register` ไม่ได้ (TERMS_REQUIRED) | ❌ **ยังไม่แก้ (Blocker)** | คลิกจริง 2026-12-21: กรอกครบ + ติ๊กยอมรับ → alert "ต้องยอมรับข้อกำหนด..." · หน้าส่ง `acceptTerms` ไม่ครบแต่ API บังคับ |
| SERVICE-21-01 | หน้า staff โหลดช้า | ❌ **ยังไม่แก้** | ไม่มี commit เรื่องความเร็ว; headless ที่ 2 วิยังขึ้น "กำลังโหลด..." |
| SVC-M-01 | เป้ากด < 44px | ❌ **ยังไม่แก้** | 390px ยังพบ 2–7 จุด/หน้า (เมนู 40×40, ปิด 36×36, ปุ่มหลัก 34–38, แท็บ 32–34) |
| SVC-M-02 | ตาราง scroll wrapper โฟกัสไม่ได้ | ❌ **ยังไม่แก้** | `overflow-x-auto` ยังไม่มี `tabindex`/`role`/`aria-label` |
| SVC-M-03 | Drawer ไม่ปิดด้วย ESC | ❌ **ยังไม่แก้** | `components/staff/shell.tsx` ไม่มี keydown/Escape handler |
| SVC-M-04 | ไม่มี PWA manifest/theme-color | ❌ **ยังไม่แก้** | ทุกหน้า `manifest = false` |
| SVC-M-05..08 | Safe-area / dvh / reduced-motion / text-wrap | ❌ **ยังไม่แก้** | ไม่พบ `safe-area`, `dvh`, `motion-reduce`, `text-wrap` ในโค้ด |
| SEC Medium | CSP · register limiter · email verification | ❌ **ยังไม่แก้** | `next.config.ts` ไม่มี CSP · register ยังใช้ in-memory · ยังไม่มี email verification/reset |
| SEC Low | Session revocation · CSRF · cache-control · bridge secret · max length | ❌ **ยังไม่แก้** | ตรวจโค้ดเดิมไม่เปลี่ยน (ดู SECURITY-REVIEW) |

### ผลล็อกอิน & ตรวจข้อมูล (2026-12-21)

| บัญชี / วิธี | ผล | หมายเหตุ |
|---|---|---|
| U18 `owner.service@exu.example.test` (TEST-DATA-MASTER) | ❌ เข้าไม่ได้บน deployed | ค้างที่ `/login` — บัญชีนี้อยู่ในชุดข้อมูล/local แต่ไม่พบใน DB ของ deployed |
| QA Owner เดิม (Developer-Team) | ⚠️ ใช้ได้บาง session | ยังล็อกอินได้แต่ไม่มีในชุดข้อมูลใหม่ (ถูกยกเลิกใน README ชุดใหม่) |
| **สมัครผ่านหน้า `/register`** | ❌ **Blocker** | SERVICE-21-05 — ติ๊กยอมรับแล้วยังขึ้น TERMS_REQUIRED |
| สมัครผ่าน API `/api/register` | ✅ `201` ได้รหัสร้าน `R57D3F8` | ใช้สร้างข้อมูลทดสอบชุดใหม่ (ข้อมูลทดสอบ 100%) |
| ล็อกอินด้วยร้าน `R57D3F8` | ✅ ไป `/staff/dashboard` | sidebar/drawer/หน้าต่าง staff เปิดได้ครบ |
| ตรวจข้อมูลร้านใหม่ | ✅ บริการ 0 · นัดหมาย 0 · เอกสาร 0 · แจ้งเตือน 0 · ที่นั่ง 1/2 | ไม่มีข้อมูลข้าม tenant และตัวเลขตรงกับ empty state |
| Drawer (ร้านใหม่) | ✅ เปิด/ปิดได้ · ❌ ESC ไม่ปิด | ยืนยันซ้ำ: x -280 → 0 → ยัง 0 หลัง ESC |

**สรุปให้พี่ฆัง (ณ รอบ 2026-12-21, ถูกแทนที่):** dev แก้แล้ว 2 เรื่อง (sidebar 3 ลิงก์, placeholder เอกสารกฎหมาย) — ตอนนั้นยังเหลือ 9 กลุ่ม รวมหน้า `/register` สมัครไม่ได้ · **สถานะล่าสุดหลัง `fa2ce0e` ดูหัวข้อ 9**

## 9) รีเทสต์รอบ 2 (2026-12-23) หลัง deploy `fa2ce0e` — วัด/คลิกจริง

> เปิด deployed จริงด้วย Playwright (real browser click/fill) 2026-12-23 · ร้านทดสอบใหม่ `R4WVE83` (`qa.final.438279@test.mbsuite.local`) · ภาพ: `screenshots/`

| รายการ | ผล | หลักฐานจากการวัดสด |
|---|---|---|
| สมัครผ่าน `/register` | ✅ แก้แล้ว | คลิกจริงใน browser tool ได้ร้าน `RPQQ4YK` (ก่อนหน้า) · API สมัครสด `201` ร้าน `RN74RBN` · ไม่มีขั้นยืนยันอีเมลเลย |
| ล็อกอิน | ✅ | ฟอร์มจริง → `/staff/dashboard` |
| PWA manifest | ✅ (ขาด theme-color meta) | `<link rel="manifest">` = true · `/manifest.webmanifest` 200 · icons 192/512 200 · `meta[name=theme-color]` = false |
| Drawer | ✅ แก้แล้ว | เปิด x=0 โฟกัส "ปิดเมนู" · Tab 12 ครั้งอยู่ใน aside ทั้งหมด · ESC → x=-280 โฟกัสกลับ "เปิดเมนู" |
| Touch target | ⚠️ บางส่วน | `/staff/bookings` 390px: 0 จุดเล็ก; `/staff/dashboard`: 4 จุดเป็นลิงก์การ์ด 132×20 / 120×20 / 95×20 / 99×20 (ปุ่ม/input/nav ผ่าน 44px แล้ว) |
| `100dvh` | ✅ | `.min-h-screen` computed = 844px = ความสูง viewport |
| Safe area | ⚠️ บางส่วน | body padding ซ้าย/ขวา = 0px, top bar padding-top = 0px, viewport ไม่มี `viewport-fit=cover` → กันรอยบากด้านบน/ล่างไม่ได้จริง |
| ตาราง scroll wrapper | ❌ ยังไม่แก้ | `/staff/bookings`: table 396px ใน wrapper 356px, `overflow-x: auto` แต่ `tabindex=null`, `role=null`, `aria-label=null` → เลื่อนด้วยคีย์บอร์ดไม่ได้ |
| ความเร็ว | ❌ ยังช้า | navigation duration: bookings ~2.2s · dashboard ~3.9s (390px) |
| Session revoke | ❌ ยังไม่แก้ | เปลี่ยนรหัสผ่านตัวเอง (PATCH 200) แล้ว cookie เดิมยังเรียก `/api/auth/me` ได้ user เดิม |
| Max length | ❌ ยังไม่แก้ | POST booking ด้วย `customerName` 10,000 ตัวอักษร → `201` และเก็บครบ 10,000 |
| CSP | ❌ ยังไม่มี | response header = null (HTML และ API) |
| API cache-control | ⚠️ บางส่วน | HTML = `private, no-store` · `/api/auth/me` = `public, max-age=0, must-revalidate` |
| Register limiter · bridge key secret · XFF | ❓ ยืนยันสดไม่ได้ | ต้องเข้าถึงภายใน/หลาย instance หรือ DB — ไม่สรุปแทน |

## 10) รีวิวใหม่ 2026-12-23 (รอบนี้ — real click/fill + รูปใหม่)

> วิธี: Playwright เปิด browser จริงบน deployed `https://micro-business-service.vercel.app` · คลิก/กรอกจริง · ภาพเก่าทั้งหมดถูกลบและถ่ายใหม่ไว้ที่ `screenshots/`
> บัญชีทดสอบที่สร้างระหว่างรอบนี้ (ข้อมูลทดสอบ 100%): `R4WVE83` / `qa.final.438279@test.mbsuite.local` / ชื่อร้าน `QA Final 438279` (สมัครผ่านฟอร์ม `/register` จริง)

| การกระทำ (คลิก/กรอกจริง) | ผล | หลักฐาน |
|---|---|---|
| เปิดทุกหน้าสาธารณะ `/`, `/login`, `/register`, `/terms`, `/privacy`, `/legal`, `/help` | ✅ โหลดครบ 200 | [home](screenshots/home.png) · [login](screenshots/login.png) · [register](screenshots/register.png) · [terms](screenshots/terms.png) · [privacy](screenshots/privacy.png) · [legal](screenshots/legal.png) · [help](screenshots/help.png) |
| กรอกฟอร์มสมัคร `/register` (ชื่อร้าน/ชื่อผู้ดูแล/อีเมล/รหัส/ติ๊กยอมรับ) + กดสมัคร | ✅ สมัครสำเร็จ ได้รหัสร้าน `R4WVE83` | [register-filled](screenshots/register-filled.png) · [register-result](screenshots/register-result.png) |
| กรอกฟอร์มล็อกอิน + กดเข้าสู่ระบบ | ✅ เข้า `/staff/dashboard` | [login-filled](screenshots/login-filled.png) · [after-login-dashboard](screenshots/after-login-dashboard.png) |
| เปิดหน้า staff ทุกหน้า (dashboard/bookings/contracts/reminders/products/users/settings) | ✅ เปิดได้ (หลังรอข้อมูลโหลด) | [dashboard](screenshots/staff-dashboard.png) · [bookings](screenshots/staff-bookings.png) · [contracts](screenshots/staff-contracts.png) · [reminders](screenshots/staff-reminders.png) · [products](screenshots/staff-products.png) · [users](screenshots/staff-users.png) · [settings](screenshots/staff-settings.png) |
| คลิกแท็บ Settings (หมวดหมู่/ข้อมูลธุรกิจ/เชื่อมต่อ Core) | ✅ สลับแท็บได้ | [tab-1](screenshots/settings-tab-1.png) · [tab-2](screenshots/settings-tab-2.png) · [tab-3](screenshots/settings-tab-3.png) |
| กรอกชื่อหมวดหมู่ "ตัดผมชาย QA" + กดเพิ่ม | ✅ กรอกและกดเพิ่มได้ | [category-filled](screenshots/settings-category-filled.png) · [category-saved](screenshots/settings-category-saved.png) |
| เปิดฟอร์มเพิ่มนัดหมาย + กรอกชื่อ/โทร/วันเวลา/หมายเหตุ + บันทึก | ✅ กรอกและบันทึกได้ | [booking-form](screenshots/booking-form.png) · [booking-filled](screenshots/booking-filled.png) · [booking-saved](screenshots/booking-saved.png) · [bookings-after-create](screenshots/staff-bookings-after-create.png) |
| กรอกฟอร์ม Help (ชื่อ/อีเมล/ข้อความ) | ✅ กรอกได้ (ไม่กดส่ง เพื่อไม่สร้าง ticket ภายนอกซ้ำโดยไม่จำเป็น) | [help-filled](screenshots/help-filled.png) |
| Mobile 390×844: เปิด drawer + กด ESC ปิด + เปิดหน้าหลัก staff/public | ✅ drawer เปิด/ปิด ESC ได้; หน้าแสดงผลบนมือถือ | [mobile-dashboard](screenshots/mobile-dashboard.png) · [drawer-open](screenshots/mobile-drawer-open.png) · [drawer-closed](screenshots/mobile-drawer-closed.png) · [mobile-bookings](screenshots/mobile-bookings.png) · [mobile-settings](screenshots/mobile-settings.png) · [mobile-home](screenshots/mobile-home.png) |

### ปัญหาที่ยังคงพบ (ยืนยันจาก code + พฤติกรรมที่เห็นรอบนี้)

| ID | ระดับ | ปัญหา | หลักฐาน |
|---|---|---|---|
| SERVICE-21-01 | 🟠 | หน้า staff โหลดข้อมูลช้า (~3s+) ผู้ใช้เห็นช่วงค้างก่อนข้อมูลขึ้น | สังเกตตอนจับภาพ staff pages (ต้องรอ 3.5s) |
| SVC-M-02 | 🟠 | ตาราง scroll wrapper: **โค้ดมีแล้ว** `tabIndex/role/aria-label` (`bookings:403`, `contracts:566`) แต่ยังไม่รีเทส deployed บนหน้าที่มีข้อมูลจริง | [mobile-bookings](screenshots/mobile-bookings.png) + โค้ด |
| SVC-M-05 | ⚠️ บางส่วน | safe-area top header + body left/right/bottom + viewport-fit มีในโค้ดแล้ว; ต้องรีเทส notch/deployed จริง | โค้ด `globals.css`, `shell.tsx` |
| SVC-M-08 | ✅ (โค้ด) / รอรีเทส deployed | `globals.css` มี `text-wrap: balance/pretty` แล้ว | โค้ด |
| SEC-01 | 🟠 | ไม่มี CSP header | deployed headers (`next.config.ts`) |
| SEC-02 | 🟠 | register rate limit in-memory ต่อ instance | โค้ด `app/api/register/route.ts` |
| SEC-03 | 🟡 | ไม่มี email verification / reset password flow | โค้ด/พฤติกรรมสมัครแล้วใช้งานได้ทันที |
| SEC-04 | 🟠 | session ไม่ revoke หลังเปลี่ยนรหัสผ่าน (ยืนยันรอบก่อน) | AUDIT-CONTEXT/SECURITY-REVIEW |
| SEC-05 | 🟡 | ฟิลด์ข้อความไม่มี `.max()` (booking name เก็บ 10k ได้ — ยืนยันรอบก่อน) | โค้ด `bookings/route.ts` |
| REGISTER-FLOW | ✅ (ตามนโยบาย) | `/register` สำหรับเจ้าของร้าน/ลูกค้าสมัครเปิดร้านเอง — ต้องเปิดไว้และใช้งานได้ (คนละเรื่องกับ flow แฟรนไชส์/Core ออก key) | โค้ด + `00-PRODUCTS/Micro-Business-Service/AGENTS.md` |
| LOGIN-U18 | ✅ (ปิด) | ทดสอบล็อกอินด้วย U18 (`owner.service@exu.example.test` / `Test@EX2618`) เดิมค้างหน้า `/login` หลัง API 200 (intermittent). **รีเทส 2026-12-25 หลัง deploy:** กรอก+กดเข้าสู่ระบบจริง 3 รอบ/ร้าน (RSUAAAX, RSUBBBX) = **6/6 เข้า `/staff/dashboard` สำเร็จ** ไม่มีค้างหน้า login | [rounds RSUAAAX](screenshots/retest25-u18-RSUAAAX-round1.png) · [round2](screenshots/retest25-u18-RSUAAAX-round2.png) · [round3](screenshots/retest25-u18-RSUAAAX-round3.png) · [RSUBBBX round1](screenshots/retest25-u18-RSUBBBX-round1.png) · [round2](screenshots/retest25-u18-RSUBBBX-round2.png) · [round3](screenshots/retest25-u18-RSUBBBX-round3.png) | FIXED+VERIFIED deployed (LoginForm full navigation `window.location.assign`) |
| LOGIN-U18-NOSHOPCODE | 🟠 | U18 email นี้มี 2 ร้าน (S09/S10) แต่ถ้าไม่ใส่รหัสร้าน กดล็อกอินแล้วได้ 401 "อีเมลหรือรหัสผ่านไม่ถูกต้อง" (ไม่แจ้งให้ใส่รหัสร้าน) ทั้งที่ระบบมี flow `SHOP_CODE_REQUIRED` สำหรับ shared-test email — ผู้ใช้สับสน | [no-shopcode-r1](screenshots/retest25-u18-NO-SHOPCODE-round1.png) · [r2](screenshots/retest25-u18-NO-SHOPCODE-round2.png) · [r3](screenshots/retest25-u18-NO-SHOPCODE-round3.png) | เปิด (UX) |

## 11) รีวิวเต็มรอบ 2026-12-24 (TESTER — ทุก account Service ตาม TEST-DATA-MASTER, click/fill จริง)

> วิธี: Playwright real browser บน deployed · กรอก/คลิกจริงผ่าน UI เท่านั้น · ถ้าเจอปัญหา DB ให้หยุดและรายงาน MBA

### บัญชีที่ทดสอบ (Service module)

| Account (TEST-DATA-MASTER) | shopCode | ผลล็อกอิน | หมายเหตุ |
|---|---|---|---|
| U18 `owner.service@exu.example.test` / `Test@EX2618` | `RSUAAAX` (S09) | ✅ สำเร็จ | เข้า `/staff/dashboard` ได้ |
| U18 same email | `RSUBBBX` (S10) | ✅ สำเร็จ (หลัง MBA แก้ DB) | รีเทส 2026-12-25 หลัง MBA แก้แล้ว: login เข้า dashboard ได้ + ตรวจฟีเจอร์หลักผ่าน (ดูตารางด้านล่าง) · หลักฐาน login: [retest25-filled](screenshots/retest25-U18-RSUBBBX-login-filled.png) · [retest25-after](screenshots/retest25-U18-RSUBBBX-after-login.png) |

### ผลตรวจฟีเจอร์ (U18 / RSUAAAX — คลิก/กรอกจริง)

| ฟีเจอร์ | ผล | หลักฐาน |
|---|---|---|
| Login U18 RSUAAAX | ✅ | [sweep-login-filled](screenshots/sweep-U18-RSUAAAX-login-filled.png) · [sweep-after-login](screenshots/sweep-U18-RSUAAAX-after-login.png) |
| Dashboard | ✅ เปิดได้ | [sweep-u18-dashboard](screenshots/sweep-u18-dashboard.png) |
| Bookings list | ✅ เปิดได้ | [sweep-u18-bookings](screenshots/sweep-u18-bookings.png) |
| Booking create (กรอกชื่อ/โทร/วันเวลา/หมายเหตุ+บันทึก) | ✅ กรอกและบันทึกได้ | [booking-form](screenshots/sweep-u18-booking-form.png) · [booking-filled](screenshots/sweep-u18-booking-filled.png) · [booking-saved](screenshots/sweep-u18-booking-saved.png) |
| Contracts list + เปิดฟอร์ม + กรอก | ✅ เปิด/กรอกได้ | [contracts](screenshots/sweep-u18-contracts.png) · [contract-form](screenshots/sweep-u18-contract-form.png) · [contract-filled](screenshots/sweep-u18-contract-filled.png) |
| Reminders | ✅ เปิดได้ | [sweep-u18-reminders](screenshots/sweep-u18-reminders.png) |
| Products | ✅ เปิดได้ | [sweep-u18-products](screenshots/sweep-u18-products.png) |
| Users | ✅ เปิดได้ | [sweep-u18-users](screenshots/sweep-u18-users.png) |
| Settings + tabs 3 แท็บ | ✅ เปิด/สลับได้ | [settings](screenshots/sweep-u18-settings.png) · [tab1](screenshots/sweep-u18-settings-tab1.png) · [tab2](screenshots/sweep-u18-settings-tab2.png) · [tab3](screenshots/sweep-u18-settings-tab3.png) |
| Category create (กรอก “ซ่อมรถ U18” + เพิ่ม) | ✅ | [cat-filled](screenshots/sweep-u18-category-filled.png) · [cat-saved](screenshots/sweep-u18-category-saved.png) |
| Help | ✅ เปิด/เห็นฟอร์ม | [sweep-u18-help](screenshots/sweep-u18-help.png) |
| Legal (terms/privacy/legal) | ✅ เปิดได้ | [terms](screenshots/sweep-u18-terms.png) · [privacy](screenshots/sweep-u18-privacy.png) · [legal](screenshots/sweep-u18-legal.png) |
| Logout | ✅ ออกจากระบบกลับหน้า login | [after-logout](screenshots/sweep-u18-after-logout.png) |

### ผลตรวจฟีเจอร์ (U18 / RSUBBBX S10 — คลิก/กรอกจริง, 2026-12-25 หลัง MBA แก้)

| ฟีเจอร์ | ผล | หลักฐาน |
|---|---|---|
| Login U18 RSUBBBX | ✅ | [retest25-login-filled](screenshots/retest25-U18-RSUBBBX-login-filled.png) · [retest25-after-login](screenshots/retest25-U18-RSUBBBX-after-login.png) |
| Dashboard | ✅ เปิดได้ | [retest25-s10-dashboard](screenshots/retest25-s10-dashboard.png) |
| Bookings list | ✅ เปิดได้ | [retest25-s10-bookings](screenshots/retest25-s10-bookings.png) |
| Booking create (กรอกชื่อ/โทร/วันเวลา/หมายเหตุ+บันทึก) | ✅ กรอกและบันทึกได้ | [retest25-s10-booking-form](screenshots/retest25-s10-booking-form.png) · [retest25-s10-booking-filled](screenshots/retest25-s10-booking-filled.png) · [retest25-s10-booking-saved](screenshots/retest25-s10-booking-saved.png) |
| Contracts list + เปิดฟอร์ม + กรอก | ✅ เปิด/กรอกได้ | [retest25-s10-contracts](screenshots/retest25-s10-contracts.png) · [retest25-s10-contract-form](screenshots/retest25-s10-contract-form.png) · [retest25-s10-contract-filled](screenshots/retest25-s10-contract-filled.png) |
| Reminders | ✅ เปิดได้ | [retest25-s10-reminders](screenshots/retest25-s10-reminders.png) |
| Products | ✅ เปิดได้ | [retest25-s10-products](screenshots/retest25-s10-products.png) |
| Users | ✅ เปิดได้ | [retest25-s10-users](screenshots/retest25-s10-users.png) |
| Settings + tabs 3 แท็บ | ✅ เปิด/สลับได้ | [retest25-s10-settings](screenshots/retest25-s10-settings.png) · [tab1](screenshots/retest25-s10-settings-tab1.png) · [tab2](screenshots/retest25-s10-settings-tab2.png) · [tab3](screenshots/retest25-s10-settings-tab3.png) |
| Category create (กรอก “ล้างแอร์ S10 retest” + เพิ่ม) | ✅ | [retest25-s10-category-filled](screenshots/retest25-s10-category-filled.png) · [retest25-s10-category-saved](screenshots/retest25-s10-category-saved.png) |
| Logout | ✅ ออกจากระบบกลับหน้า login | [retest25-s10-after-logout](screenshots/retest25-s10-after-logout.png) |

### ปัญหาที่พบรอบนี้
- ✅ S10 `RSUBBBX` ล็อกอินได้แล้วหลัง MBA แก้ DB (รีเทส 2026-12-25 ผ่าน)
- ✅ LOGIN-U18 redirect ค้างหน้า login (เคยไม่คงที่) — รีเทสหลัง deploy 6/6 ผ่าน (RSUAAAX+RSUBBBX อย่างละ 3 รอบ) ปิดได้
- 🟠 LOGIN-U18-NOSHOPCODE: อีเมล U18 มี 2 ร้าน แต่ถ้าไม่ใส่รหัสร้าน ระบบตอบ 401 "อีเมลหรือรหัสผ่านไม่ถูกต้อง" โดยไม่ขึ้น prompt ให้ใส่รหัสร้าน (ผู้ใช้สับสน)

## 12) หมายเหตุ

- หน้า `/staff/*` ต้องล็อกอินก่อน; `/terms`, `/privacy`, `/legal`, `/help`, `/register` เปิดได้โดยไม่ต้องล็อกอิน; `/login` เมื่อล็อกอินอยู่จะเด้งไป dashboard
- ภาพชุดนี้ถ่ายใหม่ทั้งหมด 2026-12-23 (ลบภาพเก่าชุดก่อนหน้าออกแล้ว) ด้วย browser จริง (Playwright + Chromium) บน deployed
- `shopCode` ใช้เฉพาะกรณีอีเมลทดสอบร่วม (`admin@mbsuite.app` ฯลฯ) ที่อยู่หลายร้าน · การทดสอบรอบนี้สมัครร้านทดสอบใหม่ `R4WVE83` (ข้อมูลทดสอบ 100%)
