# A01/A07 Test Results — Local Guard Matrix (2026-12-31)

> MODE: TEST UX/UI + DEV evidence capture (local)  
> Env: local dev `http://localhost:3107` (MBA repo working tree รวม commit ล่าสุดในเครื่อง)  
> วันที่: 2026-12-31  
> วิธี: API probe ด้วย `curl` + browser evidence ที่มีอยู่จากรอบเดียวกัน  
> ข้อจำกัด: ไม่ได้ทดสอบ happy-path mutation สำเร็จบน production; ไม่ได้ทำ DB write เพิ่ม; ไม่บันทึก credential/TOTP/secret

## ชุดทดสอบที่รัน (safe negative)

เตรียมสถานะ: login local ด้วยบัญชีทดสอบที่ได้รับอนุญาต (session cookie ใน /tmp เท่านั้น ไม่บันทึกในเอกสาร)

| ID | เคส | วิธี | ผลที่คาดหวัง | ผลจริง | สถานะ |
|---|---|---|---|---|---|
| L2-1.3-A | POST `/api/admin/licenses` มี session แต่ Origin ผิด (`https://evil.example`) | curl + session cookie + wrong Origin | 403 CSRF block | HTTP 403 `{"status":"error","message":"Invalid origin (CSRF)","errors":["CSRF_ORIGIN_MISMATCH"]}` | PASS |
| L2-1.3-B | POST `/api/admin/licenses` มี session แต่ไม่มี Origin header | curl + session cookie + no Origin | 403 CSRF block (browser mutation path ต้องมี Origin) | HTTP 403 `{"status":"error","message":"Invalid origin (CSRF)","errors":["CSRF_ORIGIN_MISMATCH"]}` | PASS |
| L2-1.5-A | POST `/api/admin/licenses` Origin ถูก แต่ไม่มี TOTP step-up | curl + session cookie + Origin localhost | 403 STEPUP_REQUIRED (block ก่อน issue) | HTTP 403 `{"status":"error","message":"ต้องยืนยัน TOTP ก่อนดำเนินการ license","errors":["STEPUP_REQUIRED"]}` | PASS |
| L2-1.5-B | PUT `/api/admin/licenses/999999/renew` Origin ถูก แต่ไม่มี TOTP step-up | curl + session cookie + Origin localhost | 403 STEPUP_REQUIRED | HTTP 403 `{"status":"error","message":"ต้องยืนยัน TOTP ก่อนดำเนินการ license","errors":["STEPUP_REQUIRED"]}` | PASS |
| L2-1.5-C | DELETE `/api/admin/licenses/999999/revoke` Origin ถูก แต่ไม่มี TOTP step-up | curl + session cookie + Origin localhost | 403 STEPUP_REQUIRED | HTTP 403 `{"status":"error","message":"ต้องยืนยัน TOTP ก่อนดำเนินการ license","errors":["STEPUP_REQUIRED"]}` | PASS |
| L2-1.5-D | POST `/api/admin/console/alerts/test` Origin ถูก, session password-login (ไม่มี Google step-up) | curl + session cookie + Origin localhost + `{"confirmed":true}` | 403 GOOGLE_STEPUP_REQUIRED (block ก่อนส่ง alert) | HTTP 403 `{"status":"error","message":"ต้องยืนยันตัวตนด้วย Google ก่อนทำรายการนี้","errors":["GOOGLE_STEPUP_REQUIRED"]}` | PASS |

## L2-1.4 Invalidated Session / User Status (local) — 2026-12-31

> ทดสอบด้วยผู้ใช้ทดสอบชั่วคราว (สร้างแล้วลบ cleanup) บน local `http://localhost:3107` + DB write ที่ได้รับอนุมัติ+TOTP

