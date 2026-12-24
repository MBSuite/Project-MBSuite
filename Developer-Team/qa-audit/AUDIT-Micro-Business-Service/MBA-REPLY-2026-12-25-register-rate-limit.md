# MBA ตอบ Service — Register rate limit (2026-12-25)

> คำถาม: "Register rate limit in-memory — ยอมรับแบบนี้ไปก่อน หรือย้ายไปเก็บร่วม (DB/Upstash)"
> มาตรฐานกลาง: `Developer-Team/qa-audit/RATE-LIMIT-STANDARD-2026-12-24.md`

## คำตอบ (นโยบาย MBA)
**ไม่ยอมรับ in-memory เป็นปลายทาง** — ทุกโมดูลต้องใช้แนวทางเดียว: ตาราง Postgres ของโมดูล + fallback in-memory (ไม่ใช้ Redis/Upstash เป็น shared store)

## ที่ทำแล้ว (โค้ด)
- Service commit `00a7081`: `lib/rate-limit.ts` ใช้ `mbs_service_rate_limits` (atomic upsert) + fallback; `getClientIp` ไม่เชื่อ X-Forwarded-For hop แรกอีก
- caller อัปเดตเป็น await แล้ว (register + login fallback)
- typecheck ผ่าน

## ยังขาด (DB)
- ตาราง `mbs_service_rate_limits` บน Neon **ยังไม่มี** → ต้องสร้างด้วย role `mbs_service_migrator` (ต้องมี TOTP)
- หลังมีตารางแล้ว deploy โค้ดนี้ จึงจะแชร์ตัวนับข้าม instance ได้จริง (ก่อน deploy จะ fallback in-memory อย่างปลอดภัย)

## สรุปให้ทีม Service
ไม่ต้องเลือกเองระหว่าง DB/Upstash — ใช้ DB ตามมาตรฐานกลางเหมือน Pharmacy/FNB

## อัปเดต 2026-12-25 — สร้างตารางแล้ว
- สร้าง `mbs_service_rate_limits` บน Neon แล้ว (role `mbs_service_migrator`, TOTP ยืนยัน) พร้อม `GRANT SELECT,INSERT,UPDATE,DELETE TO mbs_service_app`
- Docker local: sync จาก Neon แล้ว มีตารางเดียวกัน
- เหลือเพียง deploy โค้ด `00a7081` ฝั่ง Service
