# HANDOFF (FNB → MBA/เจ้าของ) — Security items ที่ต้องแก้ที่ DB/Secret (2026-12-24)

**จาก:** QA audit Micro-Business-FNB (`Developer-Team/qa-audit/AUDIT-Micro-Business-FNB`)
**เหตุผลส่งมา:** เจ้าของกำหนดว่า “ถ้าเป็นปัญหาที่ DB ให้หยุด แล้วให้ MBA แก้” + งานที่ต้องแก้ secret/env ให้เจ้าของดำเนินการ

## สิ่งที่แก้ที่ฝั่งโค้ดแล้ว (ไม่ต้องทำ) — FNB commit `c096ef6`
- `/api/images/[...pathname]`: เพิ่ม `requireRole("admin","kitchen","cashier")` + ตรวจ prefix `product-images/<shop>` + `Cache-Control: private` (เดิมไม่มี auth/tenant scope)
- API writes: เพิ่มการปฏิเสธ cross-site `Origin`/`Sec-Fetch-Site: cross-site` ใน `proxy.ts` (เสริม CSRF baseline)
- หมายเหตุ: ยังต้อง deploy commit นี้ (พี่ฆัง deploy เอง)

## 1) JWT revoke ตอน logout (ต้องมีคอลัมน์ DB)
**ปัญหา:** staff JWT อายุ 7 วัน, logout ลบแค่ cookie → token ที่หลุดยังใช้ได้จนหมดอายุ (`lib/auth/session.ts`)
**ต้องทำ (DB):**
```sql
ALTER TABLE mbs_fnb_users ADD COLUMN token_version integer NOT NULL DEFAULT 0;
```
**หลังมีคอลัมน์:** แจ้งผมเพื่อแก้โค้ด (ใส่ `tokenVersion` ใน JWT, ตรวจกับ DB ใน `getSession`/RBAC, increment ตอน logout/เปลี่ยนรหัส) — ส่วนนี้เป็นโค้ด ผมทำต่อได้
**ตรวจก่อน/หลัง:** `SELECT column_name FROM information_schema.columns WHERE table_name='mbs_fnb_users' AND column_name='token_version';`

## 2) Rate limiter ยัง in-memory ต่อ instance
**ปัญหา:** `lib/rate-limit.ts` เก็บ `Map` ในโปรเซสเดียว → serverless หลาย instance แชร์ไม่ได้; `getClientIp` คืน `"unknown"` เมื่อไม่มี `TRUST_PROXY_HEADERS=1`
**ต้องทำ:** provision shared store (Upstash Redis หรือตาราง DB สำหรับ rate limit) แล้วแจ้ง connection env ให้ผมแก้โค้ดต่อ
**ทางเลือกถ้าไม่ทำ:** ระบุเป็นข้อจำกัดที่ยอมรับ

## 3) SESSION_SECRET ใช้ร่วมหลายบทบาท (ต้องตั้ง secret ใหม่)
**ปัญหา:** `SESSION_SECRET` ถูกใช้ทั้ง staff JWT, customer JWT, เข้ารหัส Bridge key (`lib/bridge-key.ts`) และ Core-link credential
**ต้องทำ (เจ้าของ/ผู้ดูแล env):** ตั้ง secret แยกใน Vercel เช่น `SESSION_SECRET`, `CUSTOMER_SESSION_SECRET`, `BRIDGE_KEY_SECRET` แล้วแจ้งผมเพื่อปรับโค้ดให้อ่านแยก (ต้อง rotate อย่างระวัง)

## 4) intl-sync: HMAC เป็น optional
**ปัญหา:** `lib/intl-sync/push.ts` ลงนามด้วย HMAC เฉพาะเมื่อมี `BRANCH_SYNC_HMAC_SECRET` (ปลายทางตรวจแล้ว fail closed ถ้าไม่มี secret)
**ต้องทำ (env):** ตั้ง `BRANCH_SYNC_HMAC_SECRET` ให้ทั้งฝั่งร้านและ hub

## หลักฐาน
- โค้ดที่อ่าน: `app/api/images/[...pathname]/route.ts`, `lib/rate-limit.ts`, `lib/auth/session.ts`, `lib/bridge-key.ts`, `lib/intl-sync/{hmac,push}.ts`
- งานเดิม: `AUDIT-Micro-Business-FNB/Micro-Business-FNB-SITEMAP.md` §security
