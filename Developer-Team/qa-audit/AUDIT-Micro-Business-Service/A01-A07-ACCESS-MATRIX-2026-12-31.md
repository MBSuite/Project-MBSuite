# A01/A07 Access Matrix Smoke — Service (2026-12-31)

สถานะ: **Partial smoke (local Docker + dev server) / ไม่ใช่ full matrix**

วิธีทดสอบ: รัน `next dev` กับ local Docker DB, ยิง HTTP curl แบบไม่ส่ง session/cookie (unauth) ต่อ endpoint ตัวแทน

| Method | Endpoint | Result | หมายเหตุ |
|---|---|---:|---|
| GET/POST | `/api/products,/categories,/users,/bridge-sync/status,/settings` | 401 | unauthorized (smoke) |
| POST | `/api/bridge-sync/status, GET /api/bridge-sync/retry` | 405 | method not allowed |
| GET/POST | `/api/customers,/reports/daily` | 404 | route not found |
| GET | `/api/users/setup` | 405 | method not allowed |
| GET | `/api/admin/backup,/import,/export,/db_schema` | 404 | not exposed |

## Authenticated tenant-isolation smoke (เพิ่มเติม)
ทดสอบ local Docker + login จริง (session cookie company A):
- `GET /api/categories` (as company A) → เห็นเฉพาะ category ของ company A เท่านั้น ✅
- `DELETE /api/categories/e2e-cat-b` (company B's record, as company A) → `404 ไม่พบหมวดหมู่` (ไม่ leak/ไม่ลบข้ามบริษัท) ✅

## Runtime smoke A01/A07 (2026-12-31, local Docker)
- Result: **Service (3213) 22/22 PASS (no low-role enum)**
- Resources covered: categories/products/users/settings/bookings/service-contracts
- Checks: login admin/low-role (where exists), tenant list scoping, cross-tenant GET/DELETE/PUT by id (404/405/403), low-role blocked (403), invalidated session after tokenVersion bump (401), login rate-limit (429), evil Origin blocked (403)
- Evidence: `Developer-Team/qa-audit/OWASP-A01-A07-RUNTIME-EVIDENCE-2026-12-31.md`
- หมายเหตุ: ยังไม่ครบทุก endpoint/resource/role; expired JWT runtime ยังไม่จำลอง; CSRF ใช้ origin/samesite guard (ยังไม่มี token-based CSRF test)

## สรุป
- Endpoint หลักที่ทดสอบส่วนใหญ่คืน **401** เมื่อไม่มี session ✅
- Tenant isolation smoke (มี session): list/filter และ delete-by-id ไม่ข้ามบริษัท ✅
- ไม่พบ endpoint ที่คืนข้อมูลธุรกิจโดยไม่มี auth ในชุด smoke นี้
- 404 = route ไม่มี/คนละ path; 405 = method ไม่รองรับ (ควรยืนยันว่า auth check มาก่อน method ในจุดเสี่ยง)
- ยังไม่ครบ: role matrix (admin vs user), tenant isolation ครบทุก resource, CSRF, expired/invalidated session, rate limit, file/export endpoints จริงทุกตัว

## หลักฐาน
- Local dev server + curl smoke (2026-12-31), DB: local Docker ของโมดูล
