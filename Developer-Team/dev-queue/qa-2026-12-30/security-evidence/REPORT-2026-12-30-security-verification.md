# Security Verification Evidence (Local) — 2026-12-30

Scope: local Docker DBs + local running apps only. No Neon/Prod, no push/deploy, no _prisma_migrations delete/update, no credential rotation.

## 1) Tenant isolation (disposable/local Docker DB) — DB constraints

Method: ran each module's `scripts/tenant-isolation-check.mjs` (DB-only, no BASE_URL) against local Docker Postgres on 127.0.0.1.

| Module | DB (local docker) | Result | Evidence |
|---|---|---:|---|
| FNB | 127.0.0.1:54336/micro_fnb | PASS 7/0 | security-evidence/tenant-fnb.txt |
| Hotel | 127.0.0.1:54331/micro_hotel | PASS 7/0 | security-evidence/tenant-hotel.txt |
| Retail | 127.0.0.1:54332/micro_retail | PASS 6/0 | security-evidence/tenant-retail.txt |
| Service | 127.0.0.1:54333/micro_service | PASS 6/0 | security-evidence/tenant-service.txt |
| Rental | 127.0.0.1:54334/micro_rental | PASS 7/0 | security-evidence/tenant-rental.txt |
| Pharmacy | 127.0.0.1:54335/micro_pharmacy | PASS 6/0 | security-evidence/tenant-pharmacy.txt |

Notes:
- FNB schema on 54329/fnb_test was drifted (missing tenant-isolation indexes/check) causing false FAIL initially; rerun on 54336/micro_fnb (schema-complete) passed. Test data rows (9101/9102) cleaned by script.
- Service/Pharmacy scripts had stale assumption "normal email globally unique"; actual schema enforces per-company email uniqueness (same email allowed across shops, unique within shop) which matches AGENTS policy. Script expectation adjusted to match schema/policy; DB constraint check passed.
- DB-only checks (no HTTP). This proves DB-level tenant constraints, not full HTTP multi-tenant runtime for every endpoint.

## 2) Logout/replay (live probe)

Method: login -> capture session cookie -> /api/auth/me (authenticated) -> logout -> replay old cookie to /api/auth/me -> also check post-logout cookie.

| Module | Live target | login | me(before) | logout | replay old cookie -> /api/auth/me | post-logout me |
|---|---|---:|---|---:|---|---|
| Hotel | http://localhost:3002 (local docker 54331) | 200 | 200 user present | 200 | 200 {"user":null} | 200 {"user":null} |
| Service | http://localhost:3004 (local docker 54333) | 200 | 200 user present | 200 | 200 {"user":null} | 200 {"user":null} |
| Rental | http://localhost:3005 (local docker 54334) | 200 | 200 user present | 200 | 200 {"user":null} | 200 {"user":null} |
| Pharmacy | http://localhost:3006 (local docker 54335) | 200 | 200 user present | 200 | 200 {"user":null} | 200 {"user":null} |
| FNB | http://localhost:3001 (running app, DB not local-docker mapped) | cannot login with test creds on that DB | n/a | n/a | not live-proven this run | n/a |
| Retail | http://localhost:3003 (running app, DB not local-docker mapped) | cannot login with test creds on that DB | n/a | n/a | not live-proven this run | n/a |

Notes:
- Rental replay was also previously verified/closed in handoff (2026-12-30, local docker). 
- FNB/Retail live replay not completed because running instances point to non-local-docker DBs with unknown creds; code pattern uses same tokenVersion/session guard model.

## 3) Protected read (live probe, unauthenticated)

Method: unauthenticated GET to representative protected read endpoints on running local apps.

