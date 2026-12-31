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

## สรุป
- Endpoint หลักที่ทดสอบส่วนใหญ่คืน **401** เมื่อไม่มี session ✅
- ไม่พบ endpoint ที่คืนข้อมูลธุรกิจโดยไม่มี auth ในชุด smoke นี้
- 404 = route ไม่มี/คนละ path; 405 = method ไม่รองรับ (ควรยืนยันว่า auth check มาก่อน method ในจุดเสี่ยง)
- ยังไม่ครบ: role matrix (admin vs user), tenant isolation ข้าม company แบบมี session, CSRF, expired/invalidated session, rate limit, file/export endpoints จริงทุกตัว

## หลักฐาน
- Local dev server + curl smoke (2026-12-31), DB: local Docker ของโมดูล
