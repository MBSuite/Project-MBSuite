# A01/A07 Access Matrix Smoke — FNB (2026-12-31)

สถานะ: **Partial smoke (local Docker + dev server) / ไม่ใช่ full matrix**

วิธีทดสอบ: รัน `next dev` กับ local Docker DB, ยิง HTTP curl แบบไม่ส่ง session/cookie (unauth) ต่อ endpoint ตัวแทน

| Method | Endpoint | Result | หมายเหตุ |
|---|---|---:|---|
| GET | `/api/products` | 401 | unauthorized (no session) |
| GET | `/api/categories` | 401 | unauthorized |
| GET | `/api/customers` | 401 | unauthorized |
| GET | `/api/users` | 401 | unauthorized |
| GET | `/api/bridge-sync` | 401 | unauthorized |
| POST | `/api/bridge-sync` | 401 | unauthorized |
| GET | `/api/reports/daily` | 401 | unauthorized |
| GET | `/api/settings` | 401 | unauthorized |
| GET | `/api/orders (no tableId)` | 400 | **OBS:** checks tableId before auth; endpoint designed for QR/table flow (staff session OR matching customer session). No data returned without valid table context. Review recommended (A01 defense-in-depth). |
| GET | `/api/payments` | 405 | method not allowed (no data leak) |

## สรุป
- Endpoint หลักที่ทดสอบส่วนใหญ่คืน **401** เมื่อไม่มี session ✅
- ไม่พบ endpoint ที่คืนข้อมูลธุรกิจโดยไม่มี auth ในชุด smoke นี้
- 404 = route ไม่มี/คนละ path; 405 = method ไม่รองรับ (ควรยืนยันว่า auth check มาก่อน method ในจุดเสี่ยง)
- ยังไม่ครบ: role matrix (admin vs user), tenant isolation ข้าม company แบบมี session, CSRF, expired/invalidated session, rate limit, file/export endpoints จริงทุกตัว

## หลักฐาน
- Local dev server + curl smoke (2026-12-31), DB: local Docker ของโมดูล
