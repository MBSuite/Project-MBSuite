# MBA Response — รายการค้าง Pharmacy (2026-12-24)

> ตอบกลับรายงาน `AUDIT-Micro-Business-Admin/PHARMACY-OPEN-ITEMS-2026-12-24.md`
> หลักการแบ่งงาน: **MBA รับเฉพาะงาน DB/ข้อมูล** · งานหน้าเว็บ/โค้ด/infra/security ของ Pharmacy เป็นของทีม Pharmacy

## ของ MBA (รับผิดชอบ)
- Master data/environment: `TEST-DATA-MASTER.md` เป็นแหล่งความจริง · Neon = ข้อมูลออนไลน์ · Docker = สำเนา sync ด้วย `scripts/sync-docker-from-neon.sh`
- ถ้าทีม Pharmacy จะทำ JWT revoke และต้องการคอลัมน์ DB (`token_version` ใน `mbs_pharmacy_users`) แจ้งมาได้ MBA เพิ่มให้ (ปัจจุบันยังไม่มีคอลัมน์)

## ไม่ใช่ของ MBA (ทีม Pharmacy ต้องทำเอง)
| รายการ | เจ้าของ |
|---|---|
| Rate limit shared store (Redis/Upstash) | Pharmacy dev + เจ้าของ infra ตัดสินใจ |
| License key เก็บ plaintext / key เข้ารหัส / rotate | Pharmacy dev + เจ้าของ secret |
| JWT 7 วัน ไม่มี revoke (โค้ด/nโยบาย) | Pharmacy dev (DB column: MBA ช่วยได้เมื่อขอ) |
| `/api/images/*` tenant check / public receipt policy | Pharmacy dev + เจ้าของกำหนดนโยบาย |
| Latency reports/prescriptions 3–4s | Pharmacy dev (profiling/tuning) |
| UX/UI (แก้แล้ว `f4a0b7b`) | Pharmacy dev |

## ข้อสรุป
รายงานนี้ไม่ใช่ DB handoff ทั้งหมด — หลายข้อเป็นหน้าเว็บ/โค้ดของ Pharmacy ไม่ควรส่งต่อให้ MBA โดยตรง

## อัปเดต 2026-12-24 (ทำ DB ตามที่ร้องขอแล้ว)
- เพิ่มคอลัมน์ `mbs_pharmacy_users.token_version integer NOT NULL DEFAULT 0` บน Neon (รันด้วย role `mbs_pharmacy_migrator` ผ่าน Neon MCP, TOTP ยืนยันแล้ว)
- ตรวจหลังแก้: มีคอลัมน์จริง · Docker local sync จาก Neon แล้ว (`scripts/sync-docker-from-neon.sh pharmacy`) มีคอลัมน์เดียวกัน
- **ต่อไป (ทีม Pharmacy):** implement revoke ในโค้ด — ใส่ `tokenVersion` ใน JWT, ตรวจกับ DB, increment ตอน logout/เปลี่ยนรหัส

## อัปเดต 2026-12-24 (ต่อ) — ตาราง rate limit
- สร้าง `mbs_pharmacy_rate_limits (key text PK, window_start timestamptz NOT NULL, count integer NOT NULL DEFAULT 0)` บน Neon แล้ว (role `mbs_pharmacy_migrator`, TOTP ยืนยัน)
- Docker local: sync จาก Neon แล้ว มีตารางเดียวกัน
- **ต่อไป (ทีม Pharmacy):** เปลี่ยน `lib/rate-limit.ts` จาก `Map` มาใช้ตารางนี้ (fixed/sliding window + cleanup แถวเก่า)

## อัปเดต 2026-12-24 (แก้ rate limit แล้ว)
- `lib/rate-limit.ts` เปลี่ยนจาก `Map` ในหน่วยความจำมาใช้ตาราง `mbs_pharmacy_rate_limits` (fixed window, atomic upsert) + fallback in-memory ถ้า DB ล่ม
- ล้างแถวเก่า > 1 วันเป็นครั้งคราว (1% ของ request)
- อัปเดต caller: `app/api/auth/login/route.ts`, `app/api/register/route.ts` เป็น `await checkRateLimit(...)`
- typecheck ผ่าน · ทดสอบ SQL บน docker local (นับเพิ่ม/รีเซ็ตเมื่อพ้น window) ผ่าน
- commit Pharmacy `d8bcaca`

## อัปเดต 2026-12-24 (มาตรฐานเดียว)
- อ่านมาตรฐานกลาง: `Developer-Team/qa-audit/RATE-LIMIT-STANDARD-2026-12-24.md`
- Pharmacy เป็นตัวอย่างอ้างอิงของแนวทางนี้ (ตาราง `mbs_pharmacy_rate_limits` + fallback)
