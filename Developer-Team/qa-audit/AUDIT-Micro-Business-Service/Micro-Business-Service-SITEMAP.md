# Site Map ละเอียด — Micro-Business-Service

> ตรวจจริงด้วย browser บน deployed 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 14/14 route) · ภาพมือถือ: `screenshots-mobile/` (390×844) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> URL: https://micro-business-service.vercel.app · บัญชีที่ใช้: QA Owner (ผู้ดูแล)

## สรุป

- **14 route patterns** (นับจาก `app/**/page.tsx`) แบ่งเป็น Staff/Operations 7 · Legal & Support 4 · Auth/Public 3 (รวมหน้าแรก `/`)
- เปิดคลิกจริงครบทั้ง 14 route (2026-12-21) ด้วยบัญชี QA Owner
- ✅ ใช้งานได้ปกติ 11 · 🟠 มีปัญหา 3 ข้อ → รีเทสต์ 2026-12-21: แก้แล้ว 2 (sidebar, placeholder) · ยังเหลือโหลดช้า 1 · พบหน้า `/register` สมัครไม่ได้ (ภายหลังแก้ใน `fa2ce0e`; `AGENTS.md` ระบุ self-registration เป็น drift รอทบทวน ไม่ใช่ product design)
- **รีเทสต์รอบ 2 (2026-12-23, deploy `fa2ce0e`, วัดสดที่ 390px):** Blocker สมัครผ่านหน้าเว็บ ✅ · PWA manifest ✅ (ขาด theme-color meta) · drawer ESC/focus trap ✅ · touch target ⚠️ บางส่วน (ลิงก์การ์ดยัง 20px) · `100dvh`/reduced-motion/focus-visible ✅ · Safe area ⚠️ บางส่วน · ยังเหลือ table wrapper, CSP, register limiter, session revoke, API cache-control, bridge key secret, max length, โหลดช้า
- มี API routes อีกหลายตัวใต้ `app/api/**` (auth, bookings, contracts, products, users, settings, upload, bridge-sync ฯลฯ) — ไม่นับเป็นหน้าเว็บ จึงไม่อยู่ใน sitemap นี้
- ✅ **Terms/Privacy/Help/Legal อยู่ใน staff sidebar ครบแล้ว** (`components/staff/shell.tsx:20-22`, รีเทสต์ 2026-12-21) — ข้อความเดิม "Terms/Privacy ไม่มีใน sidebar" ในหัวข้อ 5/8 เป็นสถานะก่อนแก้ (historical)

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
| [`/staff/dashboard`](screenshots/staff__dashboard.png) | ภาพรวมงานบริการ — บริการที่เปิดใช้งาน 0 · คิวรอยืนยัน 1 · นัดหมายที่กำลังดำเนินการ · เอกสารและการต่ออายุ | ✅ |
| [`/staff/bookings`](screenshots/staff__bookings.png) | นัดหมาย (รายการ + ปุ่มเพิ่มนัดหมาย · แท็บนัดหมายใช้งาน/ทั้งหมด) | 🟠 SERVICE-21-01 |
| [`/staff/contracts`](screenshots/staff__contracts.png) | เอกสารและการต่ออายุ (รายการเอกสาร + เพิ่มเอกสาร + ส่งข้อมูลบัญชีที่กำลังซ่อม) | 🟠 SERVICE-21-01 |
| [`/staff/reminders`](screenshots/staff__reminders.png) | แจ้งเตือนต่ออายุ — สรุป "รอการจัดการ 0 / เสร็จสิ้น 0" | 🟠 SERVICE-21-01 |
| [`/staff/products`](screenshots/staff__products.png) | จัดการรายการบริการ — empty state "ยังไม่มีหมวดหมู่บริการ" + ลิงก์ไปสร้างหมวดหมู่ | 🟠 SERVICE-21-01 |
| [`/staff/users`](screenshots/staff__users.png) | จัดการพนักงาน — QA Owner 4 (ผู้ดูแล) + ปุ่มปิดใช้งาน | 🟠 SERVICE-21-01 |
| [`/staff/settings`](screenshots/staff__settings.png) | ตั้งค่าธุรกิจ 3 แท็บ: หมวดหมู่บริการ · ข้อมูลธุรกิจ · เชื่อมต่อ Core | ✅ |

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

> ตรวจตาม skill `webapp-ux-ui-acceptance` + Modern Web Guidance (`form-factor-adaptation`, `responsive-design`, `navbar`) · รายงานเต็ม: [`Micro-Business-Service-MOBILE-AUDIT.md`](Micro-Business-Service-MOBILE-AUDIT.md) · ภาพมือถือ: [`screenshots-mobile/`](screenshots-mobile/)

