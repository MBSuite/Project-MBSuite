# OWASP A01/A07 — Access Control & Authentication (หลักฐานการตรวจสอบ)

> วันที่: 2026-12-31  
> ผู้ตรวจ: AI (code inspection + สรุปหลักฐาน UAT ที่มีอยู่)  
> MODE: เอกสาร/ตรวจสอบเชิงหลักฐาน (ไม่แตะโค้ด/DB/Vercel)  
> ขอบเขต: MBA (`00-PRODUCTS/Micro-Business-Admin`) commit `0933d21` (local working tree clean ณ เวลาตรวจ)  
> ข้อจำกัด: เป็น **code inspection + หลักฐาน UAT เดิมบางส่วน** ไม่ใช่ pentest เต็มรูปแบบ, ไม่ใช่การยืนยัน prod config โดยตรง, ไม่ได้ทดสอบทุก endpoint ด้วยทุก role บน deployed ในรอบนี้

## 1) สรุปผล (ย่อ)
- **ยังไม่ปิด A01/A07 ครบ** — มี control สำคัญหลายชั้น แต่ยังขาด access-control matrix แบบทดสอบครบทุก role/endpoint และยังมี residual risk ที่ต้องตัดสินใจ
- จุดแข็งที่เห็น: `proxy.ts` guard รอบนอก, `requirePermission()` ตรวจ JWT+origin+DB user+permission, license actions มี `requireTotpStepUp` (T1), console test alert มี `requireGoogleStepUp` + superadminOnly
- จุดที่ต้องตรวจ/ตัดสินต่อ: page-vs-API guard ต่างกันเมื่อ session ยังไม่หมดอายุแต่ user invalidated, CSRF compare แบบ `host` เท่านั้น, password login ยังเปิด, audit log insert fail-open

## 2) หลักฐานโค้ด (Code Evidence)

### 2.1 Guard ชั้นนอก — `proxy.ts`
- ตรวจ JWT (`verifySessionToken`) ก่อนเข้า `/admin` และ `/api/admin/*` (`isAdminPath`)
- path สาธารณะยกเว้น: `/`, `/login`, `/terms`, `/privacy`, `/legal`, `/help`, `/api/auth/*`, `/api/login`, `/api/logout`, `/api/health`, `/api/license/verify`, static assets
- ถ้าไม่มี claims: API ตอบ 401, หน้าเว็บ redirect ไป `/` พร้อม `callbackUrl`
- ถ้าไม่ใช่ admin/superadmin: ตอบ 403 / redirect
- มี rate limit in-memory (`120 req/60s` ต่อ IP) และ `/api/license/verify` มี rate limit ตอบ 429 รูปแบบ JSON
- มี security headers พื้นฐาน (nosniff, DENY, referrer, permissions-policy, no-store, HSTS)
- **ข้อสังเกต A01 (สำคัญ):** proxy เช็กแค่ JWT+role จาก token; ไม่โหลด user จาก DB ไม่เช็ก `password_changed_at`/status/permission ราย action

### 2.2 Guard ชั้นใน — `lib/api-auth.ts` (`requirePermission`)
- ตรวจ JWT claims
- สำหรับ mutation (ไม่ใช่ GET/HEAD/OPTIONS): ตรวจ Origin — ถ้ามี Origin ต้อง host ตรง, ถ้าไม่มี Origin อนุญาตเฉพาะ `allowMissingOrigin` (ตั้งใจสำหรับ MCP/non-browser case)
- โหลด user ล่าสุดจาก DB (`loadAuthUser`) และเช็กสถานะ/`password_changed_at` (invalidate session หลัง password change ตามโค้ดที่อ้างอิงใน handoff)
- ตรวจ `superadminOnly` และ permission slug
- ส่ง 401/403 พร้อมข้อความ error
- **ข้อสังเกต:** เทียบ CSRF ด้วย `origin.host === request.nextUrl.host` (ไม่เทียบ scheme+origin string เต็ม) — เป็นจุด hardening decision (A02/A01)

### 2.3 Step-up guards
- `requireTotpStepUp` (T1): บังคับ TOTP สำหรับ license actions; ถ้าไม่ enroll -> 403 `TOTP_ENROLLMENT_REQUIRED`; ถ้า enroll แต่ไม่มี step-up ที่ยัง valid -> 403 `STEPUP_REQUIRED`
- `requireGoogleStepUp`: ใช้กับ console test alert (และมีโค้ดรองรับ Google step-up ตาม flow Google login)
- Step-up TOTP: มี rate limit, รองรับ TOTP 6 หลัก + recovery code ครั้งเดียว, replay/idempotent handling (แก้ใน `0933d21`)

