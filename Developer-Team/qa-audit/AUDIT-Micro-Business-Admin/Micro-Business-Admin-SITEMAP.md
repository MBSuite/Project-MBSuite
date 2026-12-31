# Site Map ละเอียด — Micro-Business-Admin (MBA)

> ตรวจจริงด้วย browser (local dev server) ณ 2026-12-21 · MODE: TESTER → DEV(FIX) → TESTER-RETEST · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 18/18) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> **ตรวจซ้ำ 2026-12-23 (รอบล่าสุด):** เปิด deployed `https://micro-business-admin.vercel.app` ด้วย browser จริง คลิกจริง/กรอกข้อมูลจริงทุกหน้า (public + admin หลัง login `superadmin@exa.example.test`) แล้วถ่ายภาพหลักฐานใหม่แทนชุดเดิมครบ 18 ไฟล์ใน `screenshots/` (ชื่อไฟล์คงเดิม ยกเว้น license detail เปลี่ยนจาก ID 2 → ID 1 ตามข้อมูลจริงใน DB)
> โปรเจกต์/โค้ดที่เชื่อมโยง: `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` (Next.js 16 App Router) · โฟลเดอร์ audit นี้อยู่ในขอบเขตงานเดียวกัน · URL รอบ snapshot local: `http://localhost:3105` (เป็นพอร์ตที่ตั้งเองของรอบตรวจ 2026-12-21 ไม่ใช่ default — `npm run dev` ปกติเปิด `http://localhost:3000` ตาม `package.json`/`README.md`) · บัญชีที่ใช้: MBSuite Core test account (superadmin)
> อัปเดตเอกสารล่าสุด 2026-12-30 (รอบ 2): ตรวจซ้ำแบบอ่านโค้ด `401b2e6` + SELECT Neon read-only + `/api/health`/API probe แบบไม่มี credential (ไม่ใช่การคลิก UI หรือ UAT ใหม่) — เนื้อหาตารางหน้า/UX ด้านล่างเป็น **snapshot 2026-12-23** ส่วนประเด็น security/จำนวน API route/2FA/พอร์ตที่เปลี่ยนไปได้เติมหมายเหตุ 2026-12-30 กำกับไว้แล้ว อย่าอ่านตัวเลข snapshot เดิมเป็นข้อมูลวันนี้

## สรุป

