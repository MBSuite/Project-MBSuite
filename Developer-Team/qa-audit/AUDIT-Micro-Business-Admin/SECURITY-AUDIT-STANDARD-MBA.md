# มาตรฐานการตรวจสอบความปลอดภัย — Micro-Business-Admin (MBA)

> สถานะเอกสาร: ใช้เป็น **มาตรฐานตรวจสอบความปลอดภัย** สำหรับ `00-PRODUCTS/Micro-Business-Admin` (อ้างอิงโค้ดจริง)  
> วันที่จัดทำ: 2026-12-31  
> ขอบเขต: MBA app (`/home/employee1/Workspace/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin`) + เอกสาร audit ที่เกี่ยวข้อง  
> วิธีตรวจ: อ่านโค้ดจริง (static/code review) + หลักฐาน UAT ที่มีใน handoff/screenshot; **ไม่ใช่ pentest รับรอง**  
> อ้างอิงกรอบ: OWASP Top 10:2025 (A01–A10)

## 0) ข้อบังคับก่อนตรวจ (กติกา)
- ระบุ `MODE` ก่อนทำงาน; ห้ามรายงานว่า "ผ่าน" ถ้าไม่ครบ DoD (UX/UI 4 ข้อ) ตาม AGENTS.
- แยกหลักฐานให้ชัด: `ตรวจจากโค้ด` / `ทดสอบ UI จริง` / `API probe` / `คำยืนยันเจ้าของ`.
- ห้ามพิมพ์ secret/password/hash/token/TOTP/connection string ในรายงาน.
- งานแตะระบบภายนอก (Vercel/deploy/push/secret) ต้องมีคำสั่งเจ้าของ; งานเขียน DB ตรงต้องอนุมัติ + TOTP สดตามกฎ.
- ทุก finding ต้องมี: ไฟล์/บรรทัดอ้างอิง, พฤติกรรมจริง, ความเสี่ยง, เงื่อนไขเกิด, หลักฐาน, วิธีแก้, วิธีทดสอบซ้ำ.

## 1) สถานะควบคุม step-up ตามโค้ดจริง (อัปเดต 2026-12-31)
- **Guard รายการ license (issue/renew/revoke) ใช้ `requireTotpStepUp`** (`app/api/admin/licenses/route.ts`, `.../renew/route.ts`, `.../revoke/route.ts`).
- **Google step-up (`requireGoogleStepUp`) ใช้กับ console test alert** (`app/api/admin/console/alerts/test/route.ts`).
- Google login (OIDC) ใช้เป็นช่องทางเข้าสู่ระบบ/ยืนยันตัวตน Google ตาม flow ที่มีอยู่ (`/api/auth/google*`).
- เอกสาร audit บางฉบับเคยระบุว่า Google step-up แทน TOTP บน license actions — ได้ปรับให้ตรงโค้ดจริงตามคำยืนยันพี่ฆัง (2026-12-31).

## 2) เกณฑ์ตรวจรายหมวด (OWASP Top 10:2025)

### A01 Broken Access Control
**ต้องตรวจ (code):**
- ทุก route ใต้ `app/api/admin/*` ต้องเรียก `requirePermission()` ก่อนทำงาน (`grep` ยืนยันไม่ควรมีไฟล์ขาด).
- action สำคัญต้องมี guard เพิ่ม (step-up/superadminOnly) และตรวจซ้ำฝั่ง server.
- proxy (`proxy.ts`) เป็น guard ชั้นนอกเท่านั้น; handler ต้องบังคับสิทธิ์เอง.
- CSRF: mutation ต้องตรวจ Origin (`lib/api-auth.ts` `originIsValid`).

**หลักฐานโค้ดปัจจุบัน:**
- `proxy.ts`: ตรวจ JWT, บังคับ role admin/superadmin สำหรับ `/admin`/`/api/admin/*`, มี rate limit in-memory, redirect unauthenticated.
- `lib/api-auth.ts`: `requirePermission` = JWT -> CSRF origin (non-GET/HEAD/OPTIONS) -> โหลด user สด + เช็ก status/password_changed_at -> superadminOnly -> hasPermission.
- License mutations: เรียก `requireTotpStepUp` หลัง `requirePermission`.
- Console test alert: `requirePermission(..., {superadminOnly:true})` + `requireGoogleStepUp`.