## 3) Matrix (Code Inspection) — API routes

| Route | Methods | Guard | Step-up | หมายเหตุ |
|---|---|---|---|---|
| `/api/admin/console/overview` | GET | `system.console.read` | - | อ่านสถานะ console |
| `/api/admin/console/audit` | GET | `system.console.read` | - | อ่าน audit log |
| `/api/admin/console/alerts/test` | POST | `system.console.manage` + `superadminOnly` | **Google step-up** | มี rate limit ใน route ด้วย (ตาม handoff) |
| `/api/admin/licenses` | GET | `licenses.read` | - | list |
| `/api/admin/licenses` | POST | `licenses.issue` | **TOTP step-up** | issue |
| `/api/admin/licenses/[id]` | GET | `licenses.read` | - | detail |
| `/api/admin/licenses/[id]/renew` | PUT | `licenses.renew` | **TOTP step-up** | renew |
| `/api/admin/licenses/[id]/revoke` | DELETE | `licenses.revoke` | **TOTP step-up** | revoke |
| `/api/admin/licenses/[id]/verify` | GET | `licenses.verify` | - | verify |
| `/api/admin/merchant-lines` | GET | `licenses.read` | - | read-only |
| `/api/admin/permissions` | GET | `permissions.read` | - |  |
| `/api/admin/permissions` | POST | `permissions.manage` | - | write |
| `/api/admin/permissions/me` | GET | `licenses.read` | - | ตรวจสอบ: permission slug ควรถูกต้องตาม design (`licenses.read` ไม่ใช่ permission เฉพาะ) |
| `/api/admin/permissions/[id]` | GET/PUT/DELETE | read=`permissions.read`, write=`permissions.manage` | - |  |
| `/api/admin/security/enroll` | POST | `licenses.read` | - | action status/begin/confirm/disable ภายใน body (ควรแยก matrix ราย action เพิ่ม) |
| `/api/admin/security/step-up` | POST | `licenses.read` | - | endpoint ยืนยัน TOTP เอง |
| `/api/admin/shops` | GET/POST | `shops.read` / `shops.create` | - |  |
| `/api/admin/shops/[id]` | GET/PUT/DELETE | `shops.read/update/delete` | - |  |
| `/api/admin/users` | GET/POST | `users.read` / `users.create` | - |  |
| `/api/admin/users/[id]` | GET/PUT/DELETE | `users.read/update/delete` | - |  |

## 4) Public/Auth routes (Code Inspection)

| Route | Methods | Auth/Guard | หมายเหตุ |
|---|---|---|---|
| `/api/auth/login` | POST | public path (proxy ยกเว้น) | ต้องตรวจ rate limit/response behavior เพิ่มใน A07 |
| `/api/auth/logout` | POST | public path (proxy ยกเว้น) | ต้องตรวจ session invalidation จริง |
| `/api/auth/google` | GET | public path | OAuth start |
| `/api/auth/google/callback` | GET | public path | callback; handoff ระบุมี rate limit/state checks |
| `/api/auth/google/status` | GET | public path | status |
| `/api/license/verify` | POST | token header `x-license-verify-token` (timingSafeEqual) + proxy rate limit | ไม่ใช้ session MBA; เป็น public integration endpoint |
| `/api/mcp` | POST | ต้องตรวจละเอียดเพิ่ม (มีอยู่ใน route) | พบใน inventory; ยังไม่ audit ในตารางนี้ |
| `/api/health` | GET | public | ต้องไม่ leak secret |

## 5) หลักฐาน UAT ที่มีอยู่ (อ้างอิง ไม่ใช่การทดสอบใหม่รอบนี้)
- Google login/callback deployed E2E, console guard, issue/revoke E2E, audit log บางเหตุการณ์: อ้างอิง handoff + screenshots `16-32`
- Local T1 UAT: TOTP enroll/recovery codes แสดงครั้งเดียว, block+link เมื่อไม่ enroll, renew/revoke UI เต็ม flow, disable, issue UI เต็ม flow, in-page 401 friendly, responsive 360/768 screenshots: อ้างอิง handoff + screenshots ที่ระบุ
- **ข้อจำกัด:** หลักฐาน UAT เดิมไม่ได้ครอบทุก role/ทุก endpoint/ทุก unhappy path

