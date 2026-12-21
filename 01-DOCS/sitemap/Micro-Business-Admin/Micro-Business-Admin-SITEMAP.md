# Site Map ละเอียด — Micro-Business-Admin (MBA)

> ตรวจจริงด้วย browser (local dev server) ณ 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 18/18 route patterns) · ทุก path ในเอกสารนี้มีลิงก์ไปภาพของหน้านั้น
> โปรเจกต์: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Admin` (Next.js 16 App Router + TypeScript + Tailwind)
> URL ที่ตรวจ: `http://localhost:3105` (รัน `npm run dev -- -p 3105` จากโค้ดในเครื่อง)
> บัญชีที่ใช้ตรวจ: บัญชีทดสอบ MBSuite Core (role `superadmin`) จาก `Developer-Team/README.md` — ไม่ระบุรหัสผ่านในเอกสารนี้
> หมายเหตุ: ภาพทั้งหมดเป็นภาพหน้าจอ viewport จริง (904×857) เพราะหน้าแอป MBA ออกแบบมาให้พอดีหนึ่งหน้าจอ

## ไฟล์ที่ได้จากงานนี้

| สิ่งที่ขอ | ตำแหน่ง |
|---|---|
| Site map (เอกสารนี้) | `01-DOCS/sitemap/Micro-Business-Admin/Micro-Business-Admin-SITEMAP.md` |
| ภาพทุกหน้า | `01-DOCS/sitemap/Micro-Business-Admin/screenshots/` (18 ภาพ PNG) |
| Sitemap XML ของเว็บ | ❌ ยังไม่มี — `public/` มีแค่ `favicon.png` กับ `login-bg.jpg` (ไม่มี `sitemap.xml` / `robots.txt`) |

## สรุป

- **18 route patterns** จาก `app/**/page.tsx` จริง (dynamic route `[id]` นับ 1 pattern): หน้า public 5 · หน้า admin 13 (หลัง login)
- แหล่ง routes จริง: `app/` (Next.js App Router) · เมนู admin: `components/admin/Sidebar.tsx`
- เปิดจริงครบทุกหน้า · ✅ โหลดได้ทุกหน้า (หลังล็อกอินบัญชี Core ที่มี role admin/superadmin)
- หน้า `/login` เป็นทางลัดเก่า → redirect ไป `/` (หน้า Login หลัก) ตามดีไซน์ใน `app/login/page.tsx`
- ❌ **ลิงก์ Terms / Privacy / Support ไม่อยู่ใน sidebar** (ดูหัวข้อ "เช็ค 3 หน้าที่ต้องมี")
- 🟠 พบปัญหาที่บันทึกไว้ 3 เรื่อง (หนึ่งเรื่องแก้แล้วในรอบนี้)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ |
|---|---|---|---|---|
| MBA-21-01 | `/admin/*` ทุกหน้า | Sidebar มีแค่ 6 เมนู (Dashboard · เส้นร้านค้า/License · Licenses · Users · ร้านกลาง · Permissions) — ไม่มีลิงก์ Terms / Privacy / Support | 🔴 Blocker | ต้องมีลิงก์ 3 หน้าอยู่ใน sidebar |
| MBA-21-02 | `/help` | ช่องทางติดต่อแสดงเฉพาะข้อความ "อีเมล: ติดต่อผู้ดูแลร้านของท่าน" — env `SUPPORT_EMAIL`, `SUPPORT_LINE_URL`, `SUPPORT_PHONE` ยังไม่ได้ตั้งค่า | 🟠 Friction | ต้องมีอีเมล/LINE/โทร ที่กดติดต่อได้จริง |
| MBA-21-03 | `/privacy`, `/legal` | ชื่อบริษัท/ที่อยู่/อีเมล ขึ้นเป็น placeholder `[ชื่อนิติบุคคล]` `[ที่อยู่]` `[อีเมลติดต่อ]` (จาก `lib/legal-content.ts` > `COMPANY_INFO`) | 🟠 Friction | ต้องเป็นข้อมูลนิติบุคคลจริงตาม PDPA |
| MBA-21-04 | `/admin/*` ตารางข้อมูล | ข้อความในตารางเป็นสี `#ededed` บนพื้นขาว (อ่านไม่ออก) เพราะ `globals.css` สลับ `--foreground` ตาม `prefers-color-scheme: dark` ทั้งที่แอปเป็น light theme | 🔴 Blocker (แก้แล้ว) | ข้อความต้องมี contrast อ่านออก |

> MBA-21-04 แก้ในรอบนี้: ลบ dark-mode override ใน `app/globals.css` (แอปเป็น light theme เดียว) แล้วตรวจซ้ำด้วย browser — สีข้อความกลับเป็น `#171717` อ่านออกทุกตาราง

