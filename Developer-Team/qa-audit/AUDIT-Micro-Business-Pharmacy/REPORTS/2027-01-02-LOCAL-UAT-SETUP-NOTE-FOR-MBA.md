# Pharmacy Local UAT Setup Note (for MBA) — 2027-01-02

## Context
- Local UAT run by MBSuite-UAT-TESTER for Micro-Business-Pharmacy on 2027-01-02 (disposable local only).
- Report: `MBSuite-UAT-TESTER/reports/2027-01-02-PHARMACY-LOCAL-UAT.md`
- Evidence: `MBSuite-UAT-TESTER/evidence/2027-01-02-pharmacy-local/`

## Setup used (local disposable)
- PostgreSQL disposable DB: `uat_pharmacy` (localhost, non-production).
- `pnpm install` (pnpm 12.21.0; Node v22.22.1 on machine; `PNPM_CONFIG_ENGINE_STRICT=false` used because package engine declares Node 26).
- `prisma db push` against disposable DB.
- Seeded with `db/seed.ts` (TEST-DATA-MASTER U15-U17 / shops RPCDAAX,RPCDBBX,RPUAAAX).
- `next build` + `next start -p 3110` used for UAT.

## Issue observed
- `next dev` showed CSP/eval + HMR websocket errors in this environment (`eval() is not supported... React requires eval() in dev`), which prevented login/UI operation in dev mode. Production build worked.

## Request / note
- Confirm whether staging Pharmacy has TEST-DATA-MASTER accounts seeded (online staging login failed with invalid-credentials message in smoke report).
- If dev-mode CSP/eval issue is environment-specific only, no action; if reproducible for devs, consider documenting dev CSP/HMR expectation.