## 6) Gaps / Residual Risks (ยังไม่ปิด)
1. **A01-2 Page vs API mismatch (ต้องทดสอบ):** proxy อนุญาตหน้าเมื่อ JWT ยัง valid+role ถูก แต่ API จะ reject ถ้า DB user invalidated/password_changed_at เปลี่ยน — ต้องบันทึกพฤติกรรมจริงและยอมรับ/แก้
2. **A01-3 ยังไม่มี matrix ทดสอบครบทุก role/endpoint** (เฉพาะ code inspection)
3. **A02 CSRF host-compare decision** ยังไม่ตัดสิน/ไม่ทดสอบ edge case
4. **A07 password login ยังเปิดชั่วคราว** (policy decision ค้าง)
5. **A08/A09 audit log insert fail-open** — ต้องยืนยัน DB role/prod insert จริง
6. **/api/mcp, /api/auth/login/logout/google callback** ยังไม่ได้ audit ลึกในเอกสารนี้
7. **/api/admin/permissions/me ใช้ permission `licenses.read`** — อาจตั้งใจ แต่ควรตรวจ design

## 7) งานถัดไปที่แนะนำ (A01/A07)
- [ ] ทำ test matrix จริง (unauth/admin/superadmin/expired session/invalidated user) สำหรับ endpoint สำคัญ
- [ ] ทดสอบ proxy-vs-API mismatch case (เปลี่ยน password/invalidate user แล้วเทียบเข้าหน้า vs เรียก API)
- [ ] ตรวจ `/api/mcp` auth model (`allowMissingOrigin` ใช้ที่ไหน)
- [ ] ตรวจ login/logout/google callback rate-limit/state/error leakage
- [ ] อัปเดตสถานะใน `PLANS/2026-12-31-owasp-top10-2025-hardening-plan.md` เมื่อมีหลักฐานเพิ่ม

## 8) หมายเหตุความปลอดภัย
- เอกสารนี้ไม่มี secret/password/TOTP/recovery code/license key/connection string
- หลักฐานเป็น code inspection + อ้างอิง UAT เดิม; ห้ามนำไปสรุปว่า “ผ่าน OWASP Top 10:2025 ครบ”

## 9) API Probe Evidence (deployed, ไม่ใช่คลิก UI) — 2026-12-31

> สภาพแวดล้อม: `https://micro-business-admin.vercel.app` (production)  
> วิธี: `curl` (API probe) ไม่มี session/ไม่มี token พิเศษ (ยกเว้นตรวจ public)  
> ข้อจำกัด: เป็นการตรวจ unauth/public path เบื้องต้น ไม่ใช่ทดสอบ role matrix ครบ

| Probe | ผล | หมายเหตุ |
|---|---:|---|
| `GET /api/health` | 200 | public; ไม่ leak secret; แสดงสถานะ config เป็น boolean (`verifyTokenConfigured:false`) |
| `GET /api/admin/console/overview` (no session) | 401 | `{"status":"error","data":null,"message":"Unauthorized"}` |
| `POST /api/admin/licenses` (no session, empty body) | 401 | blocked ก่อนถึง business logic |
| `POST /api/admin/console/alerts/test` (no session) | 401 | blocked ก่อนถึง step-up/rate-limit logic |
| `GET /api/admin/users` (no session) | 401 | blocked |
| `POST /api/admin/security/step-up` (no session) | 401 | blocked |
| `POST /api/mcp` (no session, empty body) | 401 | blocked |
| `POST /api/license/verify` (no token, empty body) | 401 | `{"valid":false,"error":"Unauthorized"}` (route token guard) |
| `GET /admin` (no session, browser-style request) | 307 -> `/?callbackUrl=%2Fadmin` | redirect ไป login; response มี security headers (CSP, HSTS, referrer-policy, permissions-policy, cache-control no-store) |

## 10) สิ่งที่ยังไม่ได้ทดสอบ (สำคัญสำหรับปิด A01/A07)
- admin (non-superadmin) vs superadmin บน endpoint ที่ `superadminOnly` / permission ต่างกัน
- mutation พร้อม session แต่ origin ผิด/ไม่มี origin (CSRF path)
- session valid แต่ user invalidated / `password_changed_at` เปลี่ยน แล้วเทียบ “เข้า `/admin` ได้ไหม” vs “เรียก `/api/admin/*` ได้ไหม”
- TOTP step-up expiry/replay/recovery code บน deployed หลังเปลี่ยน T1
- login/logout/google callback negative cases และ rate-limit behavior
- `/api/mcp` auth model เชิงลึก (`allowMissingOrigin`/token model)