- **18 route patterns** (นับจาก `app/**/page.tsx`; dynamic `[id]` นับเป็น 1 pattern) แบ่งเป็น public/login 6 · admin 12
- ตรวจซ้ำ deployed 2026-12-23: คลิกเปิดจริงครบทุกหน้า (รวม `/login` redirect และ `/admin/licenses/2` ที่ตอนนี้เป็น not-found) + กรอกข้อมูลจริงในฟอร์มหลัก + ถ่ายภาพหลักฐานใหม่ 18 ไฟล์
- ✅ ใช้งานได้ปกติ 17 · ↪ 1 หน้า redirect ตามดีไซน์ (`/login` → `/`) · ℹ️ `/admin/licenses/2` = not-found (ข้อมูลปัจจุบันมีแค่ ID 1)
- ✅ ปัญหาเดิม MBA-21-01..06 ไม่พบซ้ำในรอบนี้; 🟠 คงค้างนโยบายช่องทางติดต่อ `/help` (อีเมลอย่างเดียว ยังไม่ครบฟอร์ม+Discord ตามนโยบาย)
- UX/UI Acceptance (WCAG 2.2 AA · Nielsen · design): **ผ่าน** — ไม่มี S1/S2 ค้าง, E เฉลี่ย 3.5/5 · mobile 360/768 ตรวจโดย QA บน deployed (ยังไม่มีภาพหลักฐาน) · automated a11y scan ยังไม่ได้ตรวจ (ดูหัวข้อ 10)
- Security review (source review): ไม่พบ Critical/High (ขอบเขตรีวิว 2026-12-21) · **อัปเดต 2026-12-23 (snapshot):** แก้แล้ว token compare + login rate limit (DB) · **อัปเดต 2026-12-30 (รอบ 2 ตรวจจากโค้ด `401b2e6` + `/api/health` + probe ไม่ใช่คลิก UI):** JWT revoke ทำบางส่วนแล้ว (`d1a879b` ใช้ `password_changed_at` กัน API `/api/admin/*`+`/api/mcp` แต่ `proxy.ts` และ `PUT users/[id]` ยังไม่ครอบคลุม) · มี API route เพิ่ม `security/step-up` และ `security/enroll` (20 ไฟล์) และ step-up guard บน issue/renew/revoke เมื่อเปิด TOTP (ตอนนี้ `0/60` ยังไม่มีบัญชีเปิด) · **Drift ใหม่:** `/api/license/verify` บน deployed ตอบ 401 เสมอเพราะไม่ได้ตั้ง `MBS_LICENSE_VERIFY_TOKEN` บน Vercel (`verifyTokenConfigured:false`) · ยังเปิด CSP `unsafe-inline`, proxy rate limit in-memory, slug `permissions/me`, revoke event นอก transaction (ดูหัวข้อ 11 + รายงานฉบับเต็ม)
- ล็อกอิน/ข้อมูล 2026-12-21: `admin@mbsuite.app` ✅ · `superadmin@exa.example.test` (U01) ✅ · companies 1 · users 2 · shops 2 · active license 1 (ดูหัวข้อ 12)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ |
|---|---|---|---|---|
| MBA-21-01 | `/admin/*` ทุกหน้า | Sidebar เดิมมีแค่ 6 เมนู ไม่มีลิงก์ Terms / Privacy / Support → **แก้แล้ว:** เพิ่มกลุ่ม "เอกสารและช่วยเหลือ" (Terms · Privacy · Help) ต่อจากเมนูหลักใน sidebar | ✅ แก้แล้ว | ต้องมีลิงก์ 3 หน้าใน sidebar |
| MBA-21-02 | `/help` | ช่องทางติดต่อแสดงแค่ "อีเมล: ติดต่อผู้ดูแลร้านของท่าน" → **แก้แล้ว:** ใช้ `SUPPORT_EMAIL` ถ้าตั้งค่าไว้ ไม่เช่นนั้น fallback เป็น `mailto:grids@microtronic.biz` (ยืนยันในโค้ด `app/help/page.tsx` แล้ว) | ✅ แก้แล้ว | ต้องมีช่องทางติดต่อที่กดได้จริง |
| MBA-21-03 | `/privacy`, `/legal` | ผู้ควบคุมข้อมูลขึ้น placeholder → **แก้แล้ว:** `COMPANY_INFO` = บริษัท ไมโครทรอนิก (ไทยแลนด์) จำกัด · เลขผู้เสียภาษี `0105561182888` · ที่อยู่ 136/34 ถนนประดิพัทธ์ แขวงพญาไท เขตพญาไท กรุงเทพฯ 10400 · `grids@microtronic.biz` · `https://microtronic.biz` (เบอร์โทรเว้นว่างตามนโยบายช่องทางติดต่อ) | ✅ แก้แล้ว | ต้องเป็นข้อมูลนิติบุคคลจริงครบตาม PDPA |
| MBA-21-06 | `/terms`, `/privacy` | ชื่อผู้ให้บริการขึ้นซ้ำคำ: "บริษัท **บริษัท** ไมโครทรอนิก (ไทยแลนด์) จำกัด" → **แก้แล้ว (`b0812b8`):** เหลือ "บริษัท ไมโครทรอนิก (ไทยแลนด์) จำกัด" ทั้ง 2 จุด | ✅ แก้แล้ว | ต้องแสดงชื่อบริษัทครั้งเดียว
| MBA-21-04 | `/admin/*` ตารางข้อมูล | ข้อความในตารางสี `#ededed` บนพื้นขาว อ่านไม่ออก เพราะ `globals.css` สลับ `--foreground` ตาม `prefers-color-scheme: dark` ทั้งที่แอปเป็น light theme | 🔴 Blocker (แก้แล้ว) | ข้อความต้องมี contrast อ่านออก |

> MBA-21-04 แก้ในรอบนี้: ลบ dark-mode override ใน `app/globals.css` แล้วตรวจซ้ำด้วย browser — สีข้อความกลับเป็น `#171717` อ่านออกทุกตาราง (commit `bca754e`)

## 1) Public / Login

| Route (คลิกดูภาพ) | หน้าคืออะไร (เห็นบนจอ) | สถานะ |
|---|---|---|
| [`/`](screenshots/home.png) | หน้า Login หลักของ MBA — ฟอร์มอีเมล/รหัสผ่าน, ปุ่มแสดงรหัส, ลิงก์ Terms/Privacy/Help ท้ายฟอร์ม, พื้นหลัง `login-bg.jpg` | ✅ |
| [`/login`](screenshots/login.png) | ทางลัดเก่า → redirect ไป `/` (ภาพเดียวกับหน้า Login) | ↪ redirect |

## 2) Admin Dashboard

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin`](screenshots/admin.png) | Dashboard รวม: การ์ด Shops / Users / Permissions / Licenses + Quick Stats | ✅ |

## 3) Licenses

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin/licenses`](screenshots/admin__licenses.png) | รายการ License ทั้งหมด + ตัวกรอง + ปุ่ม Issue License | ✅ |
| [`/admin/licenses/issue`](screenshots/admin__licenses__issue.png) | ฟอร์มออก License ใหม่ (ค้น/เลือกลูกค้า, Core Tier, Mode, วันหมดอายุ, ตารางราคา 3 ระดับ) | ✅ |
| [`/admin/licenses/1` (ตัวอย่าง)](screenshots/admin__licenses__1.png) | รายละเอียด License (ภาพใหม่ 2026-12-23 จาก deployed: ID 1 `Your Company` STANDARD Active) — ข้อมูล license, Actions ยืนยันโดยมนุษย์ (Verify/Renew/Revoke), Subscription History. หมายเหตุ: `/admin/licenses/2` ที่เคยมีภาพเก่า ปัจจุบันแสดง "License not found" เพราะ DB มี license เดียว | ✅ |