**ผลตัดสิน: ผ่านมีเงื่อนไข** (อัปเดตหลัง `fa2ce0e`) — ใช้งานบนมือถือได้จริงทุกหน้า, PWA manifest มีแล้ว (ยังขาด theme-color meta) · ยังค้าง SVC-M-02 (table wrapper) และ safe-area top/bottom

| ตัวชี้วัด | 320px | 390px | 1440px |
|---|---|---|---|
| หน้าไม่มี horizontal overflow | 13/13 | 13/13 | 13/13 |
| viewport meta ถูกต้อง | ✅ | ✅ | ✅ |
| เป้ากดหลัก ≥ 44px บน touch | ⚠️ | ⚠️ | ไม่บังคับ (เมาส์) |

**ข้อบกพร่องเด่น (อัปเดตล่าสุด):** ยังค้าง = ตาราง `overflow-x-auto` โฟกัสคีย์บอร์ดไม่ได้/ไม่มีชื่อ (SVC-M-02) · safe-area top/bottom + `viewport-fit=cover` · `text-wrap` · โหลดช้า · meta theme-color · แก้แล้ว = drawer ESC/focus trap, PWA manifest, sidebar ครบ, dvh, reduced-motion, focus-visible · เป้ากด = บางส่วน (ปุ่ม/nav ผ่าน, ลิงก์การ์ด dashboard ~20px)

**ยังไม่ได้ตรวจ:** contrast จริง · tab order ทั้งหน้า · screen reader · zoom 200% · Safari/iOS จริง · ตารางข้อมูลจริงบนมือถือ (ใน headless ข้อมูลยังไม่ขึ้นตอนวัด)

## 7) Security Review

> รายงานเต็ม: [`Micro-Business-Service-SECURITY-REVIEW.md`](Micro-Business-Service-SECURITY-REVIEW.md) · static source review + live header check 2026-12-21

- **ไม่พบ Critical/High ที่ยืนยันได้** · Medium 3 · Low 5 · Informational หลายข้อ
- **ผ่าน:** ทุก API ธุรกิจใช้ `requireRole()` + tenant จาก session · query มี `companyId` ทุกจุด · parameterized SQL ทั้งหมด · อัปโหลดตรวจ magic bytes + private blob + เสิร์ฟเฉพาะรูปของร้าน · ไม่มี secret ใน git · `pnpm audit --prod` ไม่พบช่องโหว่ที่รู้จัก · headers (nosniff, frame DENY, HSTS, referrer, permissions) ถูกส่งจริง
- **ควรแก้ (Medium):** ไม่มี CSP · register rate limit เป็น in-memory ต่อ instance · สมัครแล้วไม่ยืนยันอีเมลและไม่มี flow รีเซ็ตรหัสผ่าน
- **ควรพิจารณา (Low):** JWT 7 วันไม่ถูก revoke เมื่อเปลี่ยนรหัสผ่าน/ logout ฝั่ง server · `X-Forwarded-For` ค่าแรกอาจปลอมได้ · ไม่มี CSRF token (พึ่ง SameSite=Lax) · API ตอบ `Cache-Control: public` · bridge key ใช้ `SESSION_SECRET` ร่วมกับ JWT · ฟิลด์ข้อความบางจุดไม่จำกัดความยาว
- **ยังไม่ได้ตรวจ:** pentest/dynamic exploit, MBS Core/Admin, cookie flags จาก Set-Cookie จริง, XFF spoofing บน Vercel

## 8) รีเทสต์สถานะการแก้ไข (2026-12-21) — HISTORICAL (ก่อน `fa2ce0e` · ถูกแทนที่ด้วยหัวข้อ 9)

> ตรวจบน deployed ใหม่ (390px mobile emulation) + ตรวจโค้ด/commit ล่าสุดของ repo แอป · หลักฐานภาพ: `screenshots-retest/`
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

> เปิด deployed ที่ 390×844, touch emulation, headless Chrome ของเราเอง · ร้านทดสอบใหม่ `RN74RBN` · ภาพ: `screenshots-live-2026-12-23/`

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

## 10) หมายเหตุ

- หน้า `/staff/*` ต้องล็อกอินก่อน; `/terms`, `/privacy`, `/legal`, `/help`, `/register` เปิดได้โดยไม่ต้องล็อกอิน; `/login` เมื่อล็อกอินอยู่จะเด้งไป dashboard
- ภาพทั้งหมดถ่ายที่ viewport เดียวกันด้วย browser จริง ไม่ได้ตัดสินจากโค้ดหรือความจำ
- `shopCode` ใช้เฉพาะกรณีอีเมลทดสอบร่วม (`admin@mbsuite.app` ฯลฯ) ที่อยู่หลายร้าน · การทดสอบรอบใหม่ใช้ร้านที่สมัครใหม่: `R57D3F8` (API, 2026-12-21) · `RPQQ4YK` (คลิกฟอร์ม) · `RN74RBN` (API) (2026-12-23)
