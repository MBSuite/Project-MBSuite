# MBSuite Security Review

**Review date:** 2026-12-27
**Review type:** Read-only static source/config review
**Repository:** MBSuite

## Executive summary

The review inventoried the product modules, performed broad targeted searches over `00-PRODUCTS/`, and deeply read the files listed below. The review identified one confirmed tenant-association issue and one high-risk bridge configuration path that depends on the deployed environment. This is broad static coverage, not a line-by-line review of every source file or a runtime penetration test.

## Findings

### 1. LINE support webhook associates events with the first company

- **Severity:** Medium
- **Confidence:** 9/10
- **File:** `00-PRODUCTS/Micro-Business-Suite/app/api/support/line/webhook/route.ts:36-42,178-184`
- **Evidence:** `resolveCompanyId()` selects `id` from `companies` ordered by `id` and limited to one row. After signature validation, the webhook reads `body.destination`, but then uses that first company ID to upsert the LINE channel and process the events. It does not resolve the destination to its owning company.
- **Precondition and impact:** When a valid configured LINE webhook receives events for a destination not belonging to the lowest-ID company, support messages and LINE thread IDs can be stored under the wrong tenant.
- **Recommendation:** Map the signed/configured LINE destination or channel ID to a company and fail closed when no mapping exists. Add a multi-company regression test.

### 2. Legacy shared-token bridge mode can trust `company_id` from the request

- **Severity:** High, conditional on deployed configuration and token access
- **Confidence:** 8/10
- **File:** `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts:59-87`
- **Related configuration:** `00-PRODUCTS/Micro-Business-Suite/.env.example:147-152`
- **Evidence:** For a shared-token request without a tenant mapping or per-company credential, the route accepts `company_id` from the request body if `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true`. The checked-in example sets that flag to `true`.
- **Precondition and impact:** If a deployed instance enables the flag and a caller obtains the shared bridge token, that caller can attribute bridge events to a caller-selected company, potentially causing cross-tenant accounting attribution.
- **Recommendation:** Remove or disable the legacy path in production; require tenant-mapped or per-company credentials. Verify the actual deployment setting. The deployed setting was not inspected during this review.

## Configuration/documentation drift

The Core `.env.example` sets `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true` as a temporary migration setting, while the route and `lib/bridge-auth.mjs` describe the mode as disabled by default and unsafe outside migration. The example can therefore enable a path that trusts body-supplied tenant identity when copied into an environment.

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