**ทดสอบออก License ผ่าน UI 2026-12-23 (50 ราย):** สร้าง L01–L50 จริงผ่านหน้า Issue License (ดู `TEST-DATA-MASTER.md` ข้อ 19) · ภาพหลักฐาน [`license-test__list.png`](screenshots/license-test__list.png) · [`license-test__detail-L01.png`](screenshots/license-test__detail-L01.png) · คู่มือทีละขั้น [`LICENSE-TEST-MANUAL.md`](LICENSE-TEST-MANUAL.md)
- Renew (แก้ไข) ทดสอบแล้วที่ L12 · Revoke ("ลบ") ทดสอบแล้วที่ L50 แล้วออกคืน
- ข้อจำกัดที่พบ: MBA ไม่มีหน้าสร้าง company (ต้องสมัครที่ Core `/register` ก่อน) · ช่องวันหมดอายุต้องพิมพ์ MMDDYYYY เอง · ไม่มีปุ่ม Delete

## 4) เส้นร้านค้า / License Line

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin/merchant-lines`](screenshots/admin__merchant-lines.png) | ตารางเชื่อม Company + License + สาขาร้านลูก + Users + Core tier/สถานะ + วันหมดอายุ | ✅ |

## 5) ร้านกลาง (Core Shops)

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin/shops`](screenshots/admin__shops.png) | ตารางร้านกลาง Core Shop + ปุ่ม Create Shop | ✅ |
| [`/admin/shops/create`](screenshots/admin__shops__create.png) | ฟอร์มสร้างร้านกลาง (Name, Slug, Email, Phone, Address, City, Province …) | ✅ |
| [`/admin/shops/[id]/edit`](screenshots/admin__shops__edit__1.png) | ฟอร์มแก้ไขร้าน (ตัวอย่าง ID 1 "Default Admin Shop") — slug แก้ไม่ได้ | ✅ |

## 6) Users

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin/users`](screenshots/admin__users.png) | ตารางผู้ใช้ + ปุ่ม Create User + ช่องค้นหา | ✅ |
| [`/admin/users/create`](screenshots/admin__users__create.png) | ฟอร์มสร้างผู้ใช้ (Email, Password, Confirm, ชื่อ, Phone, Role …) | ✅ |
| [`/admin/users/[id]/edit`](screenshots/admin__users__edit__1.png) | ฟอร์มแก้ไขผู้ใช้ (ตัวอย่าง ID 1 admin@mbsuite.app) — Email แก้ไม่ได้, Name, Role, Status | ✅ |

## 7) Permissions

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/admin/permissions`](screenshots/admin__permissions.png) | ตารางสิทธิ์ระบบ (Name · Slug · Module) + ตัวกรองตาม Resource | ✅ |

## 8) Legal / Help

| Route (คลิกดูภาพ) | หน้าคืออะไร | สถานะ |
|---|---|---|
| [`/terms`](screenshots/terms.png) | ข้อกำหนดการให้บริการ | ✅ |
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว | ✅ |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมายและการติดต่อ | ✅ |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน | ✅ MBA-21-02 แก้แล้ว |

## 9) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ✅ มี (sidebar กลุ่ม "เอกสารและช่วยเหลือ" · คลิกจาก `/admin` แล้วไปถึงจริง) | 12 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · ทรัพย์สินทางปัญญา · การคืนเงินและการยกเลิก · กฎหมายที่ใช้บังคับ |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ✅ มี (sidebar กลุ่ม "เอกสารและช่วยเหลือ" · คลิกจาก `/admin` แล้วไปถึงจริง) | 11 หัวข้อครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · **ติดต่อผู้ควบคุมข้อมูล / DPO (มีที่อยู่ + อีเมล PDPA)** · แก้ไขนโยบาย |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ✅ มี (sidebar กลุ่ม "เอกสารและช่วยเหลือ" · คลิกจาก `/admin` แล้วไปถึงจริง) | ช่องทางติดต่อ (`grids@microtronic.biz` mailto) · คำถามที่พบบ่อย 3 ข้อ · เอกสารที่เกี่ยวข้อง — 🟠 ยังมีแค่อีเมล ขณะที่นโยบาย `01-DOCS/SUPPORT-CHANNEL-POLICY-2026-12-21.md` กำหนดฟอร์มในแอป + Discord เป็นช่องทางหลัก |
| Sidebar (ที่ใส่ลิงก์ได้) | ✅ มีเฉพาะ `/admin/*` | ✅ มีครบ 3 ลิงก์ | `components/admin/Sidebar.tsx` = เมนูหลัก 6 รายการ + กลุ่ม "เอกสารและช่วยเหลือ" (Terms · Privacy · Help) · หน้า legal/help เองยังเป็น standalone ไม่มี sidebar ครอบ |

