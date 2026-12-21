# AUDIT CONTEXT — Micro-Business-Hotel

> บริบทสรุปสำหรับ agent/คนที่ทำงานต่อ · วันที่ 2026-12-21 · MODE: TESTER (อ่านอย่างเดียว)

## 1. เป้าหมายและขอบเขต
- **โค้ด:** `00-PRODUCTS/Micro-Business-Hotel` (Next.js 16.4.6, App Router, Postgres ตาราง `mbs_hotel_*`)
- **Deployed:** https://micro-business-hotel.vercel.app
- **นโยบาย:** งานนี้ **ตรวจสอบ + อัปเดตเอกสารเท่านั้น** ห้ามแก้โค้ดของเว็บ (พี่ฆังยืนยัน)
- **13 routes:** `/` · `/login` · `/register` · `/terms` · `/privacy` · `/legal` · `/help` · `/staff/dashboard` · `/staff/rooms` · `/staff/bookings` · `/staff/housekeeping` · `/staff/users` · `/staff/settings`
- **API (ไม่อยู่ใน sitemap แต่ตรวจใน security review):** `app/api/**` ทั้งหมด

## 2. หลักฐาน
| ชุด | ตำแหน่ง |
|---|---|
| Sitemap เต็ม | `01-DOCS/sitemap/Micro-Business-Hotel/Micro-Business-Hotel-SITEMAP.md` |
| ภาพเดสก์ท็อป | `screenshots/<route>.png` (13) |
| ภาพมือถือ 390px | `screenshots-mobile/<route>.png` (14) |
| ภาพตรวจซ้ำหลัง dev แก้ | `screenshots-retest/` (หน้า public + staff หลังล็อกอิน) |

## 3. บัญชีทดสอบ
- `qa.test.hotel.*` = **retired** (ล็อกอินไม่ได้)
- บัญชี U04–U20 ใน `TEST-DATA-MASTER.md` = **401 บน deployment นี้**
- ใช้ร้านทดสอบใหม่ **`RAH7KZH`** (QA Retest Hotel) ที่สมัครผ่าน `/register` จริง · credential อยู่ใน `/tmp/opencode/hotel-retest-account.json` (ไม่ commit)

## 4. ผลสรุป
| ด้าน | ผล |
|---|---|
| Sitemap | 13/13 หน้าเปิดได้ · ไม่มี 404/Blocker |
| Mobile/Responsive | ไม่มี horizontal overflow ที่ 320/360/390/768/1440 · viewport meta ถูก · drawer เปิด/ปิดได้ · h1 เดียวทุกหน้า · `lang=th` · alt ครบ · CLS ≤0.003 |
| UX/UI acceptance | **ผ่านมีเงื่อนไข** · S2 2 ข้อ · คะแนนความสวยงามเฉลี่ย 3.75/5 |
| Security (source review) | **ไม่พบ Critical/High** · Medium 2 · Low 4 · Informational 3 |

## 5. สิ่งที่ Dev แก้แล้วและยืนยันบน deployed
Terms (IP + คืนเงิน/ยกเลิก) · Privacy (บริษัท/ที่อยู่/อีเมล/ระยะเก็บ/DPO) · Help (อีเมล + ฟอร์ม) · sidebar มี Terms/Privacy/Help · settings input มี label ครบ · เป้ากด ≥44px บนจอสัมผัส · checkbox สมัคร 44px · รหัสผ่านพนักงานขั้นต่ำ 8 · image proxy จำกัด raster + nosniff + cache private

## 6. สิ่งที่ยังค้าง (Dev ยังไม่แก้)
1. Contrast ข้อความรอง < 4.5:1 (`/` 10 จุด, `/login` 5 จุด)
2. LCP ~2.5s
3. PWA manifest ยังไม่มี (`/manifest.webmanifest` = 404)
4. Login rate limit ยังไม่ทำงานจริง (in-memory ต่อ instance → ต้องมี shared store)
5. Image proxy ยังไม่ตรวจสิทธิ์/tenant (SEC-21-02 ส่วนหลัก)
6. Revoke JWT ตอน logout
7. Upload ตรวจ magic bytes
8. CSP ยังไม่มี `default-src`/`script-src` (กันฝัง iframe ได้แล้ว: `frame-ancestors 'none'` + `X-Frame-Options: DENY`)
9. Legal ยังเหลือ `[เบอร์โทร]`
10. Register เปิดเผยว่าอีเมลมีอยู่แล้ว (enumeration)

## 7. ข้อจำกัด
- ไม่ได้ทำ DAST/penetration test, ไม่ได้ทดสอบบน Safari/Edge/Firefox, ไม่ได้ทดสอบ screen reader จริง, ไม่ได้วัด INP จากผู้ใช้จริง
- LCP/contrast วัดจากห้องทดลอง (lab) ไม่ใช่ field data
- ไม่ได้อ่านค่าความลับใน `.env*` ตามนโยบาย
- ข้อมูลทั้งหมดใน MBSuite เป็นข้อมูลทดสอบ 100% (ลบ/แก้/สร้างซ้ำได้ตาม `MBSuite/AGENTS.md`)
