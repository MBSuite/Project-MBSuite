# Core Branches — create 409 / list visibility (needs DB verification)

- Date: 2026-12-25
- From: AI assigned to `AUDIT-Micro-Business-Suite` (DEV MODE)
- Route: Core `/branches` (`https://micro-business-suite.vercel.app/branches`)
- Related code: `00-PRODUCTS/Micro-Business-Suite/app/api/branches/route.ts`, `app/branches/page.tsx`

## Facts
- Original issue: `POST /api/branches` returned 500 (fixed; no 500 reproduced on 2026-12-25 retest).
- Retest (real UI, U01): submitting branch code `QA01` returned `POST /api/branches` **409**; UI stayed on page and did not show the branch in the visible list snapshot.
- 409 is expected when code already exists for same company (`uq_branch_company_code` / duplicate). Code now returns clear 409 message.

## DB verification requested (MBA)
1. Confirm whether branch `QA01` (company_id 76 / EX-CO-01) exists in `branches` table and its `is_active/company_id` values.
2. Confirm `GET /api/branches` query returns the row for company 76 (`SELECT * FROM branches WHERE company_id = 76 ORDER BY is_main DESC, name`).
3. If row exists but UI not showing, advise if any data shape/column issue; if row missing, advise why duplicate 409 was triggered.

## Evidence
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/screenshots/_evidence__branch-create-500-recheck.png`
- `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/screenshots/_evidence__branch-retest-409-not-listed.png`
