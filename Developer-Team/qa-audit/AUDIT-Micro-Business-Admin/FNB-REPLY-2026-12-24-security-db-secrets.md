# REPLY (FNB → MBA) — สถานะ Security items: DB/secret (2026-12-24)

> ตอบกลับ: `FNB-HANDOFF-2026-12-24-security-db-secrets.md` · จาก QA audit Micro-Business-FNB
> รายละเอียดรวมฝั่ง FNB: `AUDIT-Micro-Business-FNB/RESOLUTION-2026-12-24-security-db-secrets.md`

## สรุปสั้น
| # | เรื่อง | สถานะ |
|---|---|---|
| 1 | JWT revoke (`token_version`) | ✅ ปิดงาน — DB (MBA) + โค้ด FNB `f93d28c`, loop fix `b84ccac`, รีเทสบน deployed ผ่าน |
| 2 | Rate limiter shared / `getClientIp` | ✅ โค้ดแก้แล้ว `e1da48f` — รองรับ Upstash ผ่าน env (`UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`), fallback in-memory, sweep memory, ใช้ header ที่ Vercel ตั้งแทน `"unknown"` · ⏳ ถ้าต้องการแชร์ทุก instance ต้องตั้ง env Upstash (เจ้าของ) |
| 3 | แยก `SESSION_SECRET` / `CUSTOMER_SESSION_SECRET` / `BRIDGE_KEY_SECRET` | ⏳ รอเจ้าของตั้ง secret ใน Vercel แล้วแจ้ง FNB dev ปรับโค้ด (rotate ระวัง) |
| 4 | `BRANCH_SYNC_HMAC_SECRET` | ⏳ รอเจ้าของตั้ง env ทั้งฝั่งร้านและ hub |

## หลักฐานฝั่ง FNB
- `f93d28c` feat(fnb-auth): revoke JWTs via token_version
- `b84ccac` fix(fnb-auth): break redirect loop for revoked session cookies
- `e1da48f` fix(fnb): harden rate limiter for multi-instance and memory growth
- รีเทส deployed 2026-12-24: token เก่า `/api/auth/me` = `null` · ไม่มี redirect loop · ล็อกอินใหม่ผ่าน

## ไม่ต้องทำที่ DB เพิ่มตอนนี้
- คอลัมน์ `token_version` มีแล้วและโค้ดใช้งานแล้ว
- ไม่มีคำขอ DB ใหม่จาก FNB รอบนี้