**สรุปให้พี่ฆัง:** ทั้ง 3 หน้ามีอยู่จริง ลิงก์ทั้ง 3 อยู่ใน sidebar ของ `/admin/*` แล้ว และทดสอบคลิกจริงจาก browser ผ่านครบ 3 ลิงก์ (Terms → `/terms` · Privacy → `/privacy` · Help → `/help`)

## 10) UX/UI Acceptance (WCAG 2.2 AA · Nielsen heuristics · คุณภาพงานออกแบบ)

### 1. ผลตัดสิน

**ผ่าน** — ไม่มี S1/S2/S3 ค้าง · คะแนนความสวยงามเฉลี่ย 3.5/5 · critical flow (login → ดูรายการ → เปิดฟอร์มแก้ไข → เปิด 3 หน้า legal จาก sidebar) ตรวจด้วยการคลิกจริงครบ

> อ้างอิงการปิดงาน: `Developer-Team/dev-queue/qa-2026-12-20/MBA-SITEMAP-FIXES-2026-12-21.md` (commit `0134f64` ใน repo MBSuite) · Admin commits `271833d` `8b23503` `f6ba9ad` `cd50358` `c7ba13c` `0269a14` `0c56fa2` `b0812b8` `e789388` (HEAD ณ 2026-12-23 = `889cf08`) · ตรวจยืนยันจากโค้ด/หน้าเว็บในเครื่อง + ภาพ deployed รอบล่าสุด 2026-12-23 ครอบคลุมทั้ง public และ admin (ล็อกอินจริงด้วย `superadmin@exa.example.test`, คลิก/กรอกข้อมูลจริง, ถ่ายภาพใหม่)

### 2. ขอบเขตที่ตรวจ / ยังไม่ได้ตรวจ

| ตรวจแล้ว (มีหลักฐาน) | ยังไม่ได้ตรวจโดยผม (ต้องมีวิธีตรวจ) |
|---|---|
| Desktop viewport 904×857 บน Chromium ผ่าน browser tool | Automated a11y scan ด้วย axe / Lighthouse — `browser.lighthouse` ใช้ไม่ได้ใน OpenCode (Node.js Lighthouse ไม่ได้ bundle) |
| Contrast ข้อความ sidebar (12.05:1) · หน้า legal (4.74:1) · help (7.81:1) | Screen reader (NVDA/VoiceOver) และการกด Tab ไล่ทั้งหน้าแบบเต็ม |
| เป้ากดลิงก์ sidebar 56×55 px (ผ่าน ≥24 และ ≥44) | Core Web Vitals / INP จริง, โหลดช้า, เน็ตหลุด, error state |
| Focus ring ของลิงก์ sidebar (หลังแก้: ขาว 2px, offset 2px) | Zoom 200% / 320px · Safari และ Edge |
| ไม่มี horizontal overflow ที่ 904px · heading h1 เดียว + h2 ตามส่วน | keyboard trap, การกรอกฟอร์มยาว, การกดซ้ำ/refresh |
| คลิก Terms / Privacy / Help จาก sidebar แล้วไปถึงจริง | — |
| **รายงานจากทีม QA (ไม่ใช่ผมตรวจ):** mobile 360/768 px บน deployed `/terms` ไม่มี horizontal overflow (`scrollW 345 ≤ 360`, `753 ≤ 768`) — ตาม `Developer-Team/dev-queue/qa-2026-12-20/MBA-SITEMAP-FIXES-2026-12-21.md` (commit `0134f64`) ไม่มีภาพหลักฐานในเครื่อง และผมไม่มี viewport emulation จึงตรวจซ้ำเองไม่ได้ | |

### 3. ข้อบกพร่อง (เรียงตามระดับ)

