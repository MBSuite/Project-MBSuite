# NEMOTRON-002 — CORE-002 Spec Claim Check (EN)

Repo: `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite`
Specs checked: `Developer-Team/specs/CORE-002/requirements.md`, `Developer-Team/specs/CORE-002/design.md`
Rule: every path:line claim opened in the real file; verified = exists and matches, wrong = exists but differs, not found = missing file or line.

| claim (file:line) | actual content (1 line) | status |
|---|---|---|
| req L4 `lib/license.ts:52` — hmacSignature(), verifyLicenseKey(), getSigningSalt() | line 52 = `function hmacSignature(...)`; verifyLicenseKey() at line 145; getSigningSalt() at line 38 | WRONG |
| req L4 `.env.example:126` | line 126 = `LICENSE_SALT=your_random_salt_base64` | VERIFIED |
| req L4 `docs/LICENSE_STANDARD.md:N1` | line 27 table row `| N1 |` (N1 is a table label, not a line number) | VERIFIED |
| req L4 `tests/license-authority.test.mjs` | file exists | VERIFIED |
| req L12 `lib/license.ts` must have `verifyLicenseKeyV2()` | not found in file (grep exit 1) | NOT FOUND |
| req L13 `verifyLicenseKey()` must still work | line 145: `export function verifyLicenseKey(key: string, salt: string)` | VERIFIED |
| req L25 `scripts/guard-no-license-signing.mjs` | file exists | VERIFIED |
| req L26 `lib/license.ts:38` `getSigningSalt()` must be deleted after 2c | line 38: `function getSigningSalt(): string {` (exists; deletion is post-2c) | VERIFIED |
| req L27 `tests/license-authority.test.mjs` | file exists | VERIFIED |
| req L56 `docs/LICENSE_STANDARD.md:N1` | line 27 table row `| N1 |` | VERIFIED |
| req L57 `EXECUTION-ORDER-2026-12-11.md` | file exists at `Developer-Team/EXECUTION-ORDER-2026-12-11.md` | VERIFIED |
| req L59 `TASK-CORE-002-asymmetric-license-signing.md:4` | file not found anywhere in repo | NOT FOUND |
| req L67 `tests/license-authority.test.mjs` | file exists | VERIFIED |
| des L4 `lib/license.ts:1-269` | file exists but has 213 lines, not 269 | WRONG |
| des L4 `tests/license-authority.test.mjs` | file exists | VERIFIED |
| des L4 `scripts/guard-no-license-signing.mjs` | file exists | VERIFIED |
| des L4 `docs/LICENSE_STANDARD.md` | file exists | VERIFIED |
| des L14 `lib/license.ts:1-269` `verifyLicenseKeyV2()` | not found in file | NOT FOUND |
| des L15 `lib/license.ts:1-269` `verifyLicenseKey(key: string, salt: string)` | line 145 matches | VERIFIED |
| des L16 `lib/license.ts:1-269` `parseLicenseKey(key: string)` | line 72: `export function parseLicenseKey(key: string): LicensePayload | null` | VERIFIED |
| des L17 `lib/license.ts:1-269` `requireActiveLicense()` | line 195: `export function requireActiveLicense(): LicensePayload` | VERIFIED |
| des L18 `lib/license.ts:1-269` `verifyConfiguredLicense()` | line 184: `export function verifyConfiguredLicense(): LicenseVerifyResult` | VERIFIED |
| des L24 `lib/license-utils.ts` | file not found (new file to be created) | NOT FOUND |
| des L74 `scripts/guard-no-license-signing.mjs` | file exists | VERIFIED |
| des L75 `lib/license.ts` — no `getSigningSalt()` after 2c | line 38 has `getSigningSalt()` (pre-2c state; removal is post-2c) | VERIFIED |
| des L76 `.env.example` — no `LICENSE_SALT` after 2c | line 126 has `LICENSE_SALT=...` (pre-2c state; removal is post-2c) | VERIFIED |

Count: 20 verified, 2 wrong, 4 not found. Total claims checked: 26.

No opinions, no fixes, no files modified.
