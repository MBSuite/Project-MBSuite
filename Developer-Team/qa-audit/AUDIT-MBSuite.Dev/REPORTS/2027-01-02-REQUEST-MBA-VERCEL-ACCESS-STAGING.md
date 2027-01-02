# Request to MBA — MBSuite.Dev staging access blocked (2027-01-02)

## Blocker
- Confirmed staging URL for MBSuite.Dev (`[STAGING_DEV_URL]`, provided by user in chat; not stored in repo) redirects to **Vercel SSO login** (`vercel.com/login?...sso-api...`).
- UAT automation and tester browser cannot pass this gate without authorized Vercel credentials/SSO. CAPTCHA/SSO must not be bypassed per UAT policy.
- Evidence: `MBSuite-UAT-TESTER/evidence/2027-01-02-online/dev-landing-desktop.png`, `online-smoke.json` (landing final URL = Vercel login).

## Requested from MBA / platform owner
1. Provide a UAT-accessible staging URL for MBSuite.Dev that is not behind Vercel Deployment Protection/SSO, **or**
2. Add the UAT tester account/email to the Vercel team / bypass allowlist for the preview/staging deployment, **or**
3. Provide an approved authenticated access method (outside the repo).

## Impact
- MBSuite.Dev could not be included in online DoD: no landing, navigation, form, a11y, CWV, or financial-flow checks on staging. Local UAT for MBSuite.Dev was completed separately on 2027-01-02.

## Related
- Cross-app staging blockers (test-data seed/login contract for FNB, Retail, Service, Rental, Pharmacy): see `AUDIT-Micro-Business-Admin/REPORTS/2027-01-02-REQUEST-MBA-STAGING-UAT-BLOCKERS.md`.
- Online run summary: `MBSuite-UAT-TESTER/reports/2027-01-02-ONLINE-DOD-FINAL-STATUS.md`.