| ID | ระดับ | หน้า/จุด | สิ่งที่พบ (หลักฐาน) | เกณฑ์ | วิธีแก้ | วิธีตรวจซ้ำ |
|---|---|---|---|---|---|---|
| MBA-21-02 | S2 Major (แก้แล้ว) | [`/help`](screenshots/help.png) | เดิมไม่มีช่องทางติดต่อจริง → **แก้แล้ว:** fallback `mailto:grids@microtronic.biz` ใน `app/help/page.tsx` (ใช้ `SUPPORT_EMAIL` ถ้าตั้งค่า) | หน้าซัพพอร์ตต้องมีช่องทางติดต่อที่ใช้ได้ | — (แก้แล้ว) | เปิด `/help` ต้องเห็นอีเมลที่กดได้ |
| MBA-21-03 | S2 Major (แก้แล้ว) | [`/privacy`](screenshots/privacy.png), [`/legal`](screenshots/legal.png) | เติมชื่อบริษัท/ที่อยู่/เลขผู้เสียภาษี/อีเมล/เว็บไซต์แล้ว (เบอร์โทรเว้นว่างตามนโยบาย) | PDPA ต้องระบุผู้ควบคุมข้อมูลจริง | — (แก้แล้ว) | เปิด 2 หน้า ต้องไม่เหลือ `[...]` |
| MBA-21-06 | S3 Minor (แก้แล้ว) | [`/terms`](screenshots/terms.png), [`/privacy`](screenshots/privacy.png) | ชื่อผู้ให้บริการขึ้น "บริษัท บริษัท ไมโครทรอนิก…" → แก้แล้วใน `b0812b8` | ข้อความต้องถูกต้อง อ่านไม่สะดุด | — (แก้แล้ว) | เปิด 2 หน้า ต้องเห็นชื่อบริษัทครั้งเดียว |
| MBA-21-01 | S2 Major (แก้แล้ว) | [`/admin`](screenshots/admin.png) และทุกหน้า admin | เดิม sidebar ไม่มีลิงก์ Terms/Privacy/Help → เพิ่มกลุ่ม "เอกสารและช่วยเหลือ" แล้ว | ต้องมี 3 ลิงก์ใน sidebar | — (แก้แล้ว) | คลิก 3 ลิงก์จาก `/admin` ไปถึงครบ ✅ |
| MBA-21-04 | S2 Major (แก้แล้ว) | ตารางทุกหน้า admin | ข้อความ `#ededed` บนพื้นขาวเพราะ dark-mode override ใน `globals.css` | contrast ≥ 4.5:1 | ลบ dark-mode override (แก้แล้ว) | วัดสีข้อความ = `#171717` ✅ |
| MBA-21-05 | S3 Minor (แก้แล้ว) | ลิงก์ใน sidebar | Focus outline เดิมน้ำเงิน 1px บนพื้นเข้ม ≈ 2.7:1 | focus indicator ควร ≥ 3:1 | ใส่ `focus-visible:outline-2 outline-white` (แก้แล้ว) | โฟกัสด้วย Tab แล้ววัดสี outline ✅ |

### 4. คะแนนความสวยงาม (E1–E8, 1–5)

| ข้อ | คะแนน | เหตุผล |
|---|---|---|
| E1 ลำดับสายตา | 4 | Dashboard มีหัวเรื่องและ grouped cards ชัด; ตาราง list อ่านง่ายหลังแก้สี |
| E2 Layout/grid | 4 | Sidebar + main area สม่ำเสมอ; ฟอร์มกว้างอ่านสบาย |
| E3 Spacing | 3 | ระยะ padding ในตาราง/การ์ดสม่ำเสมอ แต่ตารางหนาแน่นและคอลัมน์สุดท้ายล้นออกนอกจอ |
| E4 Typography | 3 | ขนาดไม่เกิน 5 ระดับ, เนื้อหา 16px; แต่ label ไทย/อังกฤษผสมและบางตารางตัวเล็ก |
| E5 สี | 4 | หลังแก้ contrast ใช้สีตามบทบาท (น้ำเงิน primary, แดง danger, เขียว success) ชัด |
| E6 Consistency | 4 | ปุ่ม/การ์ด/ตารางหน้าตาเดียวกันทุกหน้า |
| E7 ความประณีต | 3 | หน้า list มี scroll แนวนอนในตาราง (min-w 900px) และบางคอลัมน์ถูกตัด |
| E8 เอกลักษณ์ | 3 | เป็น admin panel ที่เรียบและตรงงาน แต่แบรนด์ MBA ปรากฏแค่โลโก้ข้อความ |

เฉลี่ย **3.5/5**

### 5. สิ่งที่ทำได้ดี

- Sidebar มี active state ตามหน้าปัจจุบัน และมี aria-label/title ครบทุกลิงก์
- หน้า legal/help อ่านง่าย: h1 เดียว, h2 ตามหัวข้อ, contrast ผ่าน AA
- ฟอร์มมี label ทุกช่อง, ช่องที่แก้ไม่ได้ถูก disable พร้อมคำอธิบาย ("Email cannot be changed")
- ตาราง admin มี loading/empty state และยืนยันก่อนลบ (dialog)
- ข้อความภาษาไทย wrap ได้ปกติ ไม่ตัดสระ/วรรณยุกต์เพี้ยนในหน้าที่ตรวจ

### 6. รายการที่ต้องแก้ก่อนรับงาน

1. เก็บภาพหลักฐาน mobile 360/768 px เอง — ทีม QA รายงานว่า deployed `/terms` ไม่มี horizontal overflow แต่ยังไม่มีภาพในเครื่องและผมไม่มี viewport emulation
2. ตาราง `min-w-[900px]` ทำให้ต้อง scroll แนวนอนบนจอเล็ก — พิจารณา card layout บนมือถือ
3. รัน automated a11y scan (axe/Lighthouse) ในเครื่องที่มีเครื่องมือ ก่อนปิดงานถาวร

## 11) Web Security Review (source review · local · 2026-12-21)

