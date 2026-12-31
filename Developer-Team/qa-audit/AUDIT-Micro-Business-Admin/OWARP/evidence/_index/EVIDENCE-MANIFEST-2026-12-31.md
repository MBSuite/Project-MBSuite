# Evidence Manifest (OWASP Top 10:2025) — 2026-12-31

> สถานะ: index กลาง (append-only). ห้ามลบรูป/ไฟล์หลักฐานใน `OWARP/evidence/`.

## A01 Broken Access Control (`A01-Broken-Access-Control/`)
- 2026-12-30_deployed_A01_console-test-alert-disabled.png — console test alert ถูกปิด/guarded
- 2026-12-30_deployed_A01_console-test-alert-google-stepup-required.png — ต้อง Google step-up ก่อนส่ง alert test
- 2026-12-30_deployed_A01_console-admin-role-disabled-test-button.png — admin role ไม่มีสิทธิ์ส่ง test alert
- 2026-12-30_deployed_A01_issue-page-google-stepup-gate.png — gate หน้าออก license (deployed รอบก่อน T1 UI copy)
- 2026-12-30_deployed_A01_revoke-dialog-google-stepup-gate.png — gate revoke dialog
- 2026-12-30_deployed_A01_issue-stepup-copy-fixed.png — copy step-up ชัดเจน
- 2026-12-30_deployed_A01_revoke-dialog-copy-consistent.png — copy revoke สอดคล้อง
- 2026-12-30_deployed_A01_revoke-dialog-ready-with-stepup-window.png — revoke พร้อม step-up window
- 2026-12-30_local_A01_issue-totp-not-enrolled-blocked-link.png — local T1: ไม่ได้ตั้ง TOTP แล้วถูกบล็อกพร้อมลิงก์ไปตั้งค่า
- 2026-12-30_deployed_A01_admin-dashboard-superadmin.png — บริบท session superadmin
- 2026-12-30_local_A01_responsive-360-issue.png / 768 — responsive issue page
- เอกสาร probe: `../A01-A07-access-control-auth-2026-12-31.md` (unauth API probe + header/redirect evidence)

## A02 Security Misconfiguration (`A02-Security-Misconfiguration/`)
- (ยังไม่มี screenshot) หลักฐานเบื้องต้น: header probe ใน `../A01-A07-access-control-auth-2026-12-31.md` (CSP/HSTS/referrer/permissions/cache-control/no-store, 307 redirect)
- TODO: deployed config checklist (owner ยืนยันแบบไม่เปิดเผย secret)

## A03 Supply Chain (`A03-Supply-Chain/`)
- (ยังไม่มี) TODO: npm audit/SCA result (L2-4.1)

## A04 Cryptographic Failures (`A04-Cryptographic-Failures/`)
- (ยังไม่มี screenshot) หลักฐานโค้ด: TOTP secret AES-256-GCM `v1:` + plaintext fallback (`lib/totp.ts`) — ดู A01/A07 report

## A05 Injection (`A05-Injection/`)
- (ยังไม่มี) TODO: validation/query review + negative tests

## A06 Insecure Design (`A06-Insecure-Design/`)
- (ยังไม่มี) TODO: threat model / recovery policy / approval decision

## A07 Authentication Failures (`A07-Authentication-Failures/`)
- 2026-12-30_local_A07_login-page.png — หน้า login
- 2026-12-30_deployed_A07_google-oauth-redirect.png — redirect ไป Google OAuth
- 2026-12-30_deployed_A07_google-login-callback-success.png — callback/login สำเร็จ
- 2026-12-30_deployed_A07_google-login-success-dashboard.png — เข้า dashboard หลัง login
- 2026-12-30_local_A07_totp-security-unauthorized-ux-issue.png — ก่อนแก้ UX 401
- 2026-12-30_local_A07_totp-inpage-401-friendly.png — หลังแก้ UX 401 (friendly)
- 2026-12-30_local_A07_issue-totp-stepup-block.png — block เมื่อไม่มี step-up/TOTP
- 2026-12-30_local_A07_issue-totp-not-enrolled-blocked-link.png — block + link ตั้งค่า TOTP
- 2026-12-30_local_A07_totp-disabled-cleanup.png — cleanup/disable state
- 2026-12-30_local_A07_issue-before-submit-stepup-ok.png — step-up พร้อมก่อน submit
- 2026-12-30_local_A07_issue-ui-fullflow-success-redacted.png — flow สำเร็จ (redacted)
- 2026-12-30_local_A07_responsive-360/768-login/security.png — responsive checks

## A08 Software or Data Integrity Failures (`A08-Integrity-Failures/`)
- 2026-12-30_deployed_A08_issue-e2e-success-list.png — issue สำเร็จ (e2e)
- 2026-12-30_deployed_A08_revoke-e2e-success-list.png — revoke สำเร็จ (e2e)
- หลักฐาน audit-log เหตุการณ์อยู่ใน A09

## A09 Security Logging & Alerting Failures (`A09-Logging-Alerting/`)
- 2026-12-30_local_A09_console-overview.png
- 2026-12-30_deployed_A09_console-superadmin-overview.png
- 2026-12-30_deployed_A09_console-test-alert-success.png
- 2026-12-30_deployed_A09_console-stepup-card-updated.png
- 2026-12-30_deployed_A09_console-audit-system-filter.png
- 2026-12-30_deployed_A09_audit-log-e2e-google-issue-revoke.png
- 2026-12-30_deployed_A09_console-telegram-configured-recheck.png

## A10 Mishandling of Exceptional Conditions (`A10-Exceptional-Conditions/`)
- (ยังไม่มี) TODO: error/fail-safe test cases (DB down/env missing/invalid input)

## Addendum 2026-12-31 (L2-1.6 MCP auth model)
- A01/A07 evidence doc: `../../A01-A07-mcp-auth-model-2026-12-31.md`
- Code change committed local: `0635403` (`00-PRODUCTS/Micro-Business-Admin/app/api/mcp/route.ts`, `tests/mcp-content-type.test.mts`) ยังไม่ push/deploy
- Test evidence: `npx tsx --test tests/mcp-roll-dice.test.mts tests/mcp-admin-tools.test.mts` => PASS 29/FAIL 0
- Addendum test: `00-PRODUCTS/Micro-Business-Admin/tests/mcp-content-type.test.mts` (PASS รวม MCP suite 31/0) + probe note `../../A01-A07-mcp-local-probe-2026-12-31.md`
