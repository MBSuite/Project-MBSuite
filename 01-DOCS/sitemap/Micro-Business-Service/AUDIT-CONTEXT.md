# Audit Context — Micro-Business-Service

> อัปเดต 2026-12-21 · ใช้เป็นบริบทส่งต่อให้ session/agent อื่นที่ทำ audit ต่อ
> เอกสารหลัก: [`Micro-Business-Service-SITEMAP.md`](Micro-Business-Service-SITEMAP.md) · [`Micro-Business-Service-MOBILE-AUDIT.md`](Micro-Business-Service-MOBILE-AUDIT.md) · [`Micro-Business-Service-SECURITY-REVIEW.md`](Micro-Business-Service-SECURITY-REVIEW.md)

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
- **28 API routes** ใต้ `app/api/**` (auth, bookings, contracts, categories, products, users, settings, upload, images, core-link, bridge-sync, register, health)
- Tenant model: 1 ร้าน = 1 company · รหัสร้าน `R` + 6 ตัว · role ในระบบนี้มีแค่ `admin` · staff ต้องล็อกอินก่อน

## 3. บัญชีที่ใช้ทดสอบ (ไม่มีรหัสผ่านในเอกสารนี้)

| บัญชี | แหล่ง | สถานะบน deployed |
|---|---|---|
| U18 `owner.service@...` | `TEST-DATA-MASTER.md` ข้อ 4 | ❌ ล็อกอินไม่ได้ — อยู่ในชุดข้อมูล/local แต่ไม่พบใน DB deployed |
| QA Owner เดิม | `Developer-Team/README.md` ชุดเก่า | ⚠️ ยังใช้ได้บาง session แต่ถูกยกเลิกในชุดข้อมูลใหม่ |
| ร้านทดสอบ **`R57D3F8`** | สร้างผ่าน `/api/register` 2026-12-21 | ✅ ล็อกอินผ่าน ใช้เก็บหลักฐานรอบล่าสุด |

- **สมัครผ่านหน้า `/register`: ❌ Blocker** — กรอกครบ + ติ๊กยอมรับแล้วยังขึ้น TERMS_REQUIRED (หน้าส่ง `acceptTerms` ไม่ครบ แต่ API บังคับ)
- สมัครผ่าน API `/api/register` (JSON + `acceptTerms: true`): ✅ `201`

## 4. ผล audit 3 ด้าน

| ด้าน | ผล |
|---|---|
| Sitemap | ✅ ครบ 14 หน้า ทุกแถวมีลิงก์ภาพ |
| Mobile / Modern Web Guidance @ 320 · 390 · 1440 | ผ่านมีเงื่อนไข — ไม่มี horizontal overflow ทุกหน้า, drawer เปิด/ปิด/backdrop ได้, แต่ ESC ไม่ปิด, เป้ากด < 44px, ไม่มี PWA manifest |
| Security (static + live headers) | ไม่พบ Critical/High · Medium 3 · Low 5 · `pnpm audit --prod` ไม่พบช่องโหว่ |

## 5. สถานะการแก้ไข (รีเทสต์ 2026-12-21)

### ✅ แก้แล้ว (ยืนยันบน deployed)
- Terms/Privacy/Help อยู่ใน staff sidebar ครบ 3 (commit แอป `9eb5868`)
- Placeholder ใน `/terms`, `/privacy`, `/legal` ถูกกรอกจริงแล้ว

### ❌ ยังไม่แก้ (9 กลุ่ม)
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

- ภาพเดสก์ท็อป: `screenshots/` · ภาพมือถือ 390px: `screenshots-mobile/` · ภาพรีเทสต์: `screenshots-retest/`
- Docs commits: `4d75d13` · `6cd29cc` · `7e0b3b2` (ก่อนหน้า `5d67034`, `57b2da5`, `477196e`)
- Repo แอป: branch `master`, working tree สะอาด