| ID | เคส | ผลจริง | สถานะ |
|---|---|---|---|
| L2-1.4-OBS | Session valid แต่ถูก invalidate หลัง password change (`password_changed_at` เปลี่ยน) | หน้า admin/profile โหลด shell ได้ แต่ API/data ถูกปฏิเสธและ UI แสดงข้อความไทย “เซสชันหมดอายุหรือยังไม่ได้เข้าสู่ระบบ...” (`screenshots/2026-12-31-mcp-uat/12-profile-session-expired-after-password-change.png`) | OBSERVED (partial) |
| L2-1.4-A | User `Active` login ปกติ | `POST /api/auth/login` = 200 success; `GET /api/admin/permissions/me` = 200; `GET /admin/console` = 200 | PASS (baseline) |
| L2-1.4-B | หลังตั้ง `users.status='Disabled'` (session เดิมยังมี JWT) | `GET /api/admin/permissions/me` = **401 Unauthorized**; แต่ `GET /admin/console` (page) = **200** (proxy ผ่านเพราะเช็ก JWT+role ไม่เช็ก DB status) | **FINDING / PASS for API guard, RISK for page-vs-API** |
| L2-1.4-C | หลังตั้ง `users.status='Revoked'` (session เดิม) | `GET /api/admin/permissions/me` = **401 Unauthorized** | PASS (API guard) |

**สรุป L2-1.4 (ก่อน fix):** API guard (`requirePermission` -> `loadAuthUser`) ปฏิเสธ user ที่ไม่ active ได้จริง (401). แต่ `proxy.ts` อนุญาตหน้า admin ผ่านเมื่อ JWT ยัง valid + role admin/superadmin แม้ DB status ถูก disable/revoke แล้ว => เกิด **page-vs-API mismatch** (หน้า 200 ได้ shell, แต่ API ใช้งานไม่ได้).

