# RESOLUTION (MBA→FNB) — Security items: DB/secret (2026-12-24)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/FNB-HANDOFF-2026-12-24-security-db-secrets.md`

## 1) JWT revoke ตอน logout (DB) — ✅ ทำแล้ว
- รันบน Neon ด้วย role `mbs_fnb_migrator`:
  `ALTER TABLE mbs_fnb_users ADD COLUMN IF NOT EXISTS token_version integer NOT NULL DEFAULT 0;`
- ตรวจหลังแก้: `token_version | integer | NOT NULL | default 0` มีอยู่จริง
- Docker local: sync จาก Neon แล้ว (`scripts/sync-docker-from-neon.sh fnb`) พบคอลัมน์เดียวกัน
- **หมายเหตุสิทธิ์ (เจ้าของยืนยัน 2026-12-24):** `ALTER` สำเร็จเพราะ Neon MCP ต่อด้วย role ที่เป็น **เจ้าของตาราง (table owner)** อยู่แล้ว — **ไม่ต้องโอน ownership** และ **ไม่ต้องรีเซ็ตรหัสผ่าน/secret** ใด ๆ
- **ต่อไป:** แจ้ง FNB dev ใส่ `tokenVersion` ใน JWT + ตรวจกับ DB + increment ตอน logout/เปลี่ยนรหัส (เป็นงานโค้ด)

## 2) Rate limiter shared store — ⏳ รอเจ้าของตัดสินใจ
- ต้อง provision Upstash Redis หรือตาราง DB สำหรับ rate limit แล้วแจ้ง env ให้ dev แก้โค้ด
- ทางเลือกถ้าไม่ทำ: ยอมรับเป็นข้อจำกัด (in-memory ต่อ instance)

## 3) แยก SESSION_SECRET — ⏳ เจ้าของตั้งใน Vercel
- `SESSION_SECRET`, `CUSTOMER_SESSION_SECRET`, `BRIDGE_KEY_SECRET` (rotate อย่างระวัง)

## 4) BRANCH_SYNC_HMAC_SECRET — ⏳ เจ้าของตั้งใน Vercel (ทั้งฝั่งร้านและ hub)

## ขอบเขตที่ทำ
- ทำ: ข้อ 1 (DB) + sync docker + ตรวจผล
- ไม่ทำ: ข้อ 2–4 เพราะเป็น secret/infra ของเจ้าของ (ผมแตะ Vercel secret ไม่ได้)
