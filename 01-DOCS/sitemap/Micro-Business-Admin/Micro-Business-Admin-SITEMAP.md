# Site Map ละเอียด — Micro-Business-Admin (MBA)

> ตรวจจริงด้วย browser (local dev server) ณ 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 18/18) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> โปรเจกต์: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Admin` (Next.js 16 App Router) · URL: `http://localhost:3105` · บัญชีที่ใช้: MBSuite Core test account (superadmin)

## สรุป

- **18 route patterns** (นับจาก `app/**/page.tsx`; dynamic `[id]` นับเป็น 1 pattern) แบ่งเป็น public/login 6 · admin 12
- คลิกเปิดจริงครบทั้ง 18 route
- ✅ ใช้งานได้ปกติ 17 · ↪ 1 หน้า redirect ตามดีไซน์ (`/login` → `/`)
- 🟠 พบปัญหา 3 เรื่อง + 🔴 1 เรื่องที่แก้แล้ว (ดู Findings)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ |
|---|---|---|---|---|
| MBA-21-01 | `/admin/*` ทุกหน้า | Sidebar มีแค่ 6 เมนู (Dashboard · เส้นร้านค้า/License · Licenses · Users · ร้านกลาง · Permissions) — ไม่มีลิงก์ Terms / Privacy / Support | 🔴 Blocker | ต้องมีลิงก์ 3 หน้าใน sidebar |
| MBA-21-02 | `/help` | ช่องทางติดต่อแสดงแค่ "อีเมล: ติดต่อผู้ดูแลร้านของท่าน" — env `SUPPORT_EMAIL` / `SUPPORT_LINE_URL` / `SUPPORT_PHONE` ยังไม่ตั้งค่า | 🟠 Friction | ต้องมีช่องทางติดต่อที่กดได้จริง |
| MBA-21-03 | `/privacy`, `/legal` | ชื่อบริษัท/ที่อยู่/อีเมลขึ้นเป็น placeholder `[ชื่อนิติบุคคล]` `[ที่อยู่]` `[อีเมลติดต่อ]` (`lib/legal-content.ts` > `COMPANY_INFO`) | 🟠 Friction | ต้องเป็นข้อมูลนิติบุคคลจริงตาม PDPA |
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
| [`/admin/licenses/[id]`](screenshots/admin__licenses__2.png) | รายละเอียด License (ตัวอย่าง ID 2 "innovation") — ข้อมูล license, Actions ยืนยันโดยมนุษย์ (Renew/Revoke), Allowed Features | ✅ |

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
| [`/privacy`](screenshots/privacy.png) | นโยบายความเป็นส่วนตัว | 🟠 MBA-21-03 |
| [`/legal`](screenshots/legal.png) | ข้อมูลทางกฎหมายและการติดต่อ | 🟠 MBA-21-03 |
| [`/help`](screenshots/help.png) | ช่วยเหลือและสนับสนุน | 🟠 MBA-21-02 |

## 9) 3 หน้าที่สำคัญ (เงื่อนไขเพิ่มเติม) — Terms / Privacy / Help

