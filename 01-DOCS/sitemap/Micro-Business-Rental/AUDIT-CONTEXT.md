# Audit Context — Micro-Business-Rental

> สรุปบริบทการตรวจแบบกระชับ สำหรับใช้ต่อในงานถัดไป · อัปเดต 2026-12-21
> รายละเอียดเต็มอยู่ที่ [`Micro-Business-Rental-SITEMAP.md`](./Micro-Business-Rental-SITEMAP.md)

## 1. ขอบเขตและสภาพแวดล้อม

- **เป้าหมาย:** `00-PRODUCTS/Micro-Business-Rental` — Next.js 16.4.6 (App Router, Turbopack), Prisma/Postgres, SaaS multi-tenant ให้เช่าทรัพย์สิน (ห้อง/อาคาร/ยานพาหนะ)
- **Production:** https://micro-business-rental.vercel.app
- **Dev DB:** `mbs-rental-dev-pg` ที่ `127.0.0.1:54334` ฐานข้อมูล `micro_rental`
- **บัญชีทดสอบที่ใช้ได้:** ร้าน `RWUR3VK` / `qa.master.rental.1797863138409@example.com` (สมัครผ่าน UI จริง, role admin)
- **ข้อจำกัด:** ไม่ได้ทำ live penetration test · ไม่ได้อ่านค่า secret · ไม่ได้เข้าถึง Vercel dashboard · master test data `TEST-DATA-MASTER.md` (U11/RRBCAA) ไม่มีอยู่ใน production DB (ล็อกอิน production ได้ 401)

## 2. โครงเว็บ (15 routes จาก `app/**/page.tsx`)

| กลุ่ม | Routes |
|---|---|
| Public | `/` |
| Auth | `/login`, `/register`, `/staff/login` |
| Legal/Help | `/terms`, `/privacy`, `/legal`, `/help` |
| Staff | `/staff/dashboard`, `/staff/assets`, `/staff/contracts`, `/staff/rents`, `/staff/maintenance`, `/staff/users`, `/staff/settings` |

- ไม่มี dynamic route (`[id]`) ใน `app/` ณ วันนี้
- API: 28 route files ใต้ `app/api/`

## 3. หลักฐาน

| ประเภท | ตำแหน่ง |
|---|---|
| Sitemap + audit เต็ม | `Micro-Business-Rental-SITEMAP.md` |
| ภาพ desktop 15 หน้า | `screenshots/` |
| ภาพ mobile 15 หน้า + drawer | `screenshots-mobile/` |
| ภาพ live login/data check | `screenshots-live/` |

## 4. สถานะ findings

### ✅ ผ่าน / แก้แล้ว
- Terms · Legal · Privacy · Help อยู่ใน sidebar (ยืนยัน live หลังล็อกอิน)
- แบรนด์ `Rental Suite / MBSuite` (ยืนยัน production)
- CSP + `X-Frame-Options: DENY` + nosniff (production)
- ไม่มี horizontal overflow ที่ 320–1440 px
- ตารางข้อมูลเปลี่ยนเป็นการ์ดบนมือถือ · ทุกหน้ามี H1 เดียว · ฟอร์มมี label
- Tenant isolation: UI ไม่เห็นข้อมูลข้ามร้าน (ร้าน RWUR3VK เทียบร้าน `1`)

### 🟡 แก้บางส่วน
- **Touch target 44px** — มี `@media (pointer: coarse)` แต่ commit `ab83f83` ไม่ได้เปลี่ยน CSS จริง และลิงก์ไม่ถูกครอบ
- **Focus indicator** — มี `:focus-visible` แต่ใช้ `currentColor` อาจกลืนพื้นหลัง
- **Safe area** — มีเฉพาะซ้าย/ขวา ไม่มี top/bottom ให้ fixed bar
- **CSP** — ยังไม่มี `default-src`/`script-src`
- **PWA manifest** — มีใน code (`app/manifest.ts`) แต่ production 404 (ยังไม่ deploy) และยังไม่มี icons
- **SEC-01 image proxy** — มี raster allowlist + nosniff แต่ยังไม่มี auth

### ❌ ยังไม่แก้
- **Contrast ต่ำกว่า WCAG AA:** ปุ่ม "เพิ่ม" 3.65 · "Rental portfolio" 4.10 · ข้อความรอง 4.29–4.38 · landing 4.06–4.33
- `/staff/login` แสดงฟอร์มซ้อนใน StaffShell (`app/staff/layout.tsx` ครอบทุก `/staff/*`)
- ข้อความอังกฤษปน UI ไทย: `available`, `standard`
- Rate limit เป็น in-memory ต่อ process
- Session JWT revoke ไม่ได้ก่อนหมดอายุ 7 วัน
- `ab83f83` ยังไม่ deploy ขึ้น production (manifest 404)

### ℹ️ Informational
- Health endpoints เปิดสาธารณะ (ไม่มีความลับ)
- Bridge key เข้ารหัสด้วย `SESSION_SECRET` ร่วมกับ JWT (AES-256-GCM + scrypt)
- Admin PATCH แก้ role/active ของตัวเองได้
- Upload ตรวจแค่นามสกุลไฟล์
- Login/register เผยการมีอยู่ของอีเมลบางกรณี

### ยังไม่ได้ตรวจ
Keyboard flow ทั้งหน้า/modal · screen reader (NVDA/VoiceOver) · zoom 200% · error/loading states · Safari/Edge · Core Web Vitals field data

## 5. ผลล็อกอินและข้อมูล (2026-12-21)

- **Dev (HEAD `ab83f83`):** ✅ ล็อกอินสำเร็จ → `/staff/dashboard`
- **Production:** ❌ ยังไม่มีบัญชีที่ใช้ได้ (master test account 401)
- **ข้อมูล:** assets/contracts/rents/maintenance = 0 ตรงกับ DB · users 1/2 = 1 บัญชีจาก seat limit 2
- **Tenant isolation:** ร้านใหม่เห็น 0 ขณะที่ร้าน `1` มี 3 users · 1 asset · 1 contract · 1 rent
- **Manifest:** dev 200 + มี `<link rel="manifest">` · production 404

## 6. อ้างอิง commit

- Rental code ล่าสุด: `ab83f83` (`origin/master`) · production ที่ตรวจยังเป็น `85d399e`
- เอกสาร sitemap (repo MBSuite): `32066b8`