| Module | Endpoint | Status | Body (short) |
|---|---|---:|---|
| FNB | /api/products | 401 | {"error":"unauthorized"} |
| FNB | /api/categories | 401 | {"error":"unauthorized"} |
| FNB | /api/auth/me | 200 | {"user":null} (no leak) |
| FNB | /api/orders (no tableId) | 400 | requires tableId (no data leak; endpoint is table-scoped flow) |
| Hotel | /api/rooms | 401 | {"error":"unauthorized"} |
| Hotel | /api/bookings | 401 | {"error":"unauthorized"} |
| Hotel | /api/users | 401 | {"error":"unauthorized"} |
| Hotel | /api/auth/me | 200 | {"user":null} |
| Retail | /api/products | 401 | {"error":"unauthorized"} |
| Retail | /api/orders | 401 | {"error":"unauthorized"} |
| Retail | /api/categories | 401 | {"error":"unauthorized"} |
| Retail | /api/auth/me | 200 | {"user":null} |
| Service | /api/service-contracts | 401 | {"error":"unauthorized"} |
| Service | /api/bookings | 401 | {"error":"unauthorized"} |
| Service | /api/products | 401 | {"error":"unauthorized"} |
| Service | /api/auth/me | 200 | {"user":null} |
| Rental | /api/assets | 401 | {"error":"กรุณาเข้าสู่ระบบใหม่"} |
| Rental | /api/contracts | 401 | {"error":"กรุณาเข้าสู่ระบบใหม่"} |
| Rental | /api/users | 401 | {"error":"กรุณาเข้าสู่ระบบใหม่"} |
| Rental | /api/auth/me | 200 | {"user":null} |
| Pharmacy | /api/products | 401 | {"error":"unauthorized"} |
| Pharmacy | /api/prescriptions | 401 | {"error":"unauthorized"} |
| Pharmacy | /api/users | 401 | {"error":"unauthorized"} |
| Pharmacy | /api/auth/me | 200 | {"user":null} |

Observation: FNB GET /api/orders without auth but with/without tableId returns 400/404 before explicit auth in that branch (table-scoped public/customer flow design) — not a confirmed data leak, but worth review; authenticated staff cross-tenant guard exists in code.

## 4) Upload weird file (live probe)

Method: POST /api/upload with weird payloads.

| Module | Case | Status | Body (short) |
|---|---|---:|---|
| FNB | unauth .php | 401 | unauthorized |
| FNB | auth .php (no valid session on mapped DB) | 401 | unauthorized |
| FNB | auth fake.png bytes (no valid session) | 401 | unauthorized |
| Hotel | unauth .php | 401 | unauthorized |
| Hotel | auth .php | 400 | ไฟล์ไม่ใช่รูปภาพที่รองรับ |
| Hotel | auth fake.png bytes | 400 | ไฟล์ไม่ใช่รูปภาพจริง |
| Retail | unauth .php | 401 | unauthorized |
| Retail | auth .php (no valid session on mapped DB) | 401 | unauthorized |
| Retail | auth fake.png bytes (no valid session) | 401 | unauthorized |
| Service | unauth .php | 401 | unauthorized |
| Service | auth .php | 400 | ไฟล์ไม่ใช่รูปภาพที่รองรับ |
| Service | auth fake.png bytes | 400 | เนื้อหาไฟล์ไม่ตรงกับนามสกุลรูปภาพ |
| Rental | unauth .php | 401 | กรุณาเข้าสู่ระบบใหม่ |
| Rental | auth .php | 400 | ไฟล์ไม่ใช่รูปภาพที่รองรับ |
| Rental | auth fake.png bytes | 400 | ไฟล์ไม่ใช่รูปภาพจริง |
| Pharmacy | unauth .php | 401 | unauthorized |
| Pharmacy | auth .php | 400 | ไฟล์ไม่ใช่รูปภาพที่รองรับ |
| Pharmacy | auth fake.png bytes | 400 | ไฟล์ไม่ใช่รูปภาพจริง |

