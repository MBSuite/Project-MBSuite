# G0-4 Local Regression Harness (approved local-only)

## Scope (approved by พี่ฆัง 2026-12-13)
- Disposable postgres container: `postgres:16-alpine` on `127.0.0.1:54329` only
- Local next dev servers pointing to test DB only
- Expand harness to 6 modules (FNB/Retail/Hotel/Rental/Service/Pharmacy)
- Regression tests: signup role, FNB order visibility, Retail checkout transaction, category-required validation
- Playwright click/E2E local only

## Status
- [x] Docker available
- [x] `mbs-integration-pg` running on 127.0.0.1:54329
- [x] Regression checks pass: 62/62 (`run-regressions.mjs`, 2026-12-13) — covers signup role, FNB order visibility, Retail checkout tx/fallback, category-required validation, G0-3 read-only proxy/rbac, Rental modal friction, Core quota guard, Thai license_read_only message
- [x] 6-module local dev harness smoke (sequential, disposable DB 127.0.0.1:54329) — Rental/Hotel/Pharmacy/Retail/Service/FNB `pnpm dev` boot + `GET /login` = 200 (2026-12-13)
- [~] Playwright smoke: browser deps present (`~/.cache/ms-playwright` chromium headless shell). Retail login page loaded via Playwright MCP snapshot on existing local server `http://localhost:4314/login` (2026-12-14, smoke only / not full click E2E). Script: `playwright.smoke.mjs` (รองรับ `ONLY=Retail`).
- [~] Forced-state local verification (disposable DB เท่านั้น, Playwright click จริง):
  - FNB (`fnb_test`): PASS unverified read-only, PASS expired/invalid, PASS quota-full 4/4 (`evidence-g03-fnb-readonly-users.png`, `evidence-g03-fnb-readonly-expired.png`, `evidence-g03-fnb-quota-full.png`)
  - Retail (`retail_g03_test`, schema push หลัง `yes`): PASS quota-full 2/2, PASS unverified read-only + submit blocked (`evidence-g03-retail-quota-full.png`, `evidence-g03-retail-readonly-users.png`)
  - Hotel (`hotel_g03_test`, schema push หลัง `yes`): quota-full 2/2 blocked + read-only banner/submit block (รีเช็กแล้ว `evidence-g03-hotel-readonly-users-recheck.png`)
  - Pharmacy (`pharmacy_g03_test`, schema push หลัง `yes`): quota-full 2/2 blocked + read-only unverified + submit blocked (`evidence-g03-pharmacy-quota-full.png`, `evidence-g03-pharmacy-readonly-users.png`)
  - Service (`service_g03_test`, schema push หลัง `yes`): quota-full 2/2 blocked + read-only unverified + submit blocked (`evidence-g03-service-quota-full.png`, `evidence-g03-service-readonly-users.png`)
  - Rental (`rental_g03_test`, schema push หลัง `yes`): quota-full 2/2 blocked + read-only unverified + submit blocked (`evidence-g03-rental-quota-full.png`, `evidence-g03-rental-readonly-users.png`)
  - Quota-upgrade E2E (local mock MBA 127.0.0.1:5999, ไม่แตะ prod): Pharmacy `valid:true,max_users:3` → เพิ่ม user คนที่ 3 ได้ (`evidence-g03-pharmacy-quota-upgrade-e2e.png`)