**ช่องว่าง/ความเสี่ยง:**
- Proxy ไม่เช็ก `password_changed_at`/DB user (เช็กเฉพาะ JWT signature+role) — token เก่าที่ถูก invalidate ฝั่ง DB อาจยังผ่านหน้า UI จนหมดอายุ แต่ API จะถูกบล็อกโดย `loadAuthUser`.
- CSRF เทียบ `host` ไม่ใช่ full origin (finding เดิมใน security review).
- `permissions/me` เคยใช้ slug `licenses.read` (security review เดิม) — ต้องยืนยันสถานะปัจจุบันก่อนปิด.
- Drift guard (Google vs TOTP) ทำให้ความคาดหมายด้าน access control สับสน.

### A02 Security Misconfiguration
**ต้องตรวจ:**
- Security headers (`next.config.ts`, `proxy.ts`).
- CSP ไม่มี `unsafe-eval` ใน production.
- DB SSL/TLS และห้าม fallback localhost/prod weak config.
- env/secret ไม่อยู่ในโค้ด/ตอบกลับ API.

**หลักฐานโค้ดปัจจุบัน:**
- `next.config.ts`: ตั้ง `X-Content-Type-Options`, `X-Frame-Options DENY`, `Referrer-Policy`, `Permissions-Policy`, CSP (`unsafe-inline`; `unsafe-eval` เฉพาะ dev), HSTS `max-age=31536000; includeSubDomains`.
- `lib/db.ts`: ใช้ `POSTGRES_URL|DATABASE_URL`, parse `sslmode`, ตั้ง `ssl={rejectUnauthorized:true}` เมื่อไม่ใช่ disable, ไม่มี fallback localhost.
- `proxy.ts` ใส่ security headers ซ้ำฝั่ง response.

**ช่องว่าง/ความเสี่ยง:**
- CSP ยังมี `'unsafe-inline'`.
- `sslmode=disable` ยังถูกยอมโดยโค้ดถ้า URL ระบุ (ควรบังคับห้ามใน prod policy).
- proxy rate limit เป็น memory ต่อ process (ไม่กระจายข้าม instance).

### A03 Software Supply Chain Failures
**ต้องตรวจ:**
- `npm audit` (รวม/แยก prod), lockfile, การอัปเดต dep สำคัญ (`next`, `jose`, `pg`), CI scan.
- ห้ามเพิ่ม dependency ใหม่โดยไม่จำเป็น (โดยเฉพาะ auth/crypto).

**หลักฐานรอบนี้:**
- ไม่ได้รัน `npm audit` ในรอบตรวจนี้; เอกสาร security review เก่าระบุเคย 0 vulnerabilities (คนละรอบ).
- โค้ด OAuth ใช้ `jose` + `fetch` (ไม่เพิ่ม SDK OAuth ใหม่) — สอดคล้องแนวทางลด supply chain.

**ช่องว่าง:** ขาดหลักฐาน scan ต่อเนื่อง/ล่าสุด.

### A04 Cryptographic Failures
**ต้องตรวจ:**
- password hash (bcrypt/argon2), JWT signing algorithm/secret strength.
- ห้ามเก็บ/ส่ง secret/token/TOTP secret ใน response/log.
- TLS DB, session cookie flags.

**หลักฐานโค้ดปัจจุบัน:**
- `lib/jwt.ts`: `jose` HS256, บังคับ `NEXTAUTH_SECRET|AUTH_SECRET`, prod บังคับความยาว >= 32.
- Session token เก็บใน cookie โดย `lib/session.ts` (ต้องตรวจ flags ในไฟล์นี้ทุกครั้งก่อนปล่อย).
- `lib/audit-log.ts` redact ก่อนเขียน log; `lib/alerts/redact.ts` ใช้กับ alert.
- Google ID token verify ผ่าน `jose` JWKS + ตรวจ `aud/iss/exp/nonce/email_verified` (`lib/google-oauth.ts`).

**ช่องว่าง/ความเสี่ยง:**
- ประเด็น legacy `totp_secret` plaintext/cross-app format mismatch เคยถูกรายงานในเอกสารเดิม; ต้องยืนยันโค้ดปัจจุบันก่อนปิด.
- ต้องไม่ log/คืน license key, Google token, Telegram token.

