# A01/A07 Executable Test Matrix (ไม่กระทบข้อมูล Production)

> วันที่: 2026-12-31  
> เป้าหมาย: ตรวจ access control/authentication แบบทำซ้ำได้ โดย **ไม่รันเคสที่แก้ไขข้อมูล production**
> 
> กติกา:
> - ใช้กับ **local/staging ก่อน** ถ้าจะรันเคสที่มี side effect
> - เคสบน production ให้รันเฉพาะ **SAFE (read-only/unauth/negative)** เท่านั้น
> - ห้ามใส่ password/TOTP/recovery code/license key/secret/token จริงในเอกสารนี้
> - ตัวแปร placeholder: `$BASE`, `$ADMIN_COOKIE`, `$SUPERADMIN_COOKIE`, `$EXPIRED_COOKIE`, `$INVALIDATED_COOKIE`, `$ORIGIN_OK`, `$ORIGIN_BAD`

## ตัวแปรตัวอย่าง (local)
```bash
export BASE="http://localhost:3105"
export ORIGIN_OK="http://localhost:3105"
export ORIGIN_BAD="https://evil.example"
```

## Legend
- **SAFE-PROD**: รันบน production ได้ (read-only/unauth/negative ไม่มีข้อมูลเปลี่ยน)
- **LOCAL-ONLY**: รันเฉพาะ local/staging (อาจเปลี่ยน state/session/rate-limit)
- **DO-NOT-RUN-PROD**: ห้ามรันบน production

## A. Unauthenticated / Public Boundary (SAFE-PROD)

| ID | เคส | คำสั่ง | คาดหวัง | ประเภท |
|---|---|---|---|---|
| A01-U-01 | Health public | `curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/health"; cat /tmp/r.json` | 200, JSON status ok/fields ไม่ leak secret | SAFE-PROD |
| A01-U-02 | Admin overview ไม่มี session | `curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/overview"; cat /tmp/r.json` | 401 Unauthorized | SAFE-PROD |
| A01-U-03 | Admin users ไม่มี session | `curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/users"; cat /tmp/r.json` | 401 | SAFE-PROD |
| A01-U-04 | Issue license ไม่มี session | `curl -s -X POST -H 'Content-Type: application/json' -d '{}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/licenses"; cat /tmp/r.json` | 401, ไม่สร้าง license | SAFE-PROD |
| A01-U-05 | Console alert test ไม่มี session | `curl -s -X POST -H 'Content-Type: application/json' -d '{}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/alerts/test"; cat /tmp/r.json` | 401, ไม่ส่ง Telegram | SAFE-PROD |
| A01-U-06 | TOTP step-up ไม่มี session | `curl -s -X POST -H 'Content-Type: application/json' -d '{"code":"123456"}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/security/step-up"; cat /tmp/r.json` | 401 | SAFE-PROD |
| A01-U-07 | MCP ไม่มี auth | `curl -s -X POST -H 'Content-Type: application/json' -d '{}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/mcp"; cat /tmp/r.json` | 401 (ตามที่ตรวจพบ) / หรือ 4xx ตาม policy | SAFE-PROD |
| A01-U-08 | License verify ไม่มี token | `curl -s -X POST -H 'Content-Type: application/json' -d '{}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/license/verify"; cat /tmp/r.json` | 401 `{"valid":false,"error":"Unauthorized"}` | SAFE-PROD |
| A01-U-09 | Admin page ไม่มี session | `curl -s -I "$BASE/admin" | head -n 20` | 307 redirect ไป `/?callbackUrl=%2Fadmin` + security headers | SAFE-PROD |

## B. Role Matrix (ต้องมี session ทดสอบ แยก admin/superadmin)

> เตรียม session โดย login ผ่าน UI หรือ flow ที่อนุมัติ (ห้ามใส่ credential จริงในไฟล์). ใช้ cookie แยก role.