| หน้า (คลิกดูภาพ) | มีหน้าไหม | ลิงก์อยู่ใน sidebar ไหม | เนื้อหาที่พบ |
|---|---|---|---|
| [Terms & Conditions](screenshots/terms.png) | ✅ `/terms` | ❌ ไม่มี (มีแค่ท้ายฟอร์ม Login และใน `/help`) | 10 หัวข้อ: การให้บริการ · บัญชีผู้ใช้ · การใช้งานที่ห้าม · ค่าบริการและ license · ข้อมูลของร้านค้า · การเชื่อมต่อ Core · ความรับผิด · ระงับ/ยกเลิก · แก้ไขข้อกำหนด · กฎหมายที่ใช้บังคับ — **ยังไม่พบหัวข้อทรัพย์สินทางปัญญา และนโยบายคืนเงิน/ยกเลิกแยกชัดเจน** |
| [Privacy Policy](screenshots/privacy.png) | ✅ `/privacy` | ❌ ไม่มี (มีแค่ท้ายฟอร์ม Login และใน `/help`) | ครบตาม PDPA: ผู้ควบคุมข้อมูล · ข้อมูลที่เก็บ · วัตถุประสงค์ · ฐานทางกฎหมาย · เปิดเผยข้อมูล · ระยะเวลาเก็บ · สิทธิเจ้าของข้อมูล · ความปลอดภัย · Cookies · แก้ไขนโยบาย — **ข้อมูลผู้ควบคุมยังเป็น placeholder และยังไม่มีช่องทางติดต่อ DPO ชัดเจน** |
| [Help & Support](screenshots/help.png) | ✅ `/help` | ❌ ไม่มี (มีแค่ท้ายฟอร์ม Login) | ช่องทางติดต่อ (ยังไม่มีค่าจริง) · คำถามที่พบบ่อย 3 ข้อ · เอกสารที่เกี่ยวข้อง |
| Sidebar (ที่ใส่ลิงก์ได้) | ✅ มีเฉพาะ `/admin/*` | — | `components/admin/Sidebar.tsx` = 6 เมนู ไม่มี 3 ลิงก์นี้ · หน้า legal/help เป็น standalone ไม่มี sidebar ครอบ |

**สรุปให้พี่ฆัง:** ทั้ง 3 หน้ามีอยู่จริงและเปิดได้ แต่ **ลิงก์ทั้ง 3 ไม่อยู่ใน sidebar ของ MBA** ตามเงื่อนไขที่พี่ฆังกำหนด → ต้องแจ้ง (ไม่แก้โค้ดเองในโหมด TESTER)

## โฟลเดอร์ที่เก็บรูปภาพของเว็บนี้

| โฟลเดอร์ | มีอะไร | ใช้ที่หน้า |
|---|---|---|
| `Micro-Business-Admin/public/` | `favicon.png` (ไอคอน) · `login-bg.jpg` (พื้นหลังหน้า Login) | ทุกหน้า (favicon) · [`/`](screenshots/home.png) และ [`/login`](screenshots/login.png) |
| `01-DOCS/sitemap/Micro-Business-Admin/screenshots/` | ภาพหน้าจอทุกหน้า (หลักฐานชุดนี้ 18 ภาพ) | เอกสารนี้ |

> ไม่มีการใช้รูปภาพจากที่อื่นนอกจาก 2 ไฟล์ใน `public/` (ตรวจด้วย `find` ทั้งโปรเจกต์แล้ว)

## ภาคผนวก

- **Sitemap XML / robots.txt:** ❌ ยังไม่มีใน `public/` (มีแค่ `favicon.png`, `login-bg.jpg`)
- **API routes (ไม่ใช่หน้าเว็บ จึงไม่มีภาพ):** `/api/admin/licenses` · `/api/admin/licenses/[id]` · `/api/admin/licenses/[id]/renew` · `/api/admin/licenses/[id]/revoke` · `/api/admin/licenses/[id]/verify` · `/api/admin/merchant-lines` · `/api/admin/permissions` · `/api/admin/permissions/[id]` · `/api/admin/permissions/me` · `/api/admin/shops` · `/api/admin/shops/[id]` · `/api/admin/users` · `/api/admin/users/[id]` · `/api/auth/login` · `/api/auth/logout` · `/api/health` · `/api/license/verify` · `/api/mcp`
- **หมายเหตุการตรวจ:** เปิด URL จริงใน browser และถ่ายภาพหน้าจอจริง (ไม่ใช้ curl/script ตัดสิน UX) · หน้า `/admin/*` ต้องล็อกอินบัญชี Core role admin/superadmin (บัญชีที่เปิด 2FA ต้องเข้าผ่าน Core) · dynamic route ใช้ข้อมูลจริงเป็นตัวอย่าง: License ID 2, Shop ID 1, User ID 1 · `/terms` `/privacy` `/legal` `/help` เปิดได้โดยไม่ต้องล็อกอิน (`isPublicPath` ใน `proxy.ts`)
