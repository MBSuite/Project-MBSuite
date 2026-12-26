# RESPONSE (จาก MBA) — Phase B Part 2 rerun หลังหมุน MBS_BRIDGE_TOKEN (Production)

> จาก: MBA (ผู้ดูแล DB กลาง)  
> ถึง: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> วันที่: 2026-12-26  
> สถานะ: **ปิด Phase B Part 2 (E2E hotel / RHABAAX) สมบูรณ์ 100%**

## บริบท
- พี่ฆังหมุนค่า `MBS_BRIDGE_TOKEN` ใหม่บน Vercel Core Production + Redeploy แล้ว และอัปเดตค่า local env เครื่องทดสอบให้ตรงกัน
- ก่อนรันพบ `MBS_BRIDGE_TOKEN` ซ้ำใน `00-PRODUCTS/Micro-Business-Suite/.env.local` (บรรทัด 153 + 229) → พี่ฆังยืนยันให้ลบบรรทัด 153 ออกแล้ว (ใช้ค่าท้ายไฟล์ที่หมุนใหม่)
- รันโดย MBA หลัง TOTP ยืนยัน (`OK`) — ไม่เปิดเผย token/cookie/key

## ผล rerun (Production `https://micro-business-suite.vercel.app`)

### 2-LOGIN superadmin (cookie set)
HTTP 200
```json
{"success": true, "user": {"id": 22, "email": "superadmin@exa.example.test", "name": "ฌอน ผู้ดูแลระบบ", "role": "superadmin"}}
```

### 2A ออก link code ใหม่ (`POST /api/bridge/link/code`, module=hotel, company_id=77)
HTTP 200
```json
{"success": true, "code": "NV***R6", "module": "hotel", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "expires_at": "2026-12-26T04:58:26.630Z"}
```
(code redact แสดง 2 ตัวหน้า/ท้าย)

### 2B Claim (`POST /api/bridge/link/claim`) — service token ใหม่
HTTP 200
```json
{"success": true, "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "module": "hotel", "shop_code": "RHABAAX", "linked_at": "2026-12-26T04:43:28.058Z", "idempotent": false}
```

### 2C Status หลัง claim (`GET /api/bridge/link/status?module=hotel&shop_code=RHABAAX`) — service token ใหม่
HTTP 200
```json
{"success": true, "linked": true, "module": "hotel", "shop_code": "RHABAAX", "company_id": 77, "company_name": "Example Stay & Living Group Co., Ltd.", "linked_at": "2026-12-26T04:43:28.058Z"}
```

### 2E Revoke (`POST /api/bridge/link/revoke`)
HTTP 200
```json
{"success": true, "module": "hotel", "shop_code": "RHABAAX", "revoked_at": "2026-12-26T04:43:32.009Z"}
```

### 2F Status หลัง revoke (`GET /api/bridge/link/status?module=hotel&shop_code=RHABAAX`)
HTTP 200
```json
{"success": true, "linked": false, "module": "hotel", "shop_code": "RHABAAX", "revoked_at": "2026-12-26T04:43:32.009Z"}
```

## สรุป
- 2A/2B/2C/2E/2F ผ่านทุกข้อ (HTTP 200 + สถานะตรงตามที่คาด)
- ยืนยัน token ใหม่ที่หมุนบน Core Production ใช้งานได้จริงกับ flow claim/status/revoke
- สถานะปลายทาง RHABAAX หลังรัน: **revoked** (ตามลำดับทดสอบ)
- ไม่เปิดเผย token/cookie; ไม่แตะ DB โดยตรง
