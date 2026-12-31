# Audit Context — Micro-Business-Admin (MBA) · 2026-12-23 (re-audit)

> ใช้เป็นบริบทตั้งต้นเวลาสานงาน audit ต่อ (ห้ามเดา: ยืนยันสถานะล่าสุดด้วยการคลิก/ทดสอบทุกครั้ง)
> อัปเดตเอกสารล่าสุด 2026-12-30: เพิ่มขอบเขตโฟลเดอร์นี้เชื่อมโยงโค้ด MBA `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` (ส่วนข้อมูล snapshot ด้านล่างยังเป็นของรอบตรวจ 2026-12-23 ไม่ใช่การคลิกใหม่)

## ขอบเขตโฟลเดอร์นี้ (scope)
- โฟลเดอร์นี้ (`Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/`) เป็นเอกสาร audit/นโยบาย/รายงานของ MBA และ **เชื่อมโยงโดยตรงกับโค้ดแอป** `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` — ถือว่าอยู่ในขอบเขตการทำงานเดียวกัน
- การตรวจ/อ้างอิงความจริงให้ยึดทั้งเอกสารในโฟลเดอร์นี้และโค้ดจริงใน path ข้างต้นร่วมกัน (อ่านโค้ดก่อนสรุปเสมอ ตาม Anti-Loop & Anti-Drift)

## ระบบ
- แอป: Micro-Business-Admin (MBA) (ศูนย์ควบคุม/ออก license) — repo/source: `/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`
- URL: https://micro-business-admin.vercel.app
- สภาพแวดล้อม: deployed (Vercel + Neon shared DB)
- บัญชีทดสอบที่ใช้จริงรอบนี้: `superadmin@exa.example.test` (U01, login สำเร็จบน deployed) · มีผู้ใช้ในระบบอีกบัญชีคือ `admin@mbsuite.app`

## ขอบเขตที่ตรวจแล้ว (รีวิวรอบนี้ 2026-12-23)
- เปิดเช็กทุกหน้าบน deployed ด้วย browser จริง (คลิกจริง/กรอกข้อมูลจริง) ครบ 18 route patterns + ตรวจ `/login` redirect
- ภาพหลักฐานใหม่ 18 ไฟล์ (แทนชุดเก่า) อยู่ใน `screenshots/` โฟลเดอร์เดียวกับเอกสารนี้
- กรอกข้อมูลจริงที่ทำ: login form, ค้นหา merchant-lines, กรอง licenses, กรอกฟอร์ม issue license (เลือก customer + กรอกชื่อ/วันหมดอายุ/อ้างอิง), ค้นหา users, กรอกฟอร์ม create user, กรอกฟอร์ม edit user (ไม่บันทึก), ค้นหา shops, กรอกฟอร์ม create shop, กรอกฟอร์ม edit shop (ไม่บันทึก), เปลี่ยน filter permissions, คลิก FAQ `/help`
- หน้า public ยืนยันบน deployed: `/`, `/login` (redirect), `/help`, `/terms`, `/privacy`, `/legal`
- หน้า admin ยืนยันบน deployed (หลัง login): `/admin`, `/admin/merchant-lines`, `/admin/licenses`, `/admin/licenses/1` (detail), `/admin/licenses/issue`, `/admin/users`, `/admin/users/create`, `/admin/users/1/edit`, `/admin/shops`, `/admin/shops/create`, `/admin/shops/1/edit`, `/admin/permissions`
- ตรวจเพิ่ม: `/admin/licenses/2` → แสดง "License not found" (DB ปัจจุบันมี license ID 1 เดียว)

## Findings (สถานะล่าสุด)
| ID/ประเด็น | สถานะ | หมายเหตุ |
|---|---|---|
| MBA-21-01 sidebar legal | ✅ ปิดแล้ว | มีลิงก์ Terms/Privacy/Help ใน sidebar admin |
| MBA-21-02 help contact | ✅ ปิดแล้ว | `/help` แสดง `grids@microtronic.biz` (mailto) + FAQ กดขยายได้จริง |
| MBA-21-03 legal placeholder | ✅ ปิดแล้ว | `/legal`, `/privacy` แสดงข้อมูลนิติบุคคลจริง; ฟิลด์ `phone: ""` ยังอยู่ในโค้ด (นโยบาย D4 ยังไม่ลบ) แต่ไม่แสดงบนหน้า |
| MBA-21-04 contrast | ✅ ปิดแล้ว | ตามการแก้ก่อนหน้า (ไม่ได้วัดสีซ้ำรอบนี้) |
| MBA-21-05 focus | ✅ ปิดแล้ว | ตามการแก้ก่อนหน้า (ไม่ได้ทดสอบ screen reader/Tab เต็มรอบนี้) |
| MBA-21-06 ชื่อบริษัทซ้ำ | ✅ ปิดแล้ว (`b0812b8`) | ไม่พบคำซ้ำบนหน้า Terms/Privacy รอบนี้ |
| Rate limit login route (in-memory → DB) | ✅ ปิดแล้ว (`b0812b8`) | ตาราง `login_rate_limits` มีบน production Neon (ยืนยัน 2026-12-23); `proxy.ts` ยัง in-memory |
| Token compare ไม่ constant-time | ✅ ปิดแล้ว (`b0812b8`) | `sha256 + timingSafeEqual` |
| JWT revoke | ❌ ยังไม่ทำ | ต้องเปลี่ยน auth architecture |
| CSP `unsafe-inline` | ❌ ยังไม่ทำ | ต้องใช้ nonce กับ Next |

