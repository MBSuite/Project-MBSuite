# Audit Context — Micro-Business-Hotel · 2026-12-23

> ใช้เป็นบริบทตั้งต้นเวลาสานงาน audit ต่อ (ห้ามเดา: ยืนยันสถานะล่าสุดด้วยการคลิก/ทดสอบทุกครั้ง)

## ระบบ
- แอป: Micro-Business-Hotel (โมดูลโรงแรม/ที่พัก) — repo `Micro-Business-Hotel`
- URL: https://micro-business-hotel.vercel.app
- สภาพแวดล้อม: deployed · desktop + mobile 390/320
- บัญชีทดสอบ: `qa.test.hotel.*` = retired · บัญชี `TEST-DATA-MASTER.md` U08–U10 (`RHABAAX`) = **ล็อกอินได้ 200 แล้ว (2026-12-24)** หลังข้อมูลใน Neon ครบ · ร้านทดสอบอื่นที่เคยใช้ `RAH7KZH`, `RUX3E8V`

## ขอบเขตที่ตรวจแล้ว
13 route patterns · ภาพ desktop/mobile 13/13 · UX acceptance 360/768/1440 · security review (source) · ตรวจซ้ำหลัง dev แก้หลายรอบถึง 2026-12-23

## Findings (สถานะล่าสุด · ตรวจซ้ำ 2026-12-23)

| รายการ | สถานะ |
|---|---|
| HOTEL-21-01/02/05/06/07 | ✅ แก้แล้ว |
| HOTEL-21-03 (Legal/Privacy) | ✅ deployed ไม่มี `[เบอร์โทร]` แล้ว |
| HOTEL-21-04 (Help) | ✅ อีเมล + ฟอร์ม |
| UX-21-01 contrast | ✅ `6b66001` · วัดซ้ำ 0 จุดต่ำกว่า 4.5:1 ที่ `/`, `/login`, `/register` |
| UX-21-05 LCP | ✅ landing วัดเอง 1.60s (360px) / 1.58s (1440px) · ⬜ dashboard ยังไม่ได้วัดแยก |
| SEC-21-01 rate limit | ✅ `/api/auth/login` ใช้ shared DB-backed `mbs_hotel_rate_limits` (`02bf024`) · dev ยืนยัน deployed 401×10 → 429×2 (ไม่ทดสอบ brute-force ซ้ำบน production) · ⚠️ `/api/register` ยังใช้ in-memory `checkRateLimit` (`lib/rate-limit.ts`) |
| SEC-21-02 image tenant | ✅ `c63b72d` · `requireRole` + tenant scoping · deployed ไม่ล็อกอิน = 401 |
| SEC-21-04 JWT revoke | 🟠 `46ab317` token_version · API guard: `/api/rooms` 200 → 401 หลัง logout · แต่ `/staff/*` ใช้ `getSession()` อย่างเดียว ไม่ตรวจ `tokenVersion` (`requireRole` ใน `lib/auth/rbac.ts` ตรวจให้ API แล้ว) |
| SEC-21-05 CSP | 🟠 บางส่วน: มี frame-ancestors/base-uri/object-src/form-action แต่ยังไม่มี default-src/script-src |
| SEC-21-06 password | ✅ ขั้นต่ำ 8 |
| SEC-21-08 upload | ✅ magic bytes + จำกัด 4MB (`02bf024` · ตรวจจากโค้ด ยังไม่รัน runtime) |
| PWA manifest | ✅ `/manifest.webmanifest` = 200 (service worker ยังไม่มี) |
| Register email enumeration | ❌ ยังเปิด (ต้องมี flow ยืนยันอีเมล) |

## ยืนยันบน deployed แล้ว
contrast · manifest · เบอร์โทร · image proxy auth (401) · sidebar Terms/Privacy/Help · settings labels · เป้ากด 44px · รหัสผ่าน 8 · frame-ancestors + X-Frame-Options DENY · LCP landing

## ยังเปิดอยู่
- **LIVE-23-03 (🔴)** Login API 200 + cookie ตั้งแล้ว แต่ UI ไม่ redirect ไป `/staff/dashboard` (ค้าง `/login`) — ยืนยันรีวิวใหม่ 2026-12-23/24
- **LIVE-24-01 (🟠)** หน้า staff ไม่ตรวจ role ระดับหน้า: kitchen/cashier เปิด `/staff/users`, `/staff/rooms`, `/staff/bookings`, `/staff/housekeeping`, `/staff/settings` ผ่าน URL ได้ (API ตอบ 403 แต่หน้าแสดงเต็ม)
- **LIVE-24-02 (🟠)** cashier เพิ่มหมวดหมู่ใน `/staff/settings` → API 403 แล้วเด้ง alert ดิบ `Failed to fetch` แทนข้อความไม่มีสิทธิ์
- **LIVE-23-04 (🟠)** Register กดสมัครแล้วรอ ~5–8s กว่าจะแสดงผลสำเร็จ (ระหว่างรอแสดง "กำลังสมัคร...")
- CSP `script-src` (ต้องทำ nonce กับ Next)
- Register email enumeration (ต้องมีอีเมลยืนยัน)
- JWT revoke ยังไม่ครอบหน้า `/staff/*`
- Dashboard LCP ยังต้องวัดแยก |

## ข้อจำกัด
- LCP/contrast เป็น lab measurement ไม่ใช่ field data (INP ยังไม่ได้วัดจากผู้ใช้จริง)
- ไม่ได้ทดสอบ screen reader, Safari/Edge/Firefox, zoom 200%
- คอลัมน์ `token_version` บน production: dev ยืนยันว่า apply แล้ว แต่ผู้ตรวจไม่ได้เชื่อมต่อ production DB เพื่อดูเอง
- ไม่ได้ทดสอบ brute-force ซ้ำบน production (ใช้ผลทดสอบของผู้พัฒนา)

## ข้อมูลในระบบตอนตรวจ
production หลังรีเซ็ตไม่มีข้อมูล (ชุดทดสอบ `RAH7KZH` เป็นข้อมูลทดสอบ 100%) · รีวิวใหม่ 2026-12-23 สร้างร้านทดสอบ `RUX3E8V` (qa3.1798009285867@example.com) เป็นข้อมูลทดสอบ 100% เช่นกัน |

## ไฟล์อ้างอิง
`Micro-Business-Hotel-SITEMAP.md` (โฟลเดอร์นี้) · `../../dev-queue/qa-2026-12-20/HOTEL-SITEMAP-FIXES-2026-12-21.md`
