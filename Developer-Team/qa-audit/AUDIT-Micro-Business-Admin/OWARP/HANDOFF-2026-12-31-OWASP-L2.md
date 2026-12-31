# HANDOFF — MBA OWASP Level 2 (A01/A07 focus) — 2026-12-31

## Scope / Mode
- งานอยู่ใต้ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/` + โค้ด MBA repo `00-PRODUCTS/Micro-Business-Admin`
- ทำตาม 2 MODE (DEV CODE+LOGIC / TEST UX/UI) โดยสลับเมื่อพบบั๊ก
- ไม่มี push/deploy/login Vercel/แก้ Vercel secrets
- DB writes ที่ทำในรอบนี้ได้รับ owner อนุมัติ + TOTP ครั้งเดียวทุกครั้ง (ไม่บันทึก TOTP/secret/license key/connection string)

## Local commits (MBA repo, ไม่ push)
- `0635403` harden(mcp): reject non-json content type for mcp requests
- `999de36` feat(admin): add admin profile page
- `dadd417` fix(profile): load admin profile without missing password_hash column
- `d8396cf` feat(admin): allow admins to change own password
- `cc5c6ca` feat(security): add passkey registration and login support
- `ba0e9b6` feat(security): show totp enrollment qr code
- `4201fb8` fix(build): sync pnpm lockfile for qrcode dependency
- `f1b4322` feat(audit): log auth and admin mutation events
- `d6e2be4` fix(users): restore parameter placeholder in user update query
- `b7108e5` fix(admin): enforce DB user-status guard in admin layout
- `6ab105f` fix(admin): opt admin layout out of prerender for auth guard

## สิ่งที่ปิดแล้ว (มีหลักฐาน)

### A01/A07 (access control + auth)
- MCP content-type hardening: `/api/mcp` รับเฉพาะ JSON (`415 MCP_UNSUPPORTED_MEDIA_TYPE`), tests ผ่าน (`tests/mcp-content-type.test.mts`) — commit `0635403`
- CSRF/origin negative: wrong/missing Origin = `403 CSRF_ORIGIN_MISMATCH`; valid-origin + step-up ผ่านถึง validation/mutation ตามเคส
- TOTP step-up guard: ไม่มี step-up = `403 STEPUP_REQUIRED`; มี step-up + TOTP ถูกต้อง = ผ่าน; license issue→verify→revoke สำเร็จจริงบน temp company (redacted, ไม่บันทึก license key)
- Google step-up guard (console alert): ไม่มี Google step-up = `403 GOOGLE_STEPUP_REQUIRED` พร้อมข้อความไทยใน UI
- Google step-up happy path (console alert): owner login Google + กดยืนยันส่งทดสอบใน Console UI แล้ว UI แสดง “ส่งข้อความทดสอบไปยัง Telegram เรียบร้อยแล้ว” (Telegram ส่งจริงตาม owner อนุมัติ) และ `mba_audit_log` มี `alert.test` status `done` (2026-12-31 17:34:30+00 UTC)
- L2-1.4 invalidated/disabled/revoked session:
  - เดิม: API 401 แต่ admin page shell ยัง 200 (proxy JWT-only) = residual risk
  - Fix: `app/admin/layout.tsx` server-side guard (verify JWT + `loadAuthUser` + role/status) redirect `/` เมื่อ invalid (`b7108e5` + `6ab105f`)
  - UAT local (temp admin user, DB write อนุมัติ+TOTP): baseline API=200/page=200; Disabled => API 401 + `/admin/console` 307 `/`; Revoked => API 401 + `/admin/licenses` 307 `/`; temp user cleanup แล้ว

### A08/A09 (logging/alerting)
- ยืนยัน read-only: runtime DB role (`neondb_owner`) INSERT `mba_audit_log` ได้; table มีข้อมูลจริง
- เพิ่ม audit log ในโค้ด (`f1b4322`): `auth.login.success/failed`, `auth.logout`, `totp.stepup.success`, `license.issue/renew/revoke`, `admin.user.create/update/delete`
- Observed ใน `mba_audit_log` หลัง UAT จริง: `auth.login.failed/success`, `auth.logout`, `admin.user.create/update/delete`, `totp.stepup.success/failed`, `license.issue/revoke`, `alert.test` (count-only evidence)

### A03 (supply chain)
- `npm audit --omit=dev` = 0 vuln
- `npm audit` = 1 critical dev-chain (`cross-spawn`) — ไม่ใช่ prod runtime
- Decision (owner 2026-12-31): รับความเสี่ยงชั่วคราว, ไม่ `npm audit fix --force` ตอนนี้, refresh/override ตอน toolchain รอบถัดไป

### A02/A04/A05/A10 (partial evidence)
- TOTP secret format read-only check: `v1:`=1, non-v1=0, enabled=1 (ไม่แสดงค่า)
- Security headers/CSP/HSTS/cookie flags มีหลักฐานจาก code (`proxy.ts`, `next.config.ts`, `lib/cookies.ts`)
- Error paths ที่ทดสอบไม่ leak stack/SQL/secret (CSRF/step-up/unauth cases)

## หลักฐานสำคัญ
- แผน/สถานะ: `OWARP/LEVEL2-READINESS-PLAN-2026-12-31.md`
- Test matrix: `OWARP/A01-A07-test-matrix-executable-2026-12-31.md`
- ผลทดสอบ: `OWARP/A01-A07-test-results-2026-12-31-local-negative.md`
- MCP auth model: `OWARP/A01-A07-mcp-auth-model-2026-12-31.md`
- Audit event matrix: `OWARP/A08-A09-audit-event-matrix-2026-12-31.md`
- A02/A08/A09/A10 snapshot: `OWARP/A02-A08-A09-A10-evidence-2026-12-31.md`
- A03 scan: `OWARP/A03-dependency-scan-2026-12-31.md`
- Screenshots UAT: `screenshots/2026-12-31-mcp-uat/` (รวม 18-34)
- Evidence index: `OWARP/evidence/_index/EVIDENCE-MANIFEST-2026-12-31.md`

## Decisions ที่บันทึกแล้ว (owner 2026-12-31)
- CSRF compare: คง `origin.host === request.nextUrl.host` (single-origin, ผ่าน negative tests); hardening ภายหลังค่อยพิจารณา full-origin compare
- Password login transitional: คง password login เป็น fallback กู้คืนแอดมินชั่วคราว; ยังบังคับ Google login + TOTP/step-up สำหรับ action สำคัญ; ปิดเมื่อ Google-only เสถียร + มี runbook กู้คืนที่ยืนยันแล้ว
- A03 cross-spawn dev-chain: accept ชั่วคราว (dev-only)

## งานค้าง (ต้องทำต่อ)
1. **L2-3.1 Deployed config checklist (owner action):** ยืนยันค่าจริงบน Vercel/production (security headers/cookies/env presence/Google redirect URI/Telegram alert config) — ห้าม login Vercel/ดู secret โดยไม่มีคำสั่ง+TOTP
2. **L2-1.1 SAFE-PROD probes ที่เหลือ:** รันเฉพาะ read-only/unauth probes ที่ตกลงใน matrix (no mutation, no credential)
3. **L2-1.2 Role matrix (admin vs superadmin):** ต้องมี 2 บทบาทบน local/staging; ทดสอบ read endpoints และ admin-only actions
4. **L2-2.3 Console audit viewer leak review:** ตรวจเพิ่มว่า viewer ไม่แสดง license key/secret/TOTP/PII เกินจำเป็น (มีหลักฐานเบื้องต้นจาก UI แล้ว แต่ยังไม่ใช่รีวิวครบทุก event type)
5. **A03 remediation (optional):** ถ้าตัดสินใจแก้ dev-chain ให้ทำแบบจำกัดขอบเขต + ทดสอบ lint/build หลังอัปเกรด
6. **Fail-open audit log decision:** `lib/audit-log.ts` ยัง fail-open; ต้องตัดสินใจว่าจะคง fail-open+alerting หรือ fail-closed สำหรับ critical paths
7. **Production verification หลัง deploy:** ยืนยัน L2-1.4 layout guard และ alert/step-up flows บน production

## ข้อควรระวัง
- ห้ามรายงาน “ผ่าน OWASP ครบ/Level 3” จากหลักฐานนี้ — เป็น progress ไป Level 2
- TOTP/Google step-up มีผลข้างเคียง (ใช้ครั้งเดียว/ส่ง Telegram จริง) ต้องขออนุมัติก่อนทุกครั้ง
- `admin` layout ตอนนี้เป็น `instant = false` เพราะต้องอ่าน cookie+DB ทุก request (ถูกต้องสำหรับ auth guard)
- ข้อมูลทั้งหมดเป็น test data 100% แต่ห้ามทำลายหลักฐานที่งานอื่นอ้างอิง
