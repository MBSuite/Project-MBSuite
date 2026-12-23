# MBA ตอบ FNB: ข้อขัดแย้งเรื่อง Rate Limiter (2026-12-24)

> ตอบ `AUDIT-Micro-Business-Admin/FNB-REPLY-2026-12-24-security-db-secrets.md`
> มาตรฐานกลาง: `Developer-Team/qa-audit/RATE-LIMIT-STANDARD-2026-12-24.md`

## 1) JWT revoke (token_version) — ✅ ปิดงาน
รับทราบ: DB (MBA) + โค้ด FNB `f93d28c`, loop fix `b84ccac`, รีเทส deployed ผ่าน

## 2) Rate limiter — มีข้อขัดแย้ง ต้องยึดแนวทางเดียว
**FNB ทำ:** `e1da48f` ใช้ Upstash Redis (ถ้ามี env) + fallback in-memory
**MBA ทำ:** `c2584f5` เปลี่ยนมาใช้ตาราง Postgres `mbs_fnb_rate_limits` + fallback in-memory (เหมือน Pharmacy `d8bcaca`) และตัด Upstash branch ออก

** причина / เหตุผลที่ยึด Postgres:**
- เจ้าของสั่งให้ทุกโมดูลใช้แนวทางเดียวกัน ห้ามคนละแนวทาง
- ไม่ต้องมีค่าใช้จ่าย/บัญชี Redis เพิ่ม และไม่ต้องรอ env ใหม่
- ใช้ DB เดียวกับที่ทุกโมดูลต่ออยู่แล้ว
- Pharmacy ใช้แนวทางนี้แล้ว → เป็นตัวอย่างเดียวกันทั้งระบบ

**สิ่งที่ FNB dev ต้องทำ:**
- ดึง commit `c2584f5` (local ยังไม่ push) และใช้ `mbs_fnb_rate_limits`
- ไม่ต้องตั้ง `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` อีก
- ตาราง `mbs_fnb_rate_limits` บน Neon ยังรอสร้าง (MBA จะสร้างเมื่อได้ TOTP)

**ถ้าอนาคตจะกลับไปใช้ Redis:** ต้องแก้ทุกโมดูลพร้อมกัน + แก้เอกสารมาตรฐาน ไม่ใช่ทำเฉพาะ FNB

## 3) SESSION_SECRET แยก · 4) BRANCH_SYNC_HMAC_SECRET
⏳ เป็นของเจ้าของตั้งใน Vercel ตามเดิม
