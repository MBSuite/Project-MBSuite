# OWASP A01/A07 Runtime Evidence — 2026-12-31 (local Docker)

สถานะ: **PASS (smoke+targeted) / ยังไม่ครบทุก resource-endpoint**

## Scope
- Runtime smoke บน local Docker + `next dev` (localhost) สำหรับ 6 โมดูล: FNB, Retail, Service, Rental, Hotel, Pharmacy
- Test data/users ชั่วคราวถูกสร้างและลบแล้วทุกโมดูล (cleanup done)
- Script: `/tmp/a01_a07_check.py` (ad-hoc local check script; not committed)

## ผลสรุป

| Module | Result | Login admin | Login low-role | Tenant list scoped | Cross-tenant GET/DELETE/PUT by id | Low-role blocked (create/list users/settings) | Session invalidated after tokenVersion bump | Rate limit login | Evil Origin blocked |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FNB (port 3211) | 24/27* | PASS | PASS (cashier) | PASS (categories/products/users/settings/expenses) | PASS (categories/products/users => 405/404/405) | PASS (403/403/403) | PASS (manual proof 200->401 after bump) | PASS (429) | PASS (403) |
| Retail (3212) | 26/26 | PASS | PASS (staff) | PASS (categories/products/users/settings/orders/promotions) | PASS (categories/products/users) | PASS | PASS (401) | PASS (429) | PASS (403) |
| Service (3213) | 22/22 | PASS | N/A (admin-only role enum) | PASS (categories/products/users/settings/bookings/service-contracts) | PASS (categories/products/users) | N/A (no low role) | PASS (401) | PASS (429) | PASS (403) |
| Rental (3214) | 27/27 | PASS | PASS (cashier) | PASS (categories/products/users/settings/assets/rents/contracts) | PASS (categories/products/users) | PASS | PASS (401) | PASS (429) | PASS (403) |
| Hotel (3215) | 27/27 | PASS | PASS (cashier) | PASS (categories/products/users/settings/rooms/bookings/housekeeping) | PASS (categories/products/users) | PASS | PASS (401) | PASS (429) | PASS (403) |
| Pharmacy (3216) | 22/22 | PASS | PASS (cashier+portal staff) | PASS (categories/products/settings/orders/prescriptions/stock-batches) | PASS (categories/products) | PASS (create category/settings blocked) | PASS (401) | PASS (429) | PASS (403) |

\*FNB script run มี false negatives 3 รายการจาก test-design: (1) `GET /api/orders` ไม่มี tableId คืน 400 (ไม่ leak; พฤติกรรม QR/table flow) (2) `/api/promotions` ไม่มีใน FNB (path ผิดในการทดสอบ) (3) script bug (shell=True กับ list) ทำให้ bump tokenVersion ไม่ถูกรันในสคริปต์; ยืนยัน manual แล้วว่า invalidation ทำงานจริง (`200` ก่อน bump -> `401` หลัง bump, cookie เดิม)

## รายละเอียด control ที่ยืนยัน

### A01 Broken Access Control
- Tenant isolation (authenticated): list endpoints คืนเฉพาะข้อมูล company A เมื่อ login เป็น company A
- Cross-tenant by ID: GET/PUT/DELETE บน resource ของ company B ด้วย session company A ไม่คืนข้อมูลและไม่แก้ไข/ลบ (404/405/403 ตาม endpoint) 
- Role matrix: low-role (cashier/staff ในโมดูลที่มี) ถูกบล็อกจาก admin-only actions (create category/list users/update settings => 403)
- Service note: role enum มีเพียง `admin` จึงทดสอบ low-role ไม่ได้ (ต้องพิจารณาเพิ่ม role model หากต้องการ separation of duties)

### A07 Identification & Authentication Failures
- Login สำเร็จเฉพาะ credential ถูกต้อง (admin/low-role)
- Invalidated session: หลัง bump `token_version` ใน DB session เดิมถูกปฏิเสธ (401) — ทดสอบจริงทุกโมดูล
- Expired session (JWT exp): ไม่ได้จำลอง runtime โดยตรง (ต้อง forge/ปลอมเวลา) แต่โค้ดใช้ JWT exp + `getSession()/requireRole()` ตรวจ tokenVersion/active/companyId
- Rate limit: login ผิดซ้ำ trigger `429` ทุกโมดูล

### CSRF / Origin
- State-changing request พร้อม `Origin: https://evil.example` ถูกบล็อก (`403 Forbidden`) ใน runtime smoke ทุกโมดูล
- Code evidence: modules มี proxy/middleware checks (`isCrossSiteMutation` / origin allowlist) + CORS allowlist; browser same-site cookie + origin guard ลด CSRF risk
- หมายเหตุ: non-browser requests without Origin อาจผ่านบางชั้น (ขึ้นกับ endpoint) — ยังต้อง review endpoint-level defense เพิ่ม