## สิ่งที่พบจากการรีวิวรอบนี้ (2026-12-23)
- ไม่มี blocker ใหม่จากการคลิกจริงหน้าหลัก/ฟอร์ม/ลิงก์ที่ตรวจ
- 🟠 `/help` ยังมีช่องทางติดต่อแค่อีเมล (ไม่มีฟอร์มในแอป/Discord) ขัดนโยบาย `01-DOCS/SUPPORT-CHANNEL-POLICY-2026-12-21.md` — คงเป็นข้อเปิดเดิม
- 🟠 ข้อมูล Shop ID 1 (`Default Admin Shop`) ในฟอร์ม edit มี Address/City/Province/Postal ว่าง (ข้อมูลทดสอบไม่ครบ) — ไม่ใช่ bug โค้ด แต่เป็นคุณภาพข้อมูลทดสอบ
- 🟡 หน้า `/admin/licenses/2` แสดง "License not found" เพราะ DB มี license ID 1 เดียว — ภาพหลักฐานเดิมชื่อ `admin__licenses__2.png` จึงถูกแทนด้วย `admin__licenses__1.png` (หลักฐานปัจจุบัน)
- 🟡 การกรอกฟอร์ม create user/shop และ issue license ทำถึงขั้นกรอกข้อมูลจริง + ถ่ายหลักฐาน แต่ **ไม่กด submit** เพื่อไม่สร้างข้อมูลทดสอบซ้ำซ้อนโดยไม่จำเป็น (ทดสอบ submit ได้ภายหลังตามคำสั่ง)

## ยังเปิดอยู่ / ยังไม่ได้ตรวจ
- เปิดอยู่: JWT revoke · CSP `unsafe-inline` · `proxy.ts` rate limit ยัง in-memory · `/api/admin/permissions/me` ใช้ slug `licenses.read` · revoke license เขียน audit event นอก transaction · `/help` ยังไม่สอดคล้องนโยบายช่องทางติดต่อหลัก (ฟอร์มในแอป + Discord)
- ยังไม่ได้ตรวจ: mobile 360/768 ด้วยภาพหลักฐานรอบนี้ · automated a11y scan (axe/Lighthouse) · screen reader/Tab เต็มหน้า · submit จริงของฟอร์ม create/edit ที่มีผลเขียนข้อมูล (ตั้งใจไม่ submit) · destructive flows (delete/revoke/renew submit)

## ข้อมูลในระบบตอนตรวจ (อ่านจากหน้า UI deployed, 2026-12-23)
- Dashboard quick stats (ตอน audit): Total Shops 2 · Total Users 2 · Active Licenses 1 · AUDIT Licenses 0
- Merchant line/license: 1 รายการ (`Your Company`, license ID 1, STANDARD Active, subscription, หมดอายุ 31/12/2570)
- Users (snapshot ตอน audit): 2 รายการ (`admin@mbsuite.app` superadmin active, `superadmin@exa.example.test` superadmin active)
- Shops: 2 รายการ (`Default Admin Shop` active, `MCP Test Shop Updated` active)
- หมายเหตุหลัง audit: เพิ่ม Core users ตาม TEST-DATA-MASTER แล้ว 2 บัญชี (`admin.core@exa.example.test` admin, `user.core@exa.example.test` user) — ทำในหน้า `/admin/users` จริงบน deployed (ไม่ใช่ snapshot ตอนถ่ายภาพชุดนี้)

## ไฟล์อ้างอิง
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/Micro-Business-Admin-SITEMAP.md`
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/Micro-Business-Admin-SECURITY-REVIEW.md`
- `Developer-Team/dev-queue/qa-2026-12-20/MBA-SITEMAP-FIXES-2026-12-21.md` (commit `0134f64` ใน repo MBSuite)
- `01-DOCS/SITEMAP-2026-12-21.md`
- `01-DOCS/SUPPORT-CHANNEL-POLICY-2026-12-21.md`
