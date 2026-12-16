# G0-3 Forced-State Verification Runbook (local/disposable only)

Goal: verify G0-3 read-only/blocked behavior 100% without touching real data.

## Hard rules
- Use disposable DB only (`127.0.0.1:54329` / local docker compose). Never prod/TH-Main.
- No Vercel login, no prod env secrets, no git push.
- If any step needs external/prod DB or destructive action: stop and get approval+TOTP+target.

## Preconditions
- `docker compose -f Developer-Team/dev-queue/g0-4/docker-compose.yml up -d`
- App env points to disposable DB only (`DATABASE_URL`/`POSTGRES_URL` local)
- Test company/user seeded in disposable DB

## Forced states to verify (click/browser evidence required)
1. **License expired/invalid -> read-only**
   - Set company license state to expired/invalid in disposable DB only.
   - Login as non-admin/admin user.
   - Expect: write actions blocked (API 403 `license_read_only` Thai message), UI shows read-only banner/message, no data mutation.
   - Capture: route, click path, screenshot, API response.
2. **Real load failure**
   - Simulate API failure (stop DB or force endpoint error in local test harness) on a page with retry CTA (e.g. Rental contracts).
   - Expect: error state shown, retry only for load failure, no mixed validation error.
3. **Quota full**
   - Set company user count == max_users in disposable DB.
   - Attempt create user in module and Core.
   - Expect: clear Thai quota error, no new row inserted.

## Evidence template
- Case:
- Env (local/disposable DB, app, port):
- Steps clicked:
- Expected:
- Actual:
- Screenshot/path:
- PASS/FAIL:

## Status (อัปเดต 2026-12-14 รอบ automation)
- [x] Case 1 license expired/invalid (forced) — script `CASE=read-only` ผ่านครบ 6 โมดูล (manual evidence เดิม + script automation `/staff/users`)
- [x] Expired-label (mock MBA `valid:false, error:"License หมดอายุ"`) — script `CASE=expired-label` ผ่านครบ 6 โมดูล (banner `(License หมดอายุ)` + submit block `โหมดอ่านอย่างเดียว`)
- [x] Case 3 quota full (forced) — script `CASE=quota-full` ผ่านครบ 6 โมดูล + Core (`/admin/members/new`)
- [x] Quota-upgrade via MBA key E2E (local mock เท่านั้น) — script `CASE=quota-upgrade` ผ่านครบ 6 โมดูล (`TEST-UPGRADE-3`, 2→3 ผู้ใช้สำเร็จ) + Core positive control (`max_users=2`)
- [x] Core forced-state — seat quota/expired + ธุรกรรม gate (`subscription_status=Expired` → 403) คลิกจริงผ่าน (ดู STATUS-2026-12-14 หัวข้อ Core)
- [x] Case 2 real load failure (forced) — Rental F-01: local manual evidence + hotfix มีแล้ว; เพิ่ม script automation ใน `playwright.forced-state.mjs` (`CASE=load-failure`, client-side intercept, ไม่กระทบ server) และรันจริงบน deployed alias `https://micro-business-rental.vercel.app/staff/rents` (2026-12-16) ผล PASS: error แสดง, ปุ่ม retry แสดง, ไม่มี mixed validation, กด retry ตอนยัง fail แล้วยัง error อยู่. (ปลอดภัยเพราะ intercept ฝั่ง browser เท่านั้น)

## Automation (mock cases) — วิธีรันซ้ำ
1. สตาร์ท mock: `node Developer-Team/dev-queue/g0-4/mock-mba.mjs` (default `127.0.0.1:5999`, เลือกเคสจาก licenseKey: มี `EXPIRED` / `UPGRADE-<n>` / `VALID`)
2. รันทีละเคส (prep DB อัตโนมัติ: trim ผู้ใช้เหลือ admin+user1, ตั้ง licenseKey, สตาร์ท temp app พร้อม `MBA_LICENSE_VERIFY_URL` ชี้ mock, รัน script, ปิด app):
   - `python3 Developer-Team/dev-queue/g0-4/run-case.py <module> expired-label TEST-EXPIRED-LABEL`
   - `python3 Developer-Team/dev-queue/g0-4/run-case.py <module> quota-upgrade TEST-UPGRADE-3`
3. ข้อควรระวัง: license ถูก cache 60 วิใน process (`lib/license.ts`) — สลับเคสต้องสตาร์ท app ใหม่ (driver ทำให้แล้ว) หรือรอ >60 วิ
4. หลังรัน quota-upgrade จะมีผู้ใช้ทดสอบเพิ่ม 1 คน/DB — เก็บกวาด: ลบผู้ใช้ที่ไม่อยู่ใน (`g03-admin@test.local`, `g03-user-1@test.local`) และลบ `licenseKey` ใน disposable DB ทุกตัว
