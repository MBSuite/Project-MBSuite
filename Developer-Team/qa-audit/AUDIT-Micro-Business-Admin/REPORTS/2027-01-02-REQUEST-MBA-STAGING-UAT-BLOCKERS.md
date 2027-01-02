# Request to MBA — Staging UAT blockers (2027-01-02)

## Context
- Online staging smoke UAT run by MBSuite-UAT-TESTER on 2027-01-02 (authorized by user; URLs confirmed in chat, not stored in repo).
- Main run report: `MBSuite-UAT-TESTER/reports/2027-01-02-ONLINE-STAGING-SMOKE.md`
- Evidence: `MBSuite-UAT-TESTER/evidence/2027-01-02-online/`

## Blockers requiring MBA/staging action

### 1) MBSuite.Dev staging access blocked by Vercel SSO
- `[STAGING_DEV_URL]` redirects to Vercel SSO login; tester cannot access without authorized Vercel access.
- Request: provide accessible staging URL for MBSuite.Dev (or grant authorized access path) so UAT can run.

### 2) TEST-DATA-MASTER accounts not usable on staging (most module apps)
- Using synthetic accounts from `Project-MBSuite/TEST-DATA-MASTER.md` (same group confirmed by user), login failed on staging for: FNB, Retail, Service, Rental, Pharmacy.
- Observed symptoms (redacted):
  - Pharmacy: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" (invalid credentials)
  - FNB / Service: message requires shop code on every login, but FNB login form shows no shop-code field (contract/UI mismatch)
  - Rental/Retail: remained on login screen after submit
- Login succeeded on: Admin (superadmin), Suite (superadmin), Hotel (owner + shop code).
- Request: confirm/seed TEST-DATA-MASTER accounts on staging for all 9 apps (including correct shop codes/portal roles), or provide authorized staging test credentials (outside repo). Confirm login contract per app (shopCode/portal required fields).

### 3) FNB login form/contract mismatch
- `[STAGING_FNB_URL]/login` shows email/password only; after submit system responds with "ต้องใส่รหัสร้านทุกครั้ง..." but no shop-code input is available.
- Request: align login UI/contract and confirm intended owner/staff login flow.

## Needed to close online DoD
After blockers are cleared, rerun on staging: happy + >=2 unhappy cases per core flow, keyboard/focus, responsive 1440x900 + 375x812, LCP/CLS/INP, and record evidence/issues in dated files.