### A05 Injection
**ต้องตรวจ:**
- SQL ทุกจุดต้อง parameterized (`$n`) ไม่มี string interpolation จาก input.
- ไม่มี `dangerouslySetInnerHTML`, eval, shell exec จาก input.
- input validation ด้วย schema (`zod`) ก่อนใช้.

**หลักฐานโค้ดปัจจุบัน:**
- License routes ใช้ Zod schema (`CoreIssueLicenseSchema`, `CoreRenewLicenseSchema`, `CoreRevokeLicenseSchema`).
- Query DB ใช้ `pg` parameterized ในไฟล์ที่ตรวจ (`lib/db.ts`, routes, audit-log helper).
- ไม่พบหลักฐาน unsafe HTML render ในจุดที่ตรวจรอบนี้.

**ช่องว่าง:** ต้องสแกนทั้ง repo เป็นรอบทางการ (grep + review จุด dynamic SQL).

### A06 Insecure Design
**ต้องตรวจ:**
- action สำคัญต้องมี human confirmation + step-up + audit trail.
- boundary ชัด: MBA เป็น license authority, Google login ไม่ auto-provision.
- fail-safe/fail-closed ถูกต้องตามบริบท.

**หลักฐานโค้ดปัจจุบัน:**
- License issue/renew/revoke: requirePermission + step-up + Zod + บันทึก audit note (`confirmed_by/at/via`) + ส่งผลลัพธ์.
- Google callback: ตรวจ state/nonce/JWKS/email_verified; จับคู่ user เดิมเท่านั้น; ปฏิเสธถ้าไม่ใช่ admin/superadmin active.
- Alert/test alert: confirm checkbox, rate limit, superadminOnly, step-up.

**ช่องว่าง/ความเสี่ยง:**
- Password login ยังเปิด (ตามคำตัดสินเจ้าของ) ทำให้มีช่องทาง auth แบบรหัสผ่านอยู่ควบคู่.
- Drift เรื่อง step-up mechanism (TOTP vs Google) เป็น design/control drift ที่ต้องตัดสินให้ชัด.

### A07 Identification and Authentication Failures
**ต้องตรวจ:**
- login rate limit, generic error, bcrypt.
- session อายุ/เพิกถอน/rotation.
- Google OAuth state/nonce/PKCE/redirect allowlist.
- step-up freshness window.

**หลักฐานโค้ดปัจจุบัน:**
- `proxy.ts` rate limit 120 req/min/IP (memory) + special handling `/api/license/verify`.
- `lib/api-auth.ts` `requireGoogleStepUp` window 10 นาที (`GOOGLE_STEPUP_WINDOW_SEC = 10*60`).
- `lib/api-auth.ts` `requireTotpStepUp` ต้อง enroll TOTP และต้องมี `stepupExp` ไม่หมดอายุ.
- `lib/jwt.ts` session 1 วัน, alg HS256 only.
- Google callback มี cookie state, rate limit, verify ID token, reject invalid/duplicate/non-allowed.

**ช่องว่าง/ความเสี่ยง:**
- ไม่มีการ revoke session ฝั่ง proxy ด้วย DB state (มี check ใน `loadAuthUser` สำหรับ API path ที่เรียก helper).
- Password login ยังเปิด.
- ต้องยืนยัน TOTP enroll/verify flow ปัจจุบันปลอดภัยและสอดคล้อง UX จริง (มีการเปลี่ยนหลัง commit 503f9a7).

### A08 Software or Data Integrity Failures
**ต้องตรวจ:**
- audit trail สำหรับ action สำคัญ.
- การเปลี่ยน config/secret ไม่ผ่าน code path ที่ไม่ตรวจสอบ.
- ข้อมูลนำเข้าจากภายนอก (Google/OAuth) ต้อง verify ลายเซ็น/claim.

**หลักฐานโค้ดปัจจุบัน:**
- `subscription_events` ถูกเขียนใน flow license; revoke มี pattern พิเศษ (ดู code/service).
- `lib/audit-log.ts` เขียน `mba_audit_log` แบบ best-effort fail-open (ไม่ block ธุรกรรมหลัก) พร้อม redact.
- Google ID token verify ด้วย JWKS (`jose`).