| ID | เคส | คำสั่ง | คาดหวัง | ประเภท |
|---|---|---|---|---|
| A01-R-01 | admin เข้าหน้า console | `curl -s -I -H "Cookie: $ADMIN_COOKIE" "$BASE/admin/console" | head -n 20` | 200/307 ตาม app routing แต่ไม่ 403 ถ้ามีสิทธิ์อ่าน | LOCAL-ONLY/SAFE-PROD (อ่าน) |
| A01-R-02 | admin เรียก console overview | `curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -H "Cookie: $ADMIN_COOKIE" "$BASE/api/admin/console/overview"; cat /tmp/r.json` | 200 ถ้ามี `system.console.read` | SAFE-PROD |
| A01-R-03 | admin เรียก console audit | `curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -H "Cookie: $ADMIN_COOKIE" "$BASE/api/admin/console/audit"; cat /tmp/r.json` | 200 ถ้ามีสิทธิ์อ่าน | SAFE-PROD |
| A01-R-04 | admin ส่ง alert test (superadminOnly) | `curl -s -X POST -H "Content-Type: application/json" -H "Cookie: $ADMIN_COOKIE" -H "Origin: $ORIGIN_OK" -d '{"confirm":true}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/alerts/test"; cat /tmp/r.json` | 403 superadmin only (ห้ามส่ง Telegram) | SAFE-PROD (negative) |
| A01-R-05 | superadmin ส่ง alert test โดยไม่มี Google step-up | `curl -s -X POST -H "Content-Type: application/json" -H "Cookie: $SUPERADMIN_COOKIE" -H "Origin: $ORIGIN_OK" -d '{"confirm":true}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/alerts/test"; cat /tmp/r.json` | 403 `GOOGLE_STEPUP_REQUIRED` | SAFE-PROD (negative) |
| A01-R-06 | superadmin ผ่าน Google step-up แล้วยิง alert test | ทำผ่าน UI/flow ที่อนุมัติเท่านั้น | 200 เฉพาะเมื่อยืนยัน step-up + confirm จริง; มี audit log | LOCAL-ONLY (มี side effect ส่ง Telegram) |
| A01-R-07 | admin เรียก users list | `curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -H "Cookie: $ADMIN_COOKIE" "$BASE/api/admin/users"; cat /tmp/r.json` | 200/403 ตาม permission จริง | SAFE-PROD |
| A01-R-08 | admin เรียก permissions manage action | `curl -s -X POST -H "Content-Type: application/json" -H "Cookie: $ADMIN_COOKIE" -H "Origin: $ORIGIN_OK" -d '{}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/permissions"; cat /tmp/r.json` | 403 ถ้าไม่มี `permissions.manage` | SAFE-PROD (negative) |

## C. CSRF / Origin (ใช้ session จริง แต่ไม่ควรผ่านถึง mutation)

| ID | เคส | คำสั่ง | คาดหวัง | ประเภท |
|---|---|---|---|---|
| A01-C-01 | POST มี session แต่ Origin ผิด | `curl -s -X POST -H "Content-Type: application/json" -H "Cookie: $SUPERADMIN_COOKIE" -H "Origin: $ORIGIN_BAD" -d '{"confirm":true}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/alerts/test"; cat /tmp/r.json` | 403 `Invalid origin (CSRF)` / `CSRF_ORIGIN_MISMATCH` | SAFE-PROD (negative) |
| A01-C-02 | POST มี session แต่ไม่มี Origin (browser-like API) | `curl -s -X POST -H "Content-Type: application/json" -H "Cookie: $SUPERADMIN_COOKIE" -d '{"confirm":true}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/alerts/test"; cat /tmp/r.json` | 403 (เพราะ route ไม่ได้ allowMissingOrigin) | SAFE-PROD (negative) |
| A01-C-03 | POST มี session + Origin ถูก แต่ body ไม่ valid | `curl -s -X POST -H "Content-Type: application/json" -H "Cookie: $SUPERADMIN_COOKIE" -H "Origin: $ORIGIN_OK" -d '{}' -o /tmp/r.json -w "HTTP %{http_code}\n" "$BASE/api/admin/console/alerts/test"; cat /tmp/r.json` | 400 validation error (หลังผ่าน auth/csrf) หรือ 403 step-up ตามลำดับจริง — บันทึกผลจริง | SAFE-PROD (negative) |
| A01-C-04 | ตรวจลำดับ guard (auth/csrf/step-up) | เปรียบเทียบ C-01/C-02/C-03 กับ R-05 | ได้หลักฐานลำดับการปฏิเสธ | SAFE-PROD |

