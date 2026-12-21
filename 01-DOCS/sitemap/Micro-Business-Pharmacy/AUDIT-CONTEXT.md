# AUDIT-CONTEXT.md — Micro-Business-Pharmacy

> บริบทสำหรับ handoff ให้ AI/Dev/QA คนถัดไปที่ทำงานต่อกับ audit ของเว็บนี้
> อัปเดตล่าสุด: 2026-12-21 · เจ้าของงาน: พี่ฆัง (neon13)

## 1) เป้าหมายและขอบเขต

- **โปรเจกต์:** `00-PRODUCTS/Micro-Business-Pharmacy` (โฟลเดอร์จริง: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Pharmacy`)
- **ระบบ:** Pharmacy Suite / ระบบงานร้านยา (Multi-Tenant SaaS)
- **Deployed ที่ใช้ตรวจ:** https://micro-business-pharmacy.vercel.app
- **ประเภทงาน:** Read-only audit (source review + browser verification บน deployed)
- **ห้ามทำ:** แก้โค้ด · แก้ DB/config/secrets · แก้ credential · deploy · `git push` (เว้นแต่พี่ฆังสั่งชัดเจน)
- **สิ่งที่ส่งมอบ:** รายงานและเอกสารในโฟลเดอร์นี้เท่านั้น

## 2) Stack / สถาปัตยกรรม

- Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · React 19
- Prisma 7 + PostgreSQL (Neon บน production) · Node 26
- Auth: custom JWT (jose, HS256) ใน cookie `session` (HttpOnly, SameSite=Lax, 7 วัน)
- Multi-tenant: ทุก query ผูก `companyId` จาก session; role อ่านจาก DB ปัจจุบันทุก request (`requireRole`)
- Tenant id = shop code เช่น `RLC626H` หรือ company id ตัวเลขเดิม
- License: ตรวจกับ MBA (`/api/license/verify`) หรือ verify ลายเซ็น offline
- Bridge to Core: เข้ารหัส key ด้วย AES-256-GCM (scrypt จาก `SESSION_SECRET`)

## 3) เอกสารผลตรวจในโฟลเดอร์นี้

| ไฟล์ | เนื้อหา |
|---|---|
| `Micro-Business-Pharmacy-SITEMAP.md` | แผนที่ 19 route + findings + ผลรีเทสต์ + **หัวข้อ 9 สรุปสถานะล่าสุด** |
| `Micro-Business-Pharmacy-MOBILE-AUDIT.md` | มือถือ 375×812 / 320×700 ตาม Modern Web Guidance |
| `Micro-Business-Pharmacy-UX-ACCEPTANCE.md` | WCAG 2.2 AA · Nielsen · E1–E8 (ไม่ผ่านเกณฑ์เข้ม, S2 4, ไม่มี S1) |
| `Micro-Business-Pharmacy-SECURITY-REVIEW.md` | Source review 30 API routes (ไม่มี Critical/High/IDOR · 2 Medium · 6 Low) |
| `screenshots/` | ภาพ desktop 19 หน้า + owner dashboard / staff sidebar รอบรีเทสต์ |
| `screenshots-mobile/` | ภาพมือถือ 19 หน้า |

## 4) ข้อเท็จจริงที่ยืนยันแล้ว (2026-12-21)

- **Links:** Terms / Privacy / Help อยู่ใน staff sidebar ครบ และ owner dashboard มีลิงก์ inline ทั้ง 3
- **Reports:** `/staff/reports` อยู่ใน staff sidebar แล้ว
- **Upload:** จำกัด 4 MB + ตรวจ magic bytes (ทดสอบสด: `.png` ปลอม → 400, >4MB → 413, `.html` → 400)
- **Tenant isolation:** API ทุกตัวที่ตรวจใช้ `requireRole()` และกรองด้วย `companyId` จาก session; route ที่ lookup ด้วย id ก่อนจะเทียบ tenant แล้วตอบ 404
- **Test:** `node --test tests/bridge-credential.test.mjs tests/license-key.test.mjs` → 14/14 ผ่าน
- **ข้อมูลร้าน RLC626H (ร้านทดสอบที่สมัครใหม่):** users 1 (admin) · products 0 · orders 0 · stock-batches 0 · prescriptions 0 · license ไม่ได้ตั้งค่า (standalone) · API ตอบ 200 เฉพาะข้อมูลร้านนี้

## 5) บัญชีทดสอบ — สถานะจริง (ไม่บันทึกรหัสผ่านในไฟล์นี้)

| ชุด | ร้าน | ผลล็อกอิน |
|---|---|---|
| QA Owner เดิม (`...pharm...`) | `RYTZ5YJ` | ❌ 401 |
| QA Owner เดิม (`...pharm2...`) | `RLJ8Z49` | ❌ 401 |
| TEST-DATA-MASTER U15 (owner) | `RPCDAA` | ❌ 401 |
| TEST-DATA-MASTER U16 (staff) | `RPCDAA` | ❌ 401 |
| ร้านที่สมัครใหม่ | `RLC626H` | ✅ owner |

- Credential ทั้งหมดอยู่ในแหล่งที่ workspace กำหนด: `TEST-DATA-MASTER.md` และ `Developer-Team/README.md` (ห้ามคัดลอกค่า secret ลงเอกสาร)
- **ห้ามแก้ credential เอง** ถ้าใช้ไม่ได้ให้บันทึกหลักฐานและแจ้งพี่ฆัง
- ชุด `TEST-DATA-MASTER` ยังไม่ถูก seed ลง production ของ Pharmacy

## 6) สิ่งที่ Dev ยังไม่ได้แก้ (คงค้าง)

### UX / Accessibility
1. `/staff/reports` toolbar ถูกตัดบนมือถือ (ปุ่ม CSV right=442 ที่จอ 375) — S2
2. Contrast ข้อความรองต่ำกว่า AA (3.77–4.14) — S2
3. ตาราง dashboard scroll ได้แต่ไม่มี `tabindex/role/aria-label` — S2
4. Drawer เมนูไม่มี Escape / focus trap / `aria-expanded` และ Tab เข้าเมนูที่ปิดอยู่ได้ — S2
5. Touch target <44px และ input font 14px (iOS auto-zoom)
6. `min-h-screen` (ไม่ใช่ `dvh`) และไม่มี safe-area
7. Owner dashboard ไม่มี sidebar จริง (ลิงก์เป็น inline)
8. `/staff/prescriptions` และ `/staff/reports` โหลด 4–5 วินาที (Dev ระบุเป็น latency Vercel/Neon)

### Security
9. Rate limit เป็น in-memory ต่อ instance (ต้องใช้ shared store)
10. License key เก็บ plaintext ใน DB
11. `SESSION_SECRET` ใช้ร่วมกันระหว่าง JWT signing และ encryption ของ bridge key
12. Session JWT อายุ 7 วัน ไม่มี server-side revocation
13. `/api/images/*` อ่าน blob namespace `product-images/` ได้โดยไม่ต้องล็อกอิน
14. ไม่มี CSP header
15. Login timing อาจบอกได้ว่าอีเมลมีอยู่จริง

### Content / Legal
16. Terms ขาดหัวข้อทรัพย์สินทางปัญญา และนโยบายคืนเงิน/เปลี่ยนสินค้า
17. Privacy มี placeholder `[ชื่อนิติบุคคล] [ที่อยู่] [อีเมลติดต่อ] [X วัน] [X ปี]` และไม่มีช่องทางติดต่อ DPO
18. Help มี FAQ 3 ข้อ และไม่มีอีเมลสนับสนุนตรง

## 7) วิธีตรวจซ้ำ (แนะนำ)

1. เปิด deployed URL ด้วย browser จริง (ไม่ใช้ curl ตัดสิน UX)
2. ล็อกอินด้วยบัญชีที่ระบุว่าผ่าน (`RLC626H`) หรือชุดที่พี่ฆังยืนยัน
3. ตรวจ sidebar: ต้องมี Terms / Privacy / Help (+ Reports สำหรับ staff)
4. ตรวจ upload ด้วยไฟล์ปลอม `.png`, ไฟล์ >4MB และไฟล์ `.html` — ต้องได้ 400/413/400 และไม่มีไฟล์ถูกเขียน
5. ตรวจมือถือที่ 375 และ 320 px (ดู `MOBILE-AUDIT.md`)
6. อัปเดตผลลง `Micro-Business-Pharmacy-SITEMAP.md` แล้ว `git commit` เฉพาะ docs (ห้าม push)

## 8) ข้อจำกัดของ audit นี้

- ไม่ใช่ penetration test; ไม่ได้ยิง payload จริงกับ production
- ไม่ได้รัน dependency audit (`pnpm audit`), ไม่ได้ตรวจ config ของ Vercel/Neon/TLS จริง
- ไม่ได้ตรวจ screen reader จริง, error states ทั้งหมด, หรือ Safari/iOS บนเครื่องจริง
- ผลนี้ครอบเฉพาะโมดูล Pharmacy ไม่ใช่การรับรองความปลอดภัยของ MBSuite ทั้งหมด

## 9) กฎที่ต้องยึดร่วมกัน

- MBSuite ทั้งระบบเป็น **ข้อมูลทดสอบ 100%** ลบ/แก้/สร้างซ้ำได้โดยไม่ต้องขออนุมัติซ้ำ (ยกเว้นระบบภายนอก)
- ระบบภายนอก (`git push`, deploy, Vercel login, secrets) ต้องมีคำสั่งเจ้าของ + TOTP ตามกฎ
- ใช้ `TOTP`/owner-auth ตาม `~/.config/opencode/owner-auth/` เมื่อต้องทำงานที่มีผลภายนอก
- ก่อนงาน UI ทุกครั้ง: โหลด `mbsuite-ux-skill`; ก่อนเขียน UI: ค้น `modern-web-guidance`