**ช่องว่าง/ความเสี่ยง:**
- 4ก INSERT `mba_audit_log` อาจ fail บน prod ถ้า DB role ไม่มีสิทธิ์ (โค้ด fail-open) — ต้องมีหลักฐานตรวจสิทธิ์/ผลจริง.
- revoke audit/event ordering เคยเป็นข้อสังเกต (นอก transaction) — ต้องยืนยันพฤติกรรมปัจจุบันใน `license-service.ts`.

### A09 Security Logging and Alerting Failures
**ต้องตรวจ:**
- มี log/audit สำหรับ login สำเร็จ/ล้มเหลว, license actions, alert test.
- log ต้องไม่ leak secret/PII เกินจำเป็น.
- alert มี cooldown/dedupe/rate limit และ fail-safe.

**หลักฐานโค้ดปัจจุบัน:**
- `lib/alerts/*` redact + cooldown/dedup + timeout/retry เฉพาะกรณีปลอดภัย.
- Console alert test มี rate limit, confirm, superadminOnly, step-up.
- Google callback/test alert เขียน `mba_audit_log` ผ่าน `writeMbaAuditLog`.

**ช่องว่าง/ความเสี่ยง:**
- ยังไม่ครอบคลุมทุกเหตุการณ์ (เช่น issue/renew/revoke อาจมีแค่ `subscription_events` ไม่ใช่ `mba_audit_log` ทุกกรณี).
- in-memory cooldown/dedupe ไม่แชร์ข้าม instance.
- ไม่มี centralized monitoring/SIEM evidence.

### A10 Mishandling of Exceptional Conditions
**ต้องตรวจ:**
- fail-closed สำหรับ authz/authn; fail-open เฉพาะจุดที่ยอมรับได้และต้องมี alert/log.
- error message ไม่ leak stack/SQL/secret.
- timeout/retry/cooldown มีขอบเขต.

**หลักฐานโค้ดปัจจุบัน:**
- `requirePermission`/`requireTotpStepUp`/`requireGoogleStepUp` fail-closed เมื่อไม่มีสิทธิ์/session.
- `writeMbaAuditLog` fail-open แต่ log sanitized error.
- alert send มี timeout 4s, retry จำกัด, ไม่ throw ออกนอก flow.

**ช่องว่าง/ความเสี่ยง:**
- proxy rate limit store เป็น memory (รีเซ็ตเมื่อ process ใหม่) — พฤติกรรมภายใต้ restart/scale ต้องเข้าใจ.
- บาง flow ขึ้นกับ env; ถ้า env ไม่พร้อมต้องตอบแบบปลอดภัยและไม่ leak config.

## 3) Checklist ขั้นต่ำก่อนปิดงาน security-sensitive
1. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` ผ่าน (Dev).
2. ตรวจ route ใหม่/ที่แก้ทุกตัวว่ามี `requirePermission` + guard ที่เหมาะสม.
3. ตรวจว่า response/log ไม่มี secret, token, password hash, TOTP secret, license key.
4. ตรวจ mutation ว่ามี CSRF/origin guard และ rate limit ตามความเสี่ยง.
5. UAT จริง (MODE TEST UX/UI) ครบ 4 ข้อ + screenshot ก่อน/หลัง.
6. อัปเดตเอกสารต้นทาง (สถานะ/วันที่/commit hash/ไฟล์ที่แก้/Drift).
7. ถ้าพบ drift โค้ด vs เอกสาร ให้รายงาน Drift Report ก่อนสรุป.

## 4) รูปแบบรายงานผลตรวจ (บังคับ)
```md
## Security Audit Result (MBA)
- วันที่/เวลา:
- โหมด: ตรวจจากโค้ด / UI จริง / API probe
- Commit/HEAD:
- Scope:

### Findings
| ID | OWASP | Severity | ไฟล์/บรรทัด | หลักฐาน | ความเสี่ยง | แนะนำ | สถานะ |

### Drift Report (Code vs Doc)
- ...

### ข้อสรุป
- Dev Complete (รอ UAT) / ไม่ผ่าน / ผ่าน (เฉพาะเมื่อ UAT ครบ)
```
