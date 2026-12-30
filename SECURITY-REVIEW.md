# MBSuite Security Review

**Review date:** 2026-12-27
**Review type:** Read-only static source/config review
**Repository:** MBSuite

## 2026-12-30 local 2FA/TOTP block

**Status:** BLOCKED — TOTP replay/race verification is not closed.

Local disposable-harness testing found that a valid TOTP code can be accepted by 15 concurrent verification requests sharing the same pending token (`200:15`). Recovery-code replay is protected: 15 concurrent recovery requests returned `200:1, 401:14`, and replay returned `401`.

`app/api/auth/2fa/verify-login/route.ts` verifies TOTP by calling `verifyTotp(secret, code)` without consuming a server-side TOTP step or nonce. Until the implementation is changed and retested, or the owner explicitly accepts a documented replay risk, 2FA/TOTP must remain a blocker for reporting full pentest completion.

Evidence: `Developer-Team/dev-queue/qa-2026-12-30/security-evidence/2fa-recovery-totp-race.txt`

## Executive summary

The review inventoried the product modules, performed broad targeted searches over `00-PRODUCTS/`, and deeply read the files listed below. The review identified one confirmed tenant-association issue and one high-risk bridge configuration path. Both findings have been addressed in the current worktree; the original review remains broad static coverage, not a line-by-line review of every source file or a runtime penetration test.

## Findings

### 1. LINE support webhook associates events with the first company

- **Severity:** Medium
- **Confidence:** 9/10
- **Status:** [DONE] Fixed on 2026-12-27; targeted regression tests added.
- **Original location:** `00-PRODUCTS/Micro-Business-Suite/app/api/support/line/webhook/route.ts:36-42,178-184` (reviewed revision)
- **Original evidence:** `resolveCompanyId()` selected the first company. The webhook now resolves the signed `destination` to exactly one active `support_channels` mapping and rejects missing, inactive, or ambiguous mappings.
- **Original precondition and impact:** When a valid configured LINE webhook received events for a destination not belonging to the lowest-ID company, support messages and LINE thread IDs could be stored under the wrong tenant.
- **Remediation:** Added fail-closed channel resolution and focused tests for valid, missing, duplicate, disabled, and malformed mappings.

### 2. Legacy shared-token bridge mode can trust `company_id` from the request

- **Severity:** High, conditional on deployed configuration and token access
- **Confidence:** 8/10
- **Status:** [DONE] Fixed on 2026-12-27; focused regression tests added.
- **Original location:** `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts:59-87` (reviewed revision)
- **Original evidence:** The route accepted body-supplied `company_id` when `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true`; the checked-in example enabled the flag.
- **Original precondition and impact:** If a deployed instance enabled the flag and a caller obtained the shared bridge token, that caller could attribute bridge events to a caller-selected company, potentially causing cross-tenant accounting attribution.
- **Remediation:** Removed the opt-in flag and body-selected tenant fallback. Bridge sync now requires a per-company credential or a mapped token; mismatched body company IDs are rejected.
- **Remaining verification:** Deployed environment settings were not inspected. The removed flag is no longer read by code.

## Remediation validation

Validation run on 2026-12-27:

- `node --test tests/bridge-sec-02.test.mjs` — 5 passed.
- `pnpm exec tsx --test tests/support-line.test.ts` — 19 passed, including the new tenant-mapping cases.
- `pnpm typecheck` — passed.
- `pnpm exec eslint app/api/support/line/webhook/route.ts app/api/bridge/sync/route.ts lib/support-line-routing.ts tests/support-line.test.ts tests/bridge-sec-02.test.mjs lib/bridge-auth.mjs` — passed.

These are local tests and static checks. No database or production environment was accessed. The LINE webhook now requires a pre-provisioned unique active mapping; production availability depends on that mapping existing.

## Remediation record

- **Date:** 2026-12-27
- **Local Core commit:** `e12b161`
- **Files changed in that commit:**
  - `00-PRODUCTS/Micro-Business-Suite/.env.example`
  - `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts`
  - `00-PRODUCTS/Micro-Business-Suite/app/api/support/line/webhook/route.ts`
  - `00-PRODUCTS/Micro-Business-Suite/docs/CORE-POLICY-INVENTORY-2026-12-25.md`
  - `00-PRODUCTS/Micro-Business-Suite/docs/DECISIONS.md`
  - `00-PRODUCTS/Micro-Business-Suite/docs/SUPPORT_CHANNELS.md`
  - `00-PRODUCTS/Micro-Business-Suite/lib/bridge-auth.mjs`
  - `00-PRODUCTS/Micro-Business-Suite/lib/support-line-routing.ts`
  - `00-PRODUCTS/Micro-Business-Suite/tests/bridge-sec-02.test.mjs`
  - `00-PRODUCTS/Micro-Business-Suite/tests/support-line.test.ts`

## Configuration/documentation drift

The original review found that `.env.example` enabled a legacy body-selected tenant mode despite code comments describing it as disabled by default. The flag and runtime path have now been removed. Older audit, planning, and archived documents may still mention the former migration setting.

## Coverage and evidence

### Modules inventoried

