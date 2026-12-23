# MBA อธิบายให้ FNB: ปัญหา Rate Limit ไม่แชร์ข้าม instance (2026-12-24)

> ตอบข้อ 2 ของ `AUDIT-Micro-Business-Admin/FNB-HANDOFF-2026-12-24-security-db-secrets.md`

## ปัญหาคืออะไร
`lib/rate-limit.ts` ของ FNB เก็บตัวนับใน `Map` ของโปรเซส (มี sweep กันหน่วยความจำโตแล้ว) ถ้าไม่ได้ตั้ง Redis:
- Vercel/serverless รันหลาย instance พร้อมกัน แต่ละ instance มี `Map` ของตัวเอง
- ลิมิตที่ตั้งไว้ (เช่น login 10 ครั้ง/5 นาที) จึงกลายเป็น "10 × จำนวน instance" โดยพฤติกรรม
- ถ้า `getClientIp` คืน `"unknown"` (ไม่มี header ของ platform / ไม่ได้เปิด `TRUST_PROXY_HEADERS=1`) ทุกคนจะถูกนับรวมคีย์เดียว → ล็อกทั้งระบบง่ายเกินไป

## FNB รองรับ Redis อยู่แล้ว
โค้ดมี shared store แบบ Upstash Redis REST (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) ถ้าตั้ง env ทั้งคู่ ทุก instance จะนับรวมกันทันที (fallback in-memory ถ้า Redis ล่ม)

## ทางเลือก (เจ้าของเลือก)
| ทาง | ต้องทำ | ค่าใช้จ่าย |
|---|---|---|
| A. Upstash Redis | เจ้าของสร้าง Upstash แล้วตั้ง env 2 ตัวใน Vercel | มีค่าบริการ |
| B. ตาราง Postgres | MBA สร้างตาราง `mbs_fnb_rate_limits` ให้ (เหมือน Pharmacy) แล้ว FNB dev เปลี่ยน limiter ให้อ่าน/เขียนตาราง | ไม่มีค่าใช้จ่ายเพิ่ม |

## MBA ทำได้แล้ว / รออะไร
- ทำได้: ตาราง Postgres (ทาง B) เมื่อเจ้าของเลือก
- ต้องรอ: env ของ Upstash (ทาง A) เป็นของเจ้าของ; การแก้โค้ด limiter เป็นของ FNB dev

## ตัวอย่าง Pharmacy (ทำแล้ว)
Pharmacy ใช้ตาราง `mbs_pharmacy_rate_limits (key, window_start, count)` + atomic upsert และ fallback in-memory (commit `d8bcaca`) ใช้เป็นแนวทางได้

## อัปเดต 2026-12-24 — ใช้แนวทางเดียวทั้งระบบ
- **อ่านมาตรฐานกลาง:** `Developer-Team/qa-audit/RATE-LIMIT-STANDARD-2026-12-24.md`
- FNB ใช้ `mbs_fnb_rate_limits` + fallback in-memory (เหมือน Pharmacy) · ตัด Upstash branch ออกแล้ว
- ตาราง `mbs_fnb_rate_limits` ยังรอสร้างบน Neon (ต้องมี TOTP)
