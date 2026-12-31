# UAT Smoke (จำกัด) — หลังแก้ MCP content-type guard (2026-12-31)

> MODE: TEST UX/UI (smoke) + API probe (ระบุชัด)  
> Environment: local dev `http://localhost:3107` (Next dev, branch `main`, commit `0635403`)  
> ข้อจำกัดสำคัญ: Browser tool เปิดหน้าได้/ถ่าย screenshot ได้ แต่ `snapshot/evaluate` คืน `Frame is unavailable` ในสภาพแวดล้อมนี้ จึงคลิก flow เต็มไม่ได้; ไม่มี credential สำหรับ login ในรอบนี้ (ไม่เดา password). การเปลี่ยนแปลงเป็น backend-only (MCP endpoint) ไม่มีหน้า UI ใหม่

## ผลตรวจ (จริง)

### 1) เปิดหน้า Login จริง (browser tab จริง)
- เปิด `http://localhost:3107/` ใน browser tab (local)
- Screenshot: `screenshots/2026-12-31-mcp-uat/01-local-login-page-desktop.png`

### 2) Guard redirect (unauth) — ตรวจจริงผ่าน browser navigation
- Navigate ไป `http://localhost:3107/admin` (ไม่มี session)
- ผลที่สังเกตจาก browser tab: URL กลับมาเป็น `http://localhost:3107/`, title `localhost` (redirect ไปหน้า login)
- Screenshot: `screenshots/2026-12-31-mcp-uat/02-local-admin-redirect-to-login.png`

### 3) API probe (ไม่ใช่คลิก UI) — local 3107
- `POST /api/mcp` + `Content-Type: application/json` + no session => `HTTP 401 {"status":"error","data":null,"message":"Unauthorized"}`
- `POST /api/mcp` + missing content-type + no session => `HTTP 401` (auth มาก่อน content-type guard ตามลำดับโค้ด)
- `POST /api/mcp` + `Origin: https://evil.example` + no session => `HTTP 401` (JWT/claim check มาก่อน origin check เมื่อไม่มี session)

## สิ่งที่ยังไม่ครบตามเกณฑ์ "ผ่าน"
- ไม่ได้ทำ Happy Path login จนจบ (ไม่มี credential ที่ใช้ได้ในรอบนี้)
- ไม่ได้ทำ Unhappy Path UI 2 เคสแบบคลิกจริงครบ flow
- ไม่ได้ทดสอบ 415 content-type บน live server ด้วย session ที่ auth ผ่าน (ยืนยันด้วย unit test แล้ว: 31/31 PASS)
- Browser snapshot/evaluate ใช้งานไม่ได้ใน env นี้ (ขัดการตรวจข้อความ/คลิกเชิงลึก)

## สรุปสถานะ
**Dev Complete (รอ UAT เต็ม)** — smoke ยืนยันว่า login page โหลดได้, unauth redirect ทำงาน, MCP endpoint ไม่ crash และยังคืน 401 ตามคาด; ไม่ใช่ “ผ่าน”