## เช็ค 3 หน้าที่ต้องมี (Terms / Privacy / Support) + sidebar

| หน้า | มีหน้าไหม | ลิงก์อยู่ที่ไหน | ลิงก์ใน sidebar | ผล |
|---|---|---|---|---|
| Terms & Conditions | ✅ `/terms` | หน้า Login (ท้ายฟอร์ม) + `/help` | ❌ ไม่มี | 🟠 มีหน้า แต่ไม่อยู่ใน sidebar |
| Privacy Policy | ✅ `/privacy` | หน้า Login (ท้ายฟอร์ม) + `/help` | ❌ ไม่มี | 🟠 มีหน้า แต่ไม่อยู่ใน sidebar |
| บริการช่วยเหลือ/สนับสนุน | ✅ `/help` | หน้า Login (ท้ายฟอร์ม) | ❌ ไม่มี | 🟠 มีหน้า แต่ไม่อยู่ใน sidebar |
| Sidebar ที่ใส่ลิงก์ได้ | ✅ มี (เฉพาะ `/admin/*`) | `components/admin/Sidebar.tsx` | — | 🟠 มี sidebar แต่ไม่มี 3 ลิงก์นี้ |

> ข้อสรุปตามเงื่อนไข: **MBA มีทั้ง 3 หน้าแล้ว แต่ลิงก์ทั้ง 3 ไม่อยู่ใน sidebar** → แจ้งพี่ฆัง (ยังไม่ได้แก้ sidebar เพราะโจทย์รอบนี้ให้ตรวจ/แจ้ง)
> หมายเหตุ: `/terms` `/privacy` `/legal` `/help` เป็นหน้า standalone ไม่มี sidebar ครอบ (แสดงเป็นการ์ดกลางจอ)

## 1) หน้า Public / Login

| Route | หน้าคืออะไร (เห็นบนจอ) | สถานะ | หลักฐาน |
|---|---|---|---|
| `/` | หน้า Login หลักของ MBA — ฟอร์มอีเมล/รหัสผ่าน, ปุ่มแสดงรหัส, ลิงก์ Terms/Privacy/Help ท้ายฟอร์ม, พื้นหลัง `login-bg.jpg` | ✅ | [ภาพ](./screenshots/home.png) |
| `/login` | ทางลัดเก่า → redirect ไป `/` (ภาพเดียวกับหน้า Login) | ↪ redirect | [ภาพ](./screenshots/login.png) |
| `/terms` | ข้อกำหนดการให้บริการ (10 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการ/license · ข้อมูลร้านค้า · เชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · กฎหมายบังคับ) | ✅ | [ภาพ](./screenshots/terms.png) |
| `/privacy` | นโยบายความเป็นส่วนตัวตาม PDPA (10 หัวข้อ: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · การเปิดเผยข้อมูล · ระยะเวลาเก็บรักษา · สิทธิของเจ้าของข้อมูล · ความปลอดภัย · Cookies · การแก้ไขนโยบาย) | ✅ (MBA-21-03) | [ภาพ](./screenshots/privacy.png) |
| `/legal` | ข้อมูลทางกฎหมายและการติดต่อ (ผู้ให้บริการ · เอกสารที่เกี่ยวข้อง · สิทธิ์การใช้งาน) | ✅ (MBA-21-03) | [ภาพ](./screenshots/legal.png) |
| `/help` | ช่วยเหลือและสนับสนุน — ช่องทางติดต่อ + คำถามที่พบบ่อย 3 ข้อ + ลิงก์ Terms/Privacy/Legal | 🟠 MBA-21-02 | [ภาพ](./screenshots/help.png) |

## 2) Admin Dashboard

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/admin` | Dashboard รวม: การ์ด Shops / Users / Permissions / Licenses + Quick Stats (Total Shops 2 · Total Users · Active Licenses 12 · AUDIT Licenses 0) | ✅ | [ภาพ](./screenshots/admin.png) |

## 3) Licenses

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/admin/licenses` | รายการ License ทั้งหมด (กรองชื่อ/Core tier/สถานะ/หมดอายุ/ใกล้หมดอายุ/เรียงด่วน) + ปุ่ม Issue License | ✅ | [ภาพ](./screenshots/admin__licenses.png) |
| `/admin/licenses/issue` | ฟอร์มออก License ใหม่ — ค้นลูกค้า, เลือกลูกค้า, Core Tier, Mode, ชื่อผู้ถือ, วันหมดอายุ + ตารางราคา 3 ระดับ | ✅ | [ภาพ](./screenshots/admin__licenses__issue.png) |
| `/admin/licenses/[id]` | รายละเอียด License (ตัวอย่าง ID 2 "innovation") — License Information, Actions ยืนยันโดยมนุษย์ (Renew / Revoke), Allowed Features | ✅ | [ภาพ](./screenshots/admin__licenses__2.png) |