> รายงานฉบับเต็มตามรูปแบบ MBSuite Security Review: [Micro-Business-Admin-SECURITY-REVIEW.md](./Micro-Business-Admin-SECURITY-REVIEW.md)
> **อัปเดต 2026-12-23 (`b0812b8`):** แก้แล้ว — token compare (`sha256` + `timingSafeEqual`) · login rate limit (ตัวนับใน Postgres, apply ตารางบน production Neon แล้ว) · ชื่อบริษัทซ้ำ
> **ยังเปิดอยู่:** JWT revoke · CSP `unsafe-inline` · rate limit ของ `proxy.ts` (ยัง in-memory) · `/api/admin/permissions/me` ใช้ slug `licenses.read` · revoke license เขียน audit event นอก transaction

### Scope
- Target / code area: `00-PRODUCTS/Micro-Business-Admin` — `proxy.ts`, `app/api/**`, `lib/**` (auth, jwt, session, db, permissions, mcp-core), `next.config.ts`
- Review type: **source review + static checks** (อ่านโค้ด/config, `npm audit --omit=dev`) ไม่ได้ทดสอบระบบจริงแบบ offensive
- Exclusions: Core / โมดูลร้านอื่น, production configuration, dev dependencies, live penetration testing

### Summary
ไม่พบประเด็น **Critical หรือ High** ในขอบเขตที่ตรวจ · ณ วันตรวจ 2026-12-21 พบ **Low 3 · Informational 4** · **อัปเดต 2026-12-23: ปิดแล้ว 2 ข้อ (rate limit ของ login → Postgres · token compare `/api/license/verify`) เหลือเปิด Low 2 · Informational 3** · จุดแข็งด้านความปลอดภัยมีชัดเจน: ทุก admin API ผ่าน `requirePermission()` (JWT → โหลดผู้ใช้ล่าสุดจาก DB → ตรวจ 2FA → ตรวจ CSRF Origin → ตรวจสิทธิ์), SQL ใช้ parameterized ทุกจุด, cookie เป็น HttpOnly/SameSite=Lax/Secure(prod), มี security headers + CSP, และไม่พบ secret ถูก track ใน Git

### Findings

#### [Low] Rate limit อยู่ในหน่วยความจำเครื่องเดียว — login: **ปิดแล้ว** / proxy: ยังเปิด
- Location: `app/api/auth/login/route.ts`, `proxy.ts` (`hits` Map)
- **Status 2026-12-23: login ปิดแล้ว (`b0812b8`)** — ตัวนับย้ายไปตาราง `login_rate_limits` ใน Postgres (`ON CONFLICT` upsert, 10 ครั้ง/นาที/IP) · ตาราง apply บน production Neon `neondb` แล้ว · **`proxy.ts` ยังเป็น in-memory Map** (120 req/นาที/IP)
- Evidence (เดิม 2026-12-21): ตัวนับเก็บใน process; login จำกัดตาม IP 10 ครั้ง/นาที ไม่มีตัวนับต่อบัญชี
- Preconditions and impact: ผู้โจมตีที่กระจาย IP หรือระบบรันหลาย instance อาจหลบได้ → เสี่ยง credential stuffing / brute force (ยังถูกหน่วงด้วย bcrypt cost 10)
- Recommended fix (ที่เหลือ): counter ต่อบัญชีและต่อ IP, พิจารณา lockout ชั่วคราว, ย้าย proxy rate limit ไป shared store
- Safe verification: ทดสอบใน local ด้วย request เกิน limit จาก IP เดียว แล้วยืนยันว่า 429

#### [Low] Session JWT เพิกถอนไม่ได้ (logout ล้างแค่ cookie) — Potential
- Location: `lib/jwt.ts` (`SESSION_MAX_AGE` = 1 วัน), `lib/session.ts`, `proxy.ts` (`isPrivileged(claims)`)
- Evidence: token ที่ยังไม่หมดอายุยังใช้ได้ต่อแม้ logout; proxy ตัดสินหน้า `/admin` จาก role ใน token ก่อนตรวจ DB (API ยังปลอดภัยเพราะ `requirePermission()` โหลดผู้ใช้ใหม่ทุก request)
- Preconditions and impact: ต้องได้ token ไป (เช่น เครื่องที่ถูกฝัง malware) → ใช้ได้สูงสุด 1 วัน; user ที่ถูกลด role อาจยังเปิดหน้า admin ได้แต่เรียกข้อมูลไม่ได้
- Recommended fix: token version / jti denylist ใน DB, ลดอายุ token, หรือ refresh แบบหมุนเวียน; ตรวจ role จาก DB ใน proxy ด้วย
- Safe verification: ออก token, logout, แล้วยิง request เดิมใน local → ควรได้ 401