Notes:
- FNB/Retail: unauth gate verified live; authenticated weird-file rejection verified by code inspection (auth+ext/magic/size checks present) but not live-authenticated on the running instances due to DB mismatch.
- Hotel/Service/Rental/Pharmacy: live-authenticated weird-file rejection verified.

## 5) Code changes made (local)

- Updated stale tenant-isolation scripts to match actual schema constraints:
  - `00-PRODUCTS/Micro-Business-FNB/scripts/tenant-isolation-check.mjs` (shop insert includes updated_at)
  - `00-PRODUCTS/Micro-Business-Hotel/scripts/tenant-isolation-check.mjs`
  - `00-PRODUCTS/Micro-Business-Retail/scripts/tenant-isolation-check.mjs`
  - `00-PRODUCTS/Micro-Business-Rental/scripts/tenant-isolation-check.mjs`
  - `00-PRODUCTS/Micro-Business-Service/scripts/tenant-isolation-check.mjs`
  - `00-PRODUCTS/Micro-Business-Pharmacy/scripts/tenant-isolation-check.mjs`
  - Service/Pharmacy: adjusted email-uniqueness expectation to per-company unique (matches schema/AGENTS policy) instead of global-unique assumption.

## Overall verdict

- Tenant isolation (DB constraints): **PASS for all 6 modules** (local docker DB evidence).
- Logout/replay: **PASS live for Hotel/Service/Rental/Pharmacy**; FNB/Retail not live-replayed on their running DB-mismatched instances (Rental also previously closed with evidence).
- Protected read: **PASS sample for all 6 modules** (unauthenticated read endpoints return 401/{"user":null}); FNB orders table-scoped flow needs review note.
- Upload weird file: **PASS for all 6 on unauth gate**; **PASS live-authenticated weird-file rejection for Hotel/Service/Rental/Pharmacy**; FNB/Retail code-verified.
- "ครบถ้วนทุกโมดูล" for live probe + disposable DB: **partially complete**. DB tenant-isolation covered all 6. Live authenticated replay/upload-rejection covered 4/6 (Hotel/Service/Rental/Pharmacy) + partial for FNB/Retail due to running-instance DB mismatch; no prod/Neon touched.

## 6) Human-click live evidence (FNB/Retail, running local instances 3001/3003)

Date: 2026-12-30 (browser click, TESTER mode)

| Module | Flow | Result (สิ่งที่เห็น) | Evidence |
|---|---|---|---|
| FNB (localhost:3001) | เปิดหน้า `/staff/dashboard` โดยไม่ล็อกอิน | ถูกพาไปหน้า login (`/login?next=%2Fstaff%2Fdashboard`) | `fnb-live-02-protected-redirect-to-login.png` |
| FNB | กรอก login ผิดแล้วกดเข้าสู่ระบบ | เห็นข้อความไทย "อีเมลหรือรหัสผ่านไม่ถูกต้อง..." ไม่เห็น error code/technical leak | `fnb-live-03-wrong-login-filled.png`, `fnb-live-04-wrong-login-error.png` |
| Retail (localhost:3003) | เปิดหน้า `/staff/dashboard` โดยไม่ล็อกอิน | ถูกพาไปหน้า login (`/login`) | `retail-live-01-protected-redirect-to-login.png` |
| Retail | กรอก login ผิด (รวมรหัสร้าน) แล้วกดเข้าสู่ระบบ | เห็นข้อความไทย "อีเมลหรือรหัสผ่านไม่ถูกต้อง" ไม่เห็น error code/technical leak | `retail-live-02-wrong-login-error.png` |

ข้อจำกัด: FNB/Retail instance ที่รันอยู่ (3001/3003) ชี้ DB คนละชุดกับ local docker 54336/54332 จึงยังไม่คลิกครบ flow login สำเร็จ → logout → replay cookie บน 2 โมดูลนี้ได้. หลักฐาน replay live ที่ครบอยู่ที่ Hotel/Service/Rental/Pharmacy + code inspection.