## ยังไม่ครบ (ห้าม claim เต็ม)
- ยังไม่ครอบคลุมทุก endpoint/resource ทุกโมดูล (ครอบคลุม resource สำคัญ: categories/products/users/settings + resource เฉพาะโมดูล)
- ยังไม่ทดสอบ role matrix ครบทุกรูปแบบสิทธิ์/ทุก endpoint
- ยังไม่ทดสอบ expired JWT โดยตรง, logout invalidation ทุก flow, password-change invalidation runtime ทุกโมดูล
- ยังไม่ทดสอบ CSRF token/form-based flow (ปัจจุบันพึ่ง origin/samesite)
- ยังไม่ทดสอบ rate limit ครบทุก sensitive endpoint (ทำเฉพาะ login)
- ยังไม่ทดสอบ file upload/export/import endpoints เชิงลึก
- Production runtime verification ยังไม่ทำ

## หลักฐานประกอบ
- ผลรัน script (terminal output) สรุปในตารางนี้
- FNB manual invalidation proof: `200` ก่อน bump token_version, `401` หลัง bump (local Docker, 2026-12-31)
- Per-module matrix files: `Developer-Team/qa-audit/AUDIT-Micro-Business-*/A01-A07-ACCESS-MATRIX-2026-12-31.md`

## Runtime evidence เพิ่มเติม (same day)

### Logout invalidation (FNB runtime)
- Login ได้ cookie -> `GET /api/categories` = 200
- `POST /api/auth/logout` = 200
- Reuse cookie เดิม -> `GET /api/categories` = 401 (`unauthorized`) ✅
- Code evidence: ทุกโมดูล bump `tokenVersion` ตอน logout (FNB/Retail/Service/Rental/Hotel/Pharmacy)

### Expired JWT (FNB runtime)
- สร้าง JWT ที่หมดอายุแล้ว (exp ในอดีต, secret เดียวกับ test env, payload shape ตรง)
- เรียก `GET /api/categories` ด้วย cookie นั้น -> 401 (`unauthorized`) ✅
- Code pattern เดียวกันทุกโมดูล (`jose jwtVerify` + exp + session checks)

### Password/active change invalidation (code evidence)
- ทุกโมดูล bump `tokenVersion` เมื่อมีการเปลี่ยนรหัสผ่าน/ปิดใช้งานผู้ใช้ (`app/api/users/[id]/route.ts`) ✅

### Route auth coverage (static code scan)
- FNB: 55 routes (auth 42, public-ish 9, no obvious auth-pattern 4) — 4 routes ที่ไม่พบ pattern เดียวกันใช้ auth อื่น: `customer/me`+`customer/orders` (customer session + companyId), `intl-sync/push` (sync token + HMAC), `orders/track` (HMAC tracking token) => มี control ตามบริบท ✅
- Retail: 33 routes (26 auth, 7 public-ish, 0 noauth)
- Service: 30 routes (25 auth, 5 public-ish, 0 noauth)
- Rental: 31 routes (26 auth, 5 public-ish, 0 noauth)
- Hotel: 26 routes (21 auth, 5 public-ish, 0 noauth)
- Pharmacy: 32 routes (25 auth, 7 public-ish, 0 noauth)

### Rate limit coverage (code evidence)
- Login: ทุกโมดูลมี rate limit + runtime 429 ยืนยัน
- Register: มี rate limit (FNB/Retail/Pharmacy/FNB customer login ยืนยันใน code; pattern เดียวกันในโมดูลอื่น)
- ยังไม่ทดสอบ runtime rate-limit ทุก endpoint ที่มี limiter

### CSRF
- Compensating controls: SameSite cookie + Origin/cross-site mutation guard ใน proxy + CORS allowlist
- Runtime: evil Origin บน state-change ถูกบล็อก 403 ทุกโมดูล
- Residual: ไม่มี CSRF token แบบ double-submit/synchronizer; non-browser/no-origin requests ขึ้นกับ endpoint auth model

## Residual risks (A01/A07)
- Service role model มีแค่ admin (ไม่มี separation of duties)
- ยังไม่ runtime-test ทุก endpoint ทุกโมดูล (มี code scan + smoke สำคัญ)
- CORS allowlist code ถูกแก้ใน MBA แต่ deployed ยังเห็น `*` (ต้องปิดให้มีผลจริง)
- Production end-to-end verification (real env) ยังไม่ทำ