#### [Low] CSP อนุญาต `script-src 'unsafe-inline'` (และ `'unsafe-eval'` ใน dev) — Confirmed (config)
- Location: `next.config.ts`
- Evidence: `script-src 'self' 'unsafe-inline'` ทุก environment
- Preconditions and impact: ลดพลังการกัน XSS ของ CSP (ยังมี React escaping และไม่มี `dangerouslySetInnerHTML` ในโค้ด)
- Recommended fix: ใช้ nonce-based CSP กับ inline bootstrap ของ Next.js; คง `unsafe-eval` เฉพาะ dev
- Safe verification: เปิดหน้าแล้วดู console ว่าไม่มี CSP violation

#### [Informational] Token ของ `/api/license/verify` เทียบด้วย `!==` (ไม่ constant-time) และไม่มี rate limit ใน route — **ปิดแล้ว 2026-12-23 (`b0812b8`)**
- Location: `app/api/license/verify/route.ts:17-22`
- Evidence (เดิม 2026-12-21): `if (!expected || !token || token !== expected)`; rate limit มีที่ proxy (120/นาที/IP) เท่านั้น
- **สถานะล่าสุด:** ใช้ `sha256` + `crypto.timingSafeEqual` แล้ว (ยืนยันจากโค้ด `889cf08`) · ยังไม่มี rate limit ใน route เอง (proxy เท่านั้น)
- Safe verification: unit test เทียบ token ถูก/ผิด

#### [Informational] CSRF Origin check เทียบเฉพาะ host
- Location: `lib/api-auth.ts` (`originIsValid`)
- Evidence: `new URL(origin).host === request.nextUrl.host` (ไม่เทียบ scheme)
- Impact: origin `http://host` จะผ่านในระบบที่ให้บริการ `https://host`; ผลจำกัดเพราะ cookie เป็น Secure + SameSite=Lax ใน production
- Recommended fix: เทียบกับ `request.nextUrl.origin` เต็ม

#### [Informational] Revoke license เขียน audit event นอก transaction
- Location: `lib/license-service.ts` (`revokeLicense`) — ตรวจโค้ด `889cf08` แล้วยังเป็นแบบเดิม
- Impact: UPDATE companies สำเร็จก่อน ถ้า INSERT event ล้มเหลวจะ log แล้วคืน `{ success: true }` → audit trail อาจขาด
- Recommended fix: รวมใน transaction เดียว หรือ retry/flag สำหรับ audit ที่ขาด

#### [Informational] `/api/admin/permissions/me` ใช้ slug `licenses.read`
- Location: `app/api/admin/permissions/me/route.ts:13` (ยืนยันจากโค้ด `889cf08`)
- Impact: endpoint สิทธิ์แต่ตรวจ `licenses.read` (admin/superadmin bypass อยู่แล้ว จึงไม่มีผลตอนนี้)
- Recommended fix: ใช้ `permissions.read` ให้ตรงเจตนา

#### [Informational] จุดที่ตรวจแล้วว่าแข็งแรง
- Cookie: HttpOnly · Secure(prod) · SameSite=Lax · path=/ · maxAge 1 วัน
- Login: ข้อความ error เดียวกันทุกกรณี (กัน enumeration), dummy hash, ไม่ log รหัสผ่าน
- Authorization: ทุก `/api/admin/*` ผ่าน `requirePermission()`; superadmin guard (ปิด superadmin คนสุดท้ายไม่ได้, ปิดบัญชีตัวเองไม่ได้, ให้ role admin/superadmin ได้เฉพาะ superadmin)
- SQL: parameterized ทุก query; interpolation เฉพาะ placeholder (`$n`), ชื่อ column จาก whitelist และชื่อตารางจาก allowlist คงที่
- MCP: ตรวจ permission ต่อ tool ผ่าน `withMcpAuth()` ไม่พึ่ง proxy อย่างเดียว

### Checks performed
- `grep -L requirePermission` ทุก `app/api/admin/**/route.ts` → ไม่มีไฟล์ที่ขาด auth
- ค้นหา `dangerouslySetInnerHTML` / `innerHTML` / `eval` / `new Function` / `child_process` → ไม่พบ
- ตรวจ SQL ที่ interpolate: ทุกจุดเป็น placeholder หรือ whitelist/allowlist
- `npm audit --omit=dev` → 0 vulnerabilities
- `git ls-files` ตรวจไฟล์ secret → มีแค่ `.env.example`
- อ่าน `proxy.ts`, `lib/{jwt,session,db,api-auth,mbs-permissions,superadmin-guard,password}.ts`, `api/auth/*`, `api/admin/*`, `api/license/verify`, `api/mcp` + `mcp-core/auth/*`
- `tsc --noEmit` และ `eslint` ผ่าน (ทำระหว่างงาน UX)

### Limitations
- ไม่ได้ทดสอบแบบ offensive/live (ไม่มี scope/การอนุมัติสำหรับการโจมตีระบบจริง) และไม่ได้ทดสอบ endpoint MCP ด้วย payload อันตราย
- Dependency audit ครอบเฉพาะ production deps ตาม advisory DB ปัจจุบัน
- ไม่ได้ตรวจ production configuration/secrets (อ่านเฉพาะชื่อ key)
- ไม่ได้ตรวจซับซ้อนระดับ Core หรือบริการภายนอก