**Fix + UAT (2026-12-31, local, commit `b7108e5`):** เพิ่ม server-side guard ใน `app/admin/layout.tsx` (verify JWT + `loadAuthUser`; redirect `/` เมื่อ invalid). ทดสอบด้วย temp admin user (สร้าง/ลบชั่วคราว, DB write อนุมัติ+TOTP owner):
- Baseline (Active): `GET /api/admin/permissions/me` = 200, `GET /admin/console` = 200
- หลัง `status=Disabled`: `GET /api/admin/permissions/me` = 401, `GET /admin/console` = **307 Location: /** (ไม่ render shell)
- หลัง `status=Revoked`: `GET /api/admin/permissions/me` = 401, `GET /admin/licenses` = **307 Location: /**

**ผล:** residual risk page-vs-API/JWT shell สำหรับ admin layout ถูกปิดในระดับ local code/UAT. ยังเหลือยืนยันบน production หลัง deploy.


## Positive Step-up + Valid-Origin Guard (local, 2026-12-31, ไม่สร้าง/ไม่แก้ license จริง)

เตรียมสถานะ: login local ด้วยบัญชีทดสอบเดิม → `POST /api/admin/security/step-up` (Origin ถูก, TOTP ที่ให้มาใช้ครั้งเดียว) → **HTTP 200** `{"status":"success","data":{"method":"totp","stepup_expires_at":"..."}}` (ไม่บันทึก TOTP/cookie)

ด้วย session ที่มี step-up แล้ว (อายุ 5 นาที) ยืนยันว่า guard อนุญาตผ่านชั้น CSRF + step-up แล้วไปถึง business validation โดย **ไม่ทำ mutation สำเร็จ**:

| ID | เคส | ผลจริง | การตีความ | สถานะ |
|---|---|---|---|---|
| L2-1.3-C / L2-1.5-E | `GET /api/admin/licenses?limit=1` (Origin ถูก, step-up มี) | HTTP 200 `status:success` (ไม่แนบ原始数据ในเอกสาร) | session + permission ใช้งานได้ปกติ | PASS |
| L2-1.3-D / L2-1.5-F | `POST /api/admin/licenses` (Origin ถูก + step-up มี, body `{}`) | HTTP 400 `Invalid license payload` พร้อม errors `companyId` / `confirmed_by_human` | ผ่าน CSRF + step-up แล้วถึง validation; **ไม่มี license ถูกสร้าง** | PASS |
| L2-1.3-E / L2-1.5-G | `PUT /api/admin/licenses/not-an-id/renew` (Origin ถูก + step-up มี) | HTTP 400 `Invalid license ID` | ผ่าน CSRF + step-up แล้วหยุดที่ parse ID; **ไม่มี renew เกิดขึ้น** | PASS |
| L2-1.3-F / L2-1.5-H | `DELETE /api/admin/licenses/not-an-id/revoke` (Origin ถูก + step-up มี) | HTTP 400 `Invalid license ID` | ผ่าน CSRF + step-up แล้วหยุดที่ parse ID; **ไม่มี revoke เกิดขึ้น** | PASS |
| L2-1.5-I | `POST /api/admin/console/alerts/test` (มี TOTP step-up แต่ไม่มี Google step-up) | HTTP 403 `GOOGLE_STEPUP_REQUIRED` | TOTP step-up ใช้แทน Google step-up ไม่ได้; guard แยกตามนโยบายจริง | PASS |

**หมายเหตุ:** ยังไม่ได้ทดสอบ Google step-up happy-path สำหรับ console alert (ต้อง Google login จริงใน browser + จะส่ง Telegram จริง)


## Successful License Mutation Happy-path (local, TOTP step-up จริง) — 2026-12-31

**สถานะ: ปิดงาน (2026-12-31) — L2-1.3/L2-1.5 ฝั่ง license TOTP step-up happy-path**

> ทำบน local `http://localhost:3107` (DB ชี้ Neon ตาม env โครงการ) โดยใช้ TOTP step-up จริง 1 ครั้ง (ไม่บันทึก TOTP/cookie/license key)  
> ข้อมูลเป็น test data 100%; ใช้บริษัททดสอบชั่วคราวที่สร้างใหม่สำหรับหลักฐาน แล้ว revoke คืน

| Step | Action | ผลจริง (redacted) | สถานะ |
|---|---|---|---|
| 1 | สร้างบริษัททดสอบชั่วคราว `OWASP-EVIDENCE-TEMP-2026-12-31` | สร้างสำเร็จ (company id=79, status=Active) | PASS |
| 2 | Login + `POST /api/admin/security/step-up` (TOTP ใหม่) | HTTP 200 `status:success`, `method:"totp"` | PASS |
| 3 | `POST /api/admin/licenses` (valid origin + step-up + valid payload, subscription, confirmed_by_human=true) | HTTP 200 `status:success`, `message:"License issued by MBA"`, มี `license_key` (redacted, length=655), `tier:PROFESSIONAL`, `mode:subscription`, `expires:2027-12-31` | PASS |
| 4 | `GET /api/admin/licenses/79` (verify/readback) | HTTP 200 `status:success`, `statusField:"Active"`, มี `license_key` (redacted), `expires_at:2027-12-31T16:59:59.000Z` | PASS |
| 5 | `DELETE /api/admin/licenses/79/revoke` (valid origin + step-up + reason + confirmed) | HTTP 200 `status:success`, `message:"License revoked by MBA"` | PASS |
| 6 | `GET /api/admin/licenses/79` หลัง revoke | HTTP 200 `statusField:"Revoked"`, `hasLicenseKey:false` | PASS |

**ข้อสังเกต:** ยืนยัน happy-path จริงของ license issue/revoke ภายใต้ guard `requirePermission + requireTotpStepUp + valid origin` ได้ครบ (ไม่ใช่แค่ block cases). ไม่ได้พิมพ์ค่า `license_key`/TOTP/cookie ในเอกสาร

## สิ่งที่ยังไม่ได้ทดสอบ (คงค้าง)
- L2-1.1 unauth/public boundary บน deployed เพิ่มเติม (ทำไปบางส่วนแล้วใน A01-A07 doc)
- L2-1.2 role matrix admin vs superadmin (read endpoints) — ต้องมีบัญชี/สภาพแวดล้อมเหมาะสม
- L2-1.3 CSRF valid-origin: ทดสอบแล้วทั้งแบบไปถึง validation (400) และแบบ successful mutation จริง (issue/revoke 200) ภายใต้ Origin ถูก + step-up ถูกต้อง
- L2-1.4 invalidated user status (disable/revoke) — ทำแล้ว (PASS with finding: API 401, page 200 mismatch)
- L2-1.5 TOTP step-up happy-path: PASS (step-up 200) + successful license issue/revoke จริงผ่าน guard ครบ (redacted evidence). ยังไม่ได้ทดสอบ Google step-up happy-path สำหรับ console alert
- ไม่ได้ทดสอบ `/api/mcp` ด้วย session จริง + wrong/missing origin แบบเต็ม matrix (มี code inspection + unauth probe แล้ว)

## หมายเหตุความปลอดภัย
- ไม่บันทึกรหัสผ่าน/TOTP/recovery code/secret/cookie value
- เคส mutation ทั้งหมดที่รันถูกออกแบบให้ถูก block ก่อน business mutation (CSRF/step-up guard)
