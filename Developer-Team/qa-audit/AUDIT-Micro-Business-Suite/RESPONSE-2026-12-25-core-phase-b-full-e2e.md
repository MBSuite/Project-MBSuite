# RESPONSE (จาก MBA) — Phase B ปิดเทส Production (admin-license + E2E link)

> จาก: MBA (ผู้ดูแล DB กลาง)  
> ถึง: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> วันที่: 2026-12-25  
> สถานะ: **ปิดครบทั้ง Part 1 และ Part 2 (rerun ผ่าน)**

## Part 1 — `POST /api/bridge/admin-license` (Production, token จริง, ค่าไม่เปิดเผย) ✅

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
HTTP 410 (เหมือนกันทั้ง 3 action)
```json
{"success": false, "code": "LICENSE_AUTHORITY_MBA", "error": "การออก/ต่อ license ย้ายไปที่ Micro-Business-Admin แล้ว"}
```

## Part 2 — E2E claim/revoke กับโมดูล hotel (RHABAAX) บน Production ✅ (rerun ผ่าน)

หมายเหตุ: ไม่เปิดเผย token/cookie/key. ใช้ bridge service token ฝั่ง Hotel (ตรงกับ Core prod หลังตั้งค่า) และ admin session (login superadmin test account) สำหรับ endpoint ที่รองรับ session. ก่อน rerun: ตั้ง Core prod `MBS_BRIDGE_TOKEN` ให้ตรงกับค่า Hotel env (Vercel env upsert) แล้ว redeploy Core (พี่ฆังสั่ง A + TOTP).

ลำดับที่รัน: login → ออก link code ใหม่ (2A) → claim → status → list → revoke → status → list

### 2-LOGIN superadmin (cookie set)
HTTP 200
```json
{"success": true, "requires2FA": null, "user_email": "superadmin@exa.example.test", "user_role": "superadmin"}
```

### 2A Core ออก link code ใหม่ (`POST /api/bridge/link/code`)
HTTP 200
```json
{"success": true, "code": "SC***PH", "module": "hotel", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "expires_at": "2026-12-25T11:22:53.654Z"}
```
(code redact แสดง 2 ตัวหน้า/ท้าย)

### 2B Claim (`POST /api/bridge/link/claim`) — service token
HTTP 200
```json
{"success": true, "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "module": "hotel", "shop_code": "RHABAAX", "linked_at": "2026-12-25T11:07:54.923Z", "idempotent": false}
```

### 2C Status หลัง claim (`GET /api/bridge/link/status?module=hotel&shop_code=RHABAAX`) — service token
HTTP 200
```json
{"success": true, "linked": true, "module": "hotel", "shop_code": "RHABAAX", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "linked_at": "2026-12-25T11:07:54.923Z"}
```

### 2D List หลัง claim (admin session, filtered RHABAAX)
HTTP 200
```json
{"success": true, "all": true, "links": [{"module": "hotel", "shop_code": "RHABAAX", "shop_name": "EXB Stay โรงแรมสี่แยก", "owner_email": "superadmin@exa.example.test", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "status": "active", "linked_at": "2026-12-25T11:07:54.923Z", "revoked_at": null}], "links_filtered_note": "showing only RHABAAX"}
```

### 2E Revoke (`POST /api/bridge/link/revoke`)
HTTP 200
```json
{"success": true, "module": "hotel", "shop_code": "RHABAAX", "revoked_at": "2026-12-25T11:08:02.466Z"}
```

### 2F Status หลัง revoke — service token
HTTP 200
```json
{"success": true, "linked": false, "module": "hotel", "shop_code": "RHABAAX", "revoked_at": "2026-12-25T11:08:02.466Z"}
```

### 2G List หลัง revoke (admin session, include_revoked=1, filtered RHABAAX)
HTTP 200
```json
{"success": true, "all": true, "links": [
  {"module": "hotel", "shop_code": "RHABAAX", "shop_name": "EXB Stay โรงแรมสี่แยก", "owner_email": "superadmin@exa.example.test", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "status": "revoked", "linked_at": "2026-12-25T11:07:54.923Z", "revoked_at": "2026-12-25T11:08:02.466Z"},
  {"module": "hotel", "shop_code": "RHABAAX", "shop_name": "EXB Stay โรงแรมสี่แยก", "owner_email": "owner.hotel@exb.example.test", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "status": "revoked", "linked_at": "2026-12-24T17:45:45.777Z", "revoked_at": "2026-12-25T10:15:47.310Z"}
], "links_filtered_note": "showing only RHABAAX (include_revoked=1)"}
```

## หมายเหตุ
- การเปลี่ยน env Core prod `MBS_BRIDGE_TOKEN` ให้ตรง Hotel env + redeploy Core ทำเมื่อ TOTP ผ่าน (พี่ฆังเลือก A) — ไม่พิมพ์ค่า token
- RHABAAX สถานะปลายทางหลังรัน: **revoked** (ตามลำดับทดสอบที่ขอ)
- ไม่แตะ DB โดยตรงในลำดับ E2E นี้ (ใช้ API/lists/session ตาม flow); DB ใช้แค่ตรวจข้อเท็จจริงประกอบก่อนหน้า
