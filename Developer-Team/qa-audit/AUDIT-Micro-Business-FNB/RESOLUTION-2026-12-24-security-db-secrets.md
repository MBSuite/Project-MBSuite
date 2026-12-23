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

## 5) Follow-up ฝั่งโค้ด FNB (2026-12-24) — JWT revoke ใช้ `token_version` แล้ว
- Commit FNB `f93d28c` (`feat(fnb-auth): revoke JWTs via token_version`):
  - `prisma/schema.prisma`: `User.tokenVersion Int @default(0) @map("token_version")` (ตรงคอลัมน์ที่ MBA เพิ่ม)
  - `lib/auth/session.ts`: ฝัง `tokenVersion` ใน JWT และตอน verify เทียบกับ DB (ถ้าไม่ตรง/ไม่ active = ถือว่า logged out) + `revokeUserSessions()`
  - `app/api/auth/logout/route.ts`: increment `token_version` ก่อนล้าง cookie
  - `app/api/users/[id]/route.ts`: increment เมื่อเปลี่ยนรหัสผ่านหรือปิดใช้งาน
- ตรวจ: `pnpm typecheck` ผ่าน, `pnpm build` ผ่าน
- สถานะ: แก้ในเครื่องแล้ว **รอ deploy + รีเทส**

## 6) Retest JWT revoke บน deployed (2026-12-24) หลัง deploy `f93d28c`
- ✅ token เก่าใช้ไม่ได้จริง: ล็อกอิน U04 → เก็บ cookie → กด logout (200) → เอา cookie เดิมใส่กลับ → `/api/auth/me` = `{"user":null}`
- 🔴 **พบ regression ใหม่:** cookie ที่ถูก revoke ยังผ่าน proxy (ตรวจแค่ JWT signature) → เข้า `/staff/dashboard` ได้ ERR_TOO_MANY_REDIRECTS (วน /staff → /login → /staff)
- แก้แล้ว FNB commit `b84ccac`: เพิ่ม `/api/auth/clear` (ล้าง cookie แล้วไปต่อ) และให้ staff layout / queue / receipt redirect ผ่าน endpoint นี้แทน `redirect("/login")` ตรง ๆ
- ตรวจ: `pnpm typecheck` ผ่าน · สถานะ `FIXED (รอ deploy + รีเทส)`

## 7) Retest redirect-loop fix บน deployed (2026-12-24) หลัง deploy `b84ccac`
- ✅ ไม่มี ERR_TOO_MANY_REDIRECTS แล้ว: เอา cookie ที่ถูก revoke ใส่กลับ → เปิด `/staff/dashboard` → ไปจบที่ `/login` และ cookie ถูกล้าง (`/api/auth/clear`)
- ✅ `/api/auth/me` = `{"user":null}` สำหรับ token เก่า
- ✅ ล็อกอินใหม่ด้วย U04 ผ่าน เข้า `/staff/dashboard` ได้ปกติ
- สรุป: JWT revoke (token_version) + loop fix ทำงานครบบน deployed

## 8) Rate limiter (2026-12-24) — แก้โค้ดฝั่งเว็บแล้ว
- FNB commit `e1da48f`:
  - `lib/rate-limit.ts`: `checkRateLimit` เป็น async + รองรับ shared store ผ่าน Upstash Redis REST (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) แบบไม่ต้องเพิ่ม SDK; ถ้าไม่มี env หรือ Redis ล่ม → fallback in-memory
  - เพิ่ม sweep bucket หมดอายุ + จำกัดจำนวน key (`MAX_KEYS`) กัน memory โตไม่จำกัด
  - `getClientIp`: บน Vercel ใช้เฉพาะ header ที่แพลตฟอร์มตั้ง (`x-vercel-forwarded-for`, `x-real-ip`) แทน `"unknown"`; `x-forwarded-for` ยังใช้เฉพาะเมื่อ `TRUST_PROXY_HEADERS=1`
  - อัปเดต call site 6 จุดให้ await (login, register, customer login/register)
- ตรวจ: `pnpm typecheck` ผ่าน · `pnpm build` ผ่าน
- สิ่งที่เหลือ (ของเจ้าของ): ตั้ง `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` ใน Vercel ถ้าต้องการให้ตัวนับแชร์ทุก instance (ถ้าไม่ตั้ง ยังใช้ in-memory ต่อ instance ตามเดิม)

## 9) Rate limiter ตามมาตรฐานกลาง (2026-12-24) หลัง MBA สร้างตาราง
- อัปเดต: MBA สร้าง `mbs_fnb_rate_limits (key text PK, window_start timestamptz, count integer)` บน Neon + docker local แล้ว (มาตรฐาน `Developer-Team/qa-audit/RATE-LIMIT-STANDARD-2026-12-24.md`)
- FNB commit `15737d1`: เปลี่ยน shared store เป็นตาราง Postgres ด้วย atomic upsert (fixed window) ตามมาตรฐาน, ตัด Upstash/Redis ออก, คง fallback in-memory + sweep/limit memory
- ทดสอบ SQL จริงกับ DB local (docker): `limit=2` → ครั้งที่ 1 `ok:true remaining:1`, ครั้งที่ 2 `ok:true remaining:0`, ครั้งที่ 3 `ok:false` ✅
- ตรวจ: `pnpm typecheck` ผ่าน · `pnpm build` ผ่าน · eslint ผ่าน
- สถานะ: โค้ดเสร็จ **รอ deploy**

## 10) Retest rate limiter บน deployed (2026-12-24) หลัง deploy `15737d1`
- 🔴 **ยังไม่ทำงานเป็น shared store:** ยิงล็อกอินผิด 12 ครั้งอีเมลเดิม → 401 ทั้งหมด (ไม่บล็อกที่ 10) แล้วค่อยเจอ 429 แบบไม่สม่ำเสมอ = ยังเป็น in-memory ต่อ instance
- ตรวจ Neon (read-only): `mbs_fnb_rate_limits` = **0 แถว** · `role_table_grants` ของตาราง = **ว่าง (ไม่มี grant)** · owner = `mbs_fnb_migrator`
- คาดว่าแอป role `mbs_fnb_app` ยังไม่มีสิทธิ์ → query throws → fallback in-memory
- **ส่งให้ MBA (DB):** `AUDIT-Micro-Business-Admin/FNB-HANDOFF-2026-12-24-rate-limit-grant.md` ขอ `GRANT SELECT, INSERT, UPDATE, DELETE ... TO mbs_fnb_app`
- ไม่แก้ DB เองตามคำสั่งเจ้าของ

## 11) Retest rate limiter หลัง MBA grant (2026-12-24) — ✅ ผ่าน
- ยิงล็อกอินผิดอีเมลใหม่ 12 ครั้ง: `401` 10 ครั้ง แล้ว `429` ครั้งที่ 11–12 (สม่ำเสมอ)
- ตรวจ Neon: มีแถวใน `mbs_fnb_rate_limits` เช่น `login:email:qa.ratelimit.probe2@example.test count=12` และ `login:ip:27.130.12.61 count=12` → แอปเขียนลงตารางกลางได้จริง (shared store ทำงาน)
- ล็อกอินปกติ U04 ยังได้ 200 ไม่ถูกบล็อค
- สรุป: ข้อ 2 ปิดงาน (ตาราง + grant + โค้ด `15737d1` ทำงานครบ)