- `Micro-Business-Suite` (Core)
- `Micro-Business-Admin`
- `Micro-Business-FNB`
- `Micro-Business-Hotel`
- `Micro-Business-Pharmacy`
- `Micro-Business-Rental`
- `Micro-Business-Retail`
- `Micro-Business-Service`
- `Micro-Business-Contracts`
- `MBSuite.Dev`

### Broad static searches

The review reported scanning 1,652 source/config files under `00-PRODUCTS/` and identifying 353 API route files. Targeted searches covered:

- `eval`, `new Function`, process execution, and unsafe HTML sinks
- Environment variables and secret/token/key/webhook configuration references
- SQL concatenation and raw-query patterns
- Fetch/URL construction and redirects
- Upload, file, and path handling
- Bridge identity, legacy shared-token logic, session secrets, cookies, and auth helpers
- Package manifests/lockfiles and Docker/Next configuration inventory

The exact per-file list of broad-search matches was not retained in the review output. Broad-search coverage must not be interpreted as every file being opened and read in full.

### Files deeply read

**Core**

- `00-PRODUCTS/Micro-Business-Suite/lib/bridge-auth.mjs`
- `00-PRODUCTS/Micro-Business-Suite/lib/bridge-apply.ts`
- `00-PRODUCTS/Micro-Business-Suite/lib/bridge-credentials.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/proxy.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/invoices/preview/[id]/page.tsx`
- `00-PRODUCTS/Micro-Business-Suite/app/invoices/wht50/[id]/page.tsx`
- `00-PRODUCTS/Micro-Business-Suite/app/quotations/[id]/preview/page.tsx`
- `00-PRODUCTS/Micro-Business-Suite/lib/googleScriptRunner.ts`
- `00-PRODUCTS/Micro-Business-Suite/scripts/backup-prod.mjs`
- `00-PRODUCTS/Micro-Business-Suite/app/api/admin/restore/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/import/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/support/line/webhook/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/lib/line.ts`
- `00-PRODUCTS/Micro-Business-Suite/.env.example`
- `00-PRODUCTS/Micro-Business-Suite/app/api/billing/webhook/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/link/status/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/support/inapp/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/link/claim/route.ts`
- `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/admin-license/route.ts`

**Admin**

- `00-PRODUCTS/Micro-Business-Admin/lib/api-auth.ts`
- `00-PRODUCTS/Micro-Business-Admin/app/api/admin/licenses/route.ts`
- `00-PRODUCTS/Micro-Business-Admin/lib/license-service.ts`
- `00-PRODUCTS/Micro-Business-Admin/proxy.ts`
- `00-PRODUCTS/Micro-Business-Admin/scripts/sync-docker-from-neon.sh`
- `00-PRODUCTS/Micro-Business-Admin/next.config.ts`

**Service**

- `00-PRODUCTS/Micro-Business-Service/proxy.ts`
- `00-PRODUCTS/Micro-Business-Service/lib/auth/session.ts`
- `00-PRODUCTS/Micro-Business-Service/app/api/auth/login/route.ts`
- `00-PRODUCTS/Micro-Business-Service/app/api/upload/route.ts`
- `00-PRODUCTS/Micro-Business-Service/app/api/images/[...pathname]/route.ts`

**FNB**

- `00-PRODUCTS/Micro-Business-FNB/app/api/customer/orders/route.ts`
- `00-PRODUCTS/Micro-Business-FNB/app/api/customer/me/route.ts`
- `00-PRODUCTS/Micro-Business-FNB/lib/auth/customer-session.ts`
- `00-PRODUCTS/Micro-Business-FNB/app/api/customer/register/route.ts`

**Repository policy/context**

- `AGENTS.md`
- `MANIFEST.md`
- `.opencode/skills/mbsuite-security-audit/SKILL.md`

### Additional configuration/documentation inspected

- `Developer-Team/dev-queue/g0-4/docker-compose.yml`
- `05-SECRETS/README.md`
- `05-SECRETS/LOCATIONS.md`
- `05-SECRETS/ENV-INVENTORY.md`
- Package manifests, lockfile inventory, Docker/Compose and Next configuration inventory, `.env.example` files, migrations, auth/bridge contracts, operational scripts, and security policy were inspected or searched. The exact complete list of those files was not preserved.

## Limitations

- No production environment, Neon database, running Docker services, or external services were accessed.
- Real `.env` values, secret backups, cookies, private keys, and credentials were not read.
- Production session-secret strength, bridge environment flags, database roles/privileges, deployed headers/TLS, and actual deployed dependency/container versions remain unverified.
- Dependency advisories were not queried externally.
- This was static inventory, targeted search, and sampled deep review; it does not establish that the system is free of vulnerabilities.

## Review commands and search patterns recorded

Repository context:

- `git --no-pager status --short --branch`
- `git --no-pager log --oneline -10`
- `git --no-pager ls-files`
- `git --no-pager diff --stat`
- `git --no-pager diff --cached --stat`

Targeted searches included `rg` patterns for bridge credential resolution and legacy flags; unsafe HTML/evaluation/process execution; file reads/writes and spawning; public environment references, navigation and fetch; uploads and path handling; session/auth secrets; and SQL concatenation/raw queries. The exact full command transcript was not retained.