> สรุปให้พี่ฆัง: ขอบเขตที่ตรวจจริงไม่พบช่องโหว่ระดับ Critical/High · สิ่งที่ควรเก็บก่อนขึ้น production คือ rate limit แบบ shared + การเพิกถอน session และ CSP แบบ nonce

## 12) ผลการล็อกอินและตรวจข้อมูล (2026-12-21)

> ตรวจจากหน้าเว็บจริงบน local dev (`http://localhost:3105`) · ไม่เขียนรหัสผ่านลงเอกสาร

| บัญชี | Role | ผลล็อกอิน | หมายเหตุ |
|---|---|---|---|
| `admin@mbsuite.app` | superadmin | ✅ สำเร็จ → `/admin` | บัญชีที่มีอยู่หลังรีเซ็ต DB |
| `superadmin@exa.example.test` (U01 ใน `TEST-DATA-MASTER.md` ข้อ 4) | superadmin | ✅ สำเร็จ → `/admin` | ตอนแรกไม่มีใน DB จึงสร้างผ่านหน้า Admin → Users → Create User (2026-12-21) |

ข้อมูลที่เห็นหลังรีเซ็ต (อ้างอิง `Developer-Team/dev-queue/qa-2026-12-20/DB-RESET-2026-12-21.md`):

| รายการ | ค่า |
|---|---|
| Companies | 1 (`Your Company`, id 1) |
| Users | 2 (`admin@mbsuite.app` · `superadmin@exa.example.test`) |
| Shops (Core Shops) | 2 (`Default Admin Shop` · `MCP Test Shop Updated`) |
| Licenses | 1 active (`Your Company`, ID 1, STANDARD, Active) · AUDIT 0 |
| `login_rate_limits` | มีตารางบน production Neon (`neondb`) แล้ว — apply 2026-12-23 ด้วย TOTP · 1 แถวจาก SQL test |

**ตรวจซ้ำแบบ read-only 2026-12-23** (production Neon `neondb`): companies 1 · users 2 · shops 2 · active licenses 1 · `login_rate_limits` 1 แถว · รอบนี้ไม่ได้ทดสอบล็อกอินซ้ำ (ผลล็อกอินด้านบนคือของ 2026-12-21)

## โฟลเดอร์ที่เก็บรูปภาพของเว็บนี้

| โฟลเดอร์ | มีอะไร | ใช้ที่หน้า |
|---|---|---|
| `Micro-Business-Admin/public/` | `favicon.png` (ไอคอน) · `login-bg.jpg` (พื้นหลังหน้า Login) | ทุกหน้า (favicon) · [`/`](screenshots/home.png) และ [`/login`](screenshots/login.png) |
| `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/screenshots/` | ภาพหน้าจอทุกหน้า (หลักฐานชุดนี้ 18 ภาพ; `home.png` กับ `login.png` เป็นไฟล์เดียวกันเพราะ `/login` redirect ไป `/`) | เอกสารนี้ |

> ไม่มีการใช้รูปภาพจากที่อื่นนอกจาก 2 ไฟล์ใน `public/` (ตรวจด้วย `find` ทั้งโปรเจกต์แล้ว)

## ภาคผนวก

- **Sitemap XML / robots.txt:** ❌ ยังไม่มีใน `public/` (มีแค่ `favicon.png`, `login-bg.jpg`) · มี metadata route `/manifest.webmanifest` จาก `app/manifest.ts` (PWA manifest ชื่อ MBSuite Admin)
- **API routes (ไม่ใช่หน้าเว็บ จึงไม่มีภาพ):** `/api/admin/licenses` · `/api/admin/licenses/[id]` · `/api/admin/licenses/[id]/renew` · `/api/admin/licenses/[id]/revoke` · `/api/admin/licenses/[id]/verify` · `/api/admin/merchant-lines` · `/api/admin/permissions` · `/api/admin/permissions/[id]` · `/api/admin/permissions/me` · `/api/admin/shops` · `/api/admin/shops/[id]` · `/api/admin/users` · `/api/admin/users/[id]` · `/api/auth/login` · `/api/auth/logout` · `/api/health` · `/api/license/verify` · `/api/mcp`
- **หมายเหตุการตรวจ:** เปิด URL จริงใน browser และถ่ายภาพหน้าจอจริง (ไม่ใช้ curl/script ตัดสิน UX) · หน้า `/admin/*` ต้องล็อกอินบัญชี Core role admin/superadmin (บัญชีที่เปิด 2FA ต้องเข้าผ่าน Core) · dynamic route ใช้ข้อมูลจริงเป็นตัวอย่าง: License ID 2, Shop ID 1, User ID 1 · `/terms` `/privacy` `/legal` `/help` เปิดได้โดยไม่ต้องล็อกอิน (`isPublicPath` ใน `proxy.ts`)
