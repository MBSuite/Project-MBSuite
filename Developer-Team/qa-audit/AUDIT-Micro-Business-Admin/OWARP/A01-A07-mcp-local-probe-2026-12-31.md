# A01/A07 MCP Local Probe Evidence (2026-12-31)

> MODE: DEV CODE + LOGIC (หลักฐานทดสอบ local แบบ handler-level probe)  
> วิธี: `npx tsx -` (stdin) ใน repo `00-PRODUCTS/Micro-Business-Admin` เรียก `POST` handler ตรง (ไม่ใช่ browser UI, ไม่ใช่ deployed)  
> ข้อจำกัด: ไม่มี DB env ใน shell นี้ จึงทดสอบได้ถึงจุดที่ไม่ต้อง query DB; เคสที่ต้องผ่าน auth+DB ไม่สามารถยืนยัน content-type guard หลัง auth ได้ในรอบนี้

## เคสที่รัน

### 1) no-session + JSON content-type
- Input: POST `/api/mcp`, `content-type: application/json`, body JSON-RPC initialize, ไม่มี cookie
- Result: `status=401`, body `{"status":"error","data":null,"message":"Unauthorized"}`

### 2) bad Origin + valid JWT (signed test token) + JSON content-type
- Input: มี cookie session-token (JWT ทดสอบที่เซ็นด้วย NEXTAUTH_SECRET test), Origin=`https://evil.example`
- Result: `status=403`, body `{"status":"error","data":null,"message":"Invalid origin (CSRF)","errors":["CSRF_ORIGIN_MISMATCH"]}`
- หมายเหตุ: ถูกปฏิเสธที่ CSRF/origin check ก่อนแตะ DB

### 3) no Origin + valid JWT + JSON content-type
- Input: มี JWT ทดสอบ, ไม่มี Origin (เคส MCP client), content-type ถูกต้อง
- Result: ไปถึงขั้น DB lookup user แล้วหยุดเพราะ shell ไม่มี `POSTGRES_URL/DATABASE_URL` (ERROR จาก DB layer)
- การตีความ: ผ่านชั้น JWT/origin policy (`allowMissingOrigin` path) แล้วถึง DB check — สอดคล้องกับ model ที่ตั้งใจ

### 4) missing content-type + valid JWT + no Origin
- Input: มี JWT ทดสอบ, ไม่มี Origin, ไม่มี content-type
- Result: ไปถึงขั้น DB lookup เช่นกัน (ไม่ถึง content-type guard เพราะ guard อยู่หลัง auth ใน handler flow)
- การตีความ: content-type hardening ที่เพิ่มในรอบนี้มีผลเฉพาะหลัง auth สำเร็จ; ยังไม่ได้พิสูจน์ด้วยเคส auth-success ในรอบนี้

## สรุป
- ยืนยันได้: unauth = 401, bad origin = 403 CSRF ก่อน DB
- ยืนยันได้บางส่วน: no-origin path ถูกอนุญาตที่ชั้น origin policy (ตาม design) และไปต่อถึง DB
- ยังไม่ยืนยัน: 415 content-type guard บน request ที่ auth ผ่าน (ต้องมี DB/env หรือ mock test เพิ่ม)

## ไม่ได้รัน
- เคสที่แตะ DB จริง/ข้อมูล production
- เคส mutation จริง

## Addendum — Unit test proof (local, 2026-12-31)

เพิ่มเทสเพื่อพิสูจน์ guard content-type:
- ไฟล์: `00-PRODUCTS/Micro-Business-Admin/tests/mcp-content-type.test.mts`
- ที่ทดสอบ: `isJsonContentType()` (helper ที่ใช้โดย route) รับ `application/json` (+charset/case-insensitive) และปฏิเสธ missing/`text/plain`/`application/x-www-form-urlencoded`
- คำสั่ง: `npx tsx --test tests/mcp-roll-dice.test.mts tests/mcp-admin-tools.test.mts tests/mcp-content-type.test.mts`
- ผล: **PASS 31 / FAIL 0**

ข้อจำกัด: ยังไม่ใช่ integration test ที่ยิง POST ผ่าน auth สำเร็จจนถึง response 415 โดยตรง (เพราะ mock.module ไม่พร้อมในสภาพแวดล้อม tsx test นี้) — แต่ helper guard ถูกครอบโดย unit test และ route ใช้ helper เดียวกันนี้