## D. Invalidated / Expired Session (proxy vs API)

> เคสนี้สำคัญตามข้อปรับ: `proxy.ts` เช็ก JWT+role อย่างเดียว; `requirePermission()` เช็ก DB user/status/`password_changed_at`.

| ID | เคส | คำสั่ง/ขั้นตอน | คาดหวัง | ประเภท |
|---|---|---|---|---|
| A01-S-01 | Session หมดอายุ | ใช้ cookie ที่หมดอายุเรียก `GET $BASE/api/admin/console/overview` | 401 | LOCAL-ONLY |
| A01-S-02 | Session valid แต่ user invalidated/password_changed_at เปลี่ยน — API | 1) login ได้ cookie 2) เปลี่ยน password/สถานะ user ใน local test DB (มีอนุมัติ+TOTP หากแตะ DB) 3) เรียก API | API ต้อง 401/403 ตาม `requirePermission()` | LOCAL-ONLY |
| A01-S-03 | Session valid แต่ user invalidated/password_changed_at เปลี่ยน — Page | ใช้ cookie เดิมเปิด `/admin/console` | บันทึกผลจริง: proxy อาจอนุญาตให้เข้าหน้า (JWT ยัง valid) แต่ API ภายในหน้าควรถูกปฏิเสธ — เป็น residual risk ที่ต้องตัดสินใจ | LOCAL-ONLY |
| A01-S-04 | Logout แล้วใช้ cookie เดิม | logout แล้วเรียก API เดิม | 401/invalid session | LOCAL-ONLY |

## E. TOTP Step-up (License actions, T1)

| ID | เคส | คำสั่ง/ขั้นตอน | คาดหวัง | ประเภท |
|---|---|---|---|---|
| A07-T-01 | Issue license ไม่มี TOTP step-up | POST `/api/admin/licenses` ด้วย session+origin ถูก แต่ไม่ step-up | 403 `TOTP_ENROLLMENT_REQUIRED` หรือ `STEPUP_REQUIRED` | LOCAL-ONLY |
| A07-T-02 | Renew ไม่มี TOTP step-up | PUT `/api/admin/licenses/{id}/renew` | 403 step-up required | LOCAL-ONLY |
| A07-T-03 | Revoke ไม่มี TOTP step-up | DELETE `/api/admin/licenses/{id}/revoke` | 403 step-up required | LOCAL-ONLY |
| A07-T-04 | TOTP step-up ถูกต้องแล้วทำ action | ผ่าน UI flow จริง | action สำเร็จ; audit log มีเหตุการณ์ | LOCAL-ONLY |
| A07-T-05 | TOTP code ผิด/หมดเวลา/replay/idempotent | ทดสอบผ่าน UI/API local | fail-safe message; idempotent case ไม่ false-fail | LOCAL-ONLY |
| A07-T-06 | Recovery code ใช้ครั้งเดียว | ใช้ซ้ำรหัสเดิม | ครั้งแรกผ่าน/ครั้งต่อไป fail | LOCAL-ONLY |

## F. ไม่รันบน Production (ตัวอย่าง)
- POST/PUT/DELETE ที่สร้าง/แก้/ลบข้อมูลจริง (users/shops/licenses/permissions)
- Alert test ที่ทำให้ส่ง Telegram จริง
- การเปลี่ยน password/status user เพื่อทดสอบ invalidation
- การ login ผิดซ้ำจำนวนมากจนกระทบ rate limit ผู้ใช้จริง

## บันทึกผลเมื่อรัน
ให้เพิ่มไฟล์ผลรันแยก: `OWARP/A01-A07-test-results-YYYY-MM-DD-<env>.md` โดยระบุ:
- env (`local`/`staging`/`production-safe-only`)
- วันที่/เวลา
- เคสที่รัน
- HTTP status + body สรุป (redacted)
- ผ่าน/ไม่ผ่าน/blocked-by-policy
- หลักฐาน screenshot/log อ้างอิง (ไม่ใส่ secret)