## 4) เส้นร้านค้า / License Line

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/admin/merchant-lines` | ตารางเชื่อม Company + License + สาขาร้านลูก (code จาก `mbs_*_shops`) + Users + Core tier/สถานะ + วันหมดอายุ | ✅ | [ภาพ](./screenshots/admin__merchant-lines.png) |

## 5) ร้านกลาง (Core Shops)

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/admin/shops` | ตารางร้านกลาง Core Shop (Name · Slug · Email · City · Status · Actions) + ปุ่ม Create Shop | ✅ | [ภาพ](./screenshots/admin__shops.png) |
| `/admin/shops/create` | ฟอร์มสร้างร้านกลาง — Name, Slug (สร้างอัตโนมัติ), Email, Phone, Address, City, Province … | ✅ | [ภาพ](./screenshots/admin__shops__create.png) |
| `/admin/shops/[id]/edit` | ฟอร์มแก้ไขร้าน (ตัวอย่าง ID 1 "Default Admin Shop") — slug แก้ไม่ได้ | ✅ | [ภาพ](./screenshots/admin__shops__edit__1.png) |

## 6) Users

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/admin/users` | ตารางผู้ใช้ (Name · Email · สาขา · ร้าน/Company · Role · …) + ปุ่ม Create User + ช่องค้นหา | ✅ | [ภาพ](./screenshots/admin__users.png) |
| `/admin/users/create` | ฟอร์มสร้างผู้ใช้ — Email, Password, Confirm, First/Last Name, Phone, Role … | ✅ | [ภาพ](./screenshots/admin__users__create.png) |
| `/admin/users/[id]/edit` | ฟอร์มแก้ไขผู้ใช้ (ตัวอย่าง ID 1 admin@mbsuite.app) — Email แก้ไม่ได้, Name, Role, Status | ✅ | [ภาพ](./screenshots/admin__users__edit__1.png) |

## 7) Permissions

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/admin/permissions` | ตารางสิทธิ์ระบบ (Name · Slug · Module) + ตัวกรองตาม Resource | ✅ | [ภาพ](./screenshots/admin__permissions.png) |

## API routes (ไม่ใช่หน้าเว็บ — ไม่มีภาพหน้าจอ)

`/api/admin/licenses` · `/api/admin/licenses/[id]` · `/api/admin/licenses/[id]/renew` · `/api/admin/licenses/[id]/revoke` · `/api/admin/licenses/[id]/verify` · `/api/admin/merchant-lines` · `/api/admin/permissions` · `/api/admin/permissions/[id]` · `/api/admin/permissions/me` · `/api/admin/shops` · `/api/admin/shops/[id]` · `/api/admin/users` · `/api/admin/users/[id]` · `/api/auth/login` · `/api/auth/logout` · `/api/health` · `/api/license/verify` · `/api/mcp`

## โฟลเดอร์ที่เก็บรูปภาพของเว็บนี้

| โฟลเดอร์ | มีอะไร | ใช้ที่หน้า |
|---|---|---|
| `Micro-Business-Admin/public/` | `favicon.png` (ไอคอน) · `login-bg.jpg` (พื้นหลังหน้า Login) | ทุกหน้า (favicon) · `/` และ `/login` |
| `01-DOCS/sitemap/Micro-Business-Admin/screenshots/` | ภาพหน้าจอทุกหน้า (หลักฐานชุดนี้ 18 ภาพ) | เอกสารนี้ |

> ไม่มีการใช้รูปภาพจากที่อื่นนอกจาก 2 ไฟล์ใน `public/` (ตรวจด้วย `find` ทั้งโปรเจกต์แล้ว)

## หมายเหตุการตรวจ

- ทุกหน้าตรวจด้วยการเปิด URL จริงใน browser และถ่ายภาพหน้าจอจริง (ไม่ใช้ curl/script ตัดสิน UX)
- หน้า `/admin/*` ต้องล็อกอินด้วยบัญชี MBSuite Core ที่ role `admin`/`superadmin`; บัญชีที่เปิด 2FA ต้องเข้าผ่าน Core ก่อน (ระบบแจ้งบนหน้า Login)
- dynamic route ใช้ข้อมูลจริงในระบบเป็นตัวอย่าง: License ID 2, Shop ID 1, User ID 1
- หน้า `/terms` `/privacy` `/legal` `/help` เปิดได้โดยไม่ต้องล็อกอิน (อยู่ใน `isPublicPath` ของ `proxy.ts`)
