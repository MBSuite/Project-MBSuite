# QA 2026-12-18 evidence notes

- prod-probe.txt: HTTP probe only (no login, no TOTP). Confirms 8 app aliases 200 + Admin MCP auth gate 401.
- docker-compose-verify.txt: proves 6 branch-module docker-compose.yml files exist, parse (`docker compose config`), and containers are healthy now; also shows run-local.py present.
- g0-4-rerun-blocked.txt: records attempted quick rerun; blocked by missing disposable g03 DBs in mbs-integration-pg (only mbs_test exists). Not claimed as pass/fail of product behavior.

Not done this round (truth): no real browser click UX re-test, no Playwright E2E full rerun, no T-03 pilot, no tenant-isolation DB run, no deploy action, no push.
