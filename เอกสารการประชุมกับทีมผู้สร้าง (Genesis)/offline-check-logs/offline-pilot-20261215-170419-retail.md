# Offline Pilot Bot Report

- Generated: 2026-12-15T17:04:19.874Z
- Module: retail
- Base URL: http://localhost:4314
- Mode: LOCAL_BROWSER_OFFLINE_SIMULATION
- Summary: PASS 4 / FAIL 2 / TOTAL 6

## Steps
- PASS OFF-00 app reachable (online) — status=200 url=http://localhost:4314/
- PASS OFF-01a login (online) — url=http://localhost:4314/staff/dashboard
- FAIL OFF-01 reload page while browser offline — reload failed: Error: page.reload: net::ERR_INTERNET_DISCONNECTED
Call log:
[2m  - waiting for navigation until "domcontentloaded"[22m

- FAIL OFF-02 open create flow while offline (best-effort) — no create/new control visible while offline
- PASS OFF-05 recover after going back online — url=http://localhost:4314/
- PASS OFF-08 limitation disclosure (informational) — This bot only simulates browser offline. It does NOT test power loss, local DB durability, or sync/idempotency/conflict. Use OFFLINE-PILOT-ACCEPTANCE-TEST.md for real on-prem pilot.

## Notes
- Browser offline simulated with Playwright context.setOffline(true).
- Does NOT prove real on-prem power-loss/sync/idempotency without local DB+sync stack.
- No secrets recorded.
- Console errors captured: 0

## Evidence files
- offline-pilot-20261215-170419-retail.json
- screenshots: offline-pilot-20261215-170419-retail-*.png (if created)