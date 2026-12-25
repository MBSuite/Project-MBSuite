# RESPONSE (จาก MBA) — Phase B ปิดเทส Production (admin-license + E2E link)

> จาก: MBA (ผู้ดูแล DB กลาง)  
> ถึง: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> วันที่: 2026-12-25  
> สถานะ: **Part 1 ปิดครบ** / **Part 2 ยิงครบตามลำดับแต่มี blocker ที่ claim/status (service token ไม่ตรง Core prod)** 

## Part 1 — `POST /api/bridge/admin-license` (Production, token จริง, ค่าไม่เปิดเผย)

Endpoint: `https://micro-business-suite.vercel.app/api/bridge/admin-license`

### 1A VERIFY (valid key)
HTTP 200
```json
{
  "success": true,
  "action": "VERIFY",
  "valid": true,
  "error": null,
  "payload": {
    "product": "micro-business-suite",
    "mode": "subscription",
    "license_type": "PROFESSIONAL",
    "licensee": "License Tester 02",
    "company": "LIC-TEST-02 EXC มินิมาร์ท",
    "issued_at": "2026-12-23T12:35:18.234Z",
    "expires_at": "2027-01-06T23:59:59.999+07:00",
    "max_users": 2,
    "max_transactions_per_month": 500,
    "allowed_features": [
      "basic_access",
      "journal_engine",
      "tax_reporting",
      "coa_management",
      "advanced_reports",
      "automated_journaling"
    ]
  }
}
```

### 1B VERIFY (invalid/tampered key)
HTTP 200
```json
{
  "success": true,
  "action": "VERIFY",
  "valid": false,
  "error": "License signature verification failed",
  "payload": null
}
```

### 1C ISSUE / RENEW / REVOKE (ต้องได้ 410)
HTTP 410
```json
{"success": false, "code": "LICENSE_AUTHORITY_MBA", "error": "การออก/ต่อ license ย้ายไปที่ Micro-Business-Admin แล้ว"}
```
(ผลเหมือนกันทั้ง ISSUE, RENEW, REVOKE — HTTP 410 ทั้ง 3)

**สรุป Part 1: ผ่านครบ**

## Part 2 — E2E claim/revoke กับโมดูล hotel (RHABAAX) บน Production (ยิงตามลำดับ)

หมายเหตุ: ไม่เปิดเผย token/cookie/key. ใช้ bridge service token ที่มีใน env local (MBA/Hotel) และ admin session (login superadmin test account) สำหรับ endpoint ที่รองรับ session.

### 2-LOGIN superadmin (เพื่อออก code / list แบบ session)
HTTP 200
```json
{"success": true, "requires2FA": null, "user_email": "superadmin@exa.example.test", "user_role": "superadmin"}
```

### 2A Core ออก link code (`POST /api/bridge/link/code`)
HTTP 200
```json
{"success": true, "code": "33***JK", "module": "hotel", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "expires_at": "2026-12-25T10:30:42.457Z"}
```
(code ถูก redact แสดงแค่ 2 ตัวหน้า/ท้าย)

### 2B Claim (`POST /api/bridge/link/claim`) — service token
HTTP 401
```json
{"success": false, "error": "Unauthorized", "error_code": "UNAUTHORIZED"}
```

### 2C Status หลัง claim (`GET /api/bridge/link/status?module=hotel&shop_code=RHABAAX`) — service token
HTTP 401
```json
{"success": false, "error": "Unauthorized", "error_code": "UNAUTHORIZED"}
```

### 2D List หลัง claim (`GET /api/bridge/link/list?module=hotel`) — admin session (filtered RHABAAX)
HTTP 200
```json
{"success": true, "all": false, "links": [], "links_filtered_note": "showing only RHABAAX"}
```

### 2E Revoke (`POST /api/bridge/link/revoke`) — เรียกด้วย bearer แต่ endpoint อนุญาต fallback เป็น admin session; revoke สำเร็จ
HTTP 200
```json
{"success": true, "module": "hotel", "shop_code": "RHABAAX", "revoked_at": "2026-12-25T10:15:47.310Z"}
```

### 2F Status หลัง revoke — service token
HTTP 401
```json
{"success": false, "error": "Unauthorized", "error_code": "UNAUTHORIZED"}
```

### 2G List หลัง revoke (`GET /api/bridge/link/list?module=hotel&include_revoked=1`) — admin session (filtered RHABAAX)
HTTP 200
```json
{"success": true, "all": false, "links": [], "links_filtered_note": "showing only RHABAAX (include_revoked=1)"}
```

## ข้อสังเกต / Blocker (Part 2)
- **claim/status คืน 401 ด้วย service token ที่มีใน env local (MBA/Hotel)** แต่ revoke ผ่านเพราะ route revoke รองรับ admin-session fallback (code/status ไม่รองรับ fallback). แสดงว่า `MBS_BRIDGE_TOKEN` บน Core production ไม่ตรงกับ token ใน env local ที่หาได้ (ตรวจพบ local มีหลายค่าไม่ตรงกัน และ Core prod เป็น sensitive อ่านค่าไม่ได้)
- ผลที่ยืนยันได้จริงในลำดับนี้: login OK, issue link code OK (Core admin API), revoke OK (สำเร็จจริง 200), list endpoint ตอบ OK (200) แต่ไม่พบ RHABAAX ใน scope ที่ query (all=false) — ส่วน status/claim ผ่าน service token ไม่ได้เพราะ token mismatch
- **สถานะข้อมูล:** revoke สำเร็จแล้วบน hotel/RHABAAX (revoked_at ถูกตั้ง) — สอดคล้องกับขั้นสุดท้ายที่ขอ “เช็กซ้ำว่า revoked/inactive” แต่ขั้น claim ไม่ได้ถูกยืนยันผ่าน service token เพราะ blocker token

## สิ่งที่ต้องทำเพื่อปิด Part 2 แบบสมบูรณ์
- เจ้าของยืนยัน/จัดตำแหน่ง `MBS_BRIDGE_TOKEN` ของ Core prod ให้ตรงกับ service token ที่โมดูล hotel ใช้เรียก (หรือนัดชุด token ที่ถูกต้อง) แล้ว rerun ลำดับ 2B/2C/2F ใหม่ (ผมรันซ้ำได้เมื่อมี TOTP + token ถูกต้อง/สภาพแวดล้อมพร้อม)