- [x] Forced-state Playwright script (`playwright.forced-state.mjs`, local-only) รันผ่านจริง: Pharmacy/Retail/Hotel/Service/Rental/FNB ครบ 2 เคส (`quota-full`, `read-only`) บน `/staff/users` (disposable DBs + temp local apps, 2026-12-14)
- [x] Core forced-state (disposable `mbs_test` + Core dev :4331, คลิกจริง + script `MODULE=core`): quota-full ✅ (`/admin/members/new` → `จำนวนผู้ใช้ครบตามสิทธิ์แล้ว (1/1…)`), expired seat-block ✅, ธุรกรรม gate ✅ (`subscription_status=Expired` → กดบันทึกที่ `/admin/company` ได้ 403 `ใบอนุญาตสิ้นสุดแล้ว…` จาก `assertCompanyQuota`), positive control ✅ (`max_users=2` สร้างสำเร็จ). หลักฐาน: `evidence-g03-core-quota-full.png`, `evidence-g03-core-expired-seat-block.png`, `evidence-g03-core-expired-gate-block.png`, `evidence-g03-core-quota-upgrade-ok.png`. หมายเหตุ: Core ไม่มี banner โหมดอ่านอย่างเดียว + superadmin bypass seat (ทดสอบด้วย role `admin`); ต้องเติม schema drift ใน test DB (`users.password_changed_at`, `groups.color`) ก่อนหน้า members โหลดได้
- [x] Expired-label automation (mock MBA `mock-mba.mjs` + `run-case.py`, licenseKey `TEST-EXPIRED-LABEL`): script `CASE=expired-label` ผ่านครบ 6 โมดูล (Pharmacy/Retail/Hotel/Service/Rental/FNB) — banner `License ไม่ถูกต้องหรือหมดอายุ (License หมดอายุ)` + submit block (2026-12-14)
- [x] Quota-upgrade automation (mock MBA `TEST-UPGRADE-3`, ผู้ใช้ 2→3): script `CASE=quota-upgrade` ผ่านครบ 6 โมดูล — สร้างผู้ใช้สำเร็จ ไม่มีข้อความ quota (2026-12-14)
- [x] Deployed pre-flight sweep (`deployed-sweep.mjs`, อ่านอย่างเดียว): ตรวจเว็บจริง 7 ตัว — login/root 200 ทุกตัว ไม่มี error overlay/404/500 ในลิงก์เมนู; FNB(15 ลิงก์)/Retail(8)/Service(7)/Rental(7) login+ลิงก์ผ่านครบ console error=0; Pharmacy owner login ผ่าน (ลิงก์ `/staff/*` เด้ง login พนักงาน = แยก portal ปกติ); Core/Hotel ยัง login ไม่ได้ด้วยบัญชีในไฟล์ (ไม่มีบัญชีเว็บจริงบันทึกไว้ — รอรหัสเดโมจากพี่ฆัง) — ดู STATUS-2026-12-14
- [x] Flow นอก `/staff/users` (banner/read-only check, disposable+mock MBA, 2026-12-16): Pharmacy `/staff/products`, Retail `/staff/products`, Hotel `/staff/rooms`, Service `/staff/products`, Rental `/staff/assets`, FNB `/staff/products` — PASS ทุกโมดูล (banner=`License ไม่ถูกต้องหรือหมดอายุ (License หมดอายุ)` แสดง). Evidence log: `run-all-1797423476715.log` (combined runner quick mode)
- [x] Runner รวม (คำสั่งเดียว): `node Developer-Team/dev-queue/g0-4/run-g0-4-all.mjs` (หรือ `--quick` สำหรับ regressions+banner-check). Full mode รวม regressions + banner-check นอก users + users forced-state matrix + rental load-failure
- [x] Full matrix runner PASS (2026-12-16): `run-all-1797425822420.log` exit 0 — **32/32 PASS** (regressions 62/62, banner-check outside /staff/users 6/6, users quota/read-only/expired/upgrade 6 โมดูล, rental load-failure). Run แรก (`run-all-1797423869180.log`) FAIL 1 เพราะ test setup FNB FREE_USER_SEATS=4; แก้แล้วผ่าน
- [x] Action-level mutation check นอก `/staff/users` (expired/read-only state, 2026-12-16): Pharmacy `/staff/products` (banner, no-add-button) PASS · Retail `/staff/products` (add-button disabled) PASS · Hotel `/staff/rooms` (submit-clicked + blocked) PASS · Service `/staff/products` (submit-clicked + blocked) PASS · Rental `/staff/assets` (submit-clicked + blocked) PASS · FNB `/staff/products` (submit-clicked + blocked) PASS
- หมายเหตุ: ยังไม่ใช่การคลิกทุกปุ่มทุกหน้าทุก modal ในทุกโมดูล (ขอบเขตจะกว้างมาก) — ครอบ action-level บนหน้ารองสำคัญ + users matrix + load-failure + banner-check แล้ว
- [~] Rental F-01 load-failure (local temp app + disposable `rental_g03_test` 127.0.0.1:54329, Playwright click + route mock 500 `/api/contracts**`): alert load-failure + retry ทำงาน; CTA ซ้ำระหว่าง load failure พบแล้วและแก้ใน source (`c2aa0c0`) รีเทสหลัง hotfix PASS (ไม่มี CTA ซ้ำ). หลักฐาน: `evidence-g03-rental-f01-load-failure.png`, `evidence-g03-rental-f01-load-failure-after-hotfix.png`. ค้าง: deployed confirmation หลัง push
- หมายเหตุ: FNB DB-port-wrong simulation ให้ Next.js dev overlay 500 — ไม่ใช่ PASS ของ app-level UX. Retail temp ชี้ `retail_test` ไม่ได้เพราะ schema เก่าไม่ตรงโค้ดปัจจุบัน (`min_stock`)

## Run
```bash
# start disposable DB (local only)
docker compose -f Developer-Team/dev-queue/g0-4/docker-compose.yml up -d

# static + DB regression checks
node Developer-Team/dev-queue/g0-4/run-regressions.mjs

# optional: Playwright smoke (needs chromium + local apps on 4311-4316)
# npx playwright install chromium
# node Developer-Team/dev-queue/g0-4/playwright.smoke.mjs
```
