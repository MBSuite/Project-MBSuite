# Tenant isolation run (disposable local DB) — 2026-12-18

- DB: `mbs-integration-pg` @ 127.0.0.1:54329 (postgres/postgres, disposable)
- DBs reset+recreated: `retail_tenant_test`, `hotel_tenant_test`, `service_tenant_test`
- Migrations applied in order from each module `prisma/migrations/*/migration.sql`
- Result:
  - Retail: **6 passed, 0 failed** (HTTP checks skipped, BASE_URL not set) — `tenant-retail.txt`
  - Hotel: **7 passed, 0 failed** (HTTP checks skipped) — `tenant-hotel.txt`
  - Service: **6 passed, 0 failed** (HTTP checks skipped) — `tenant-service.txt`

Notes:
- Retail migration `mbs_retail_tenant_isolation` referenced `mbs_retail_tables` (not present in Retail schema) causing migration apply failure; guarded with `to_regclass` check in module migration file (code fix, local). After guard, migration applied and checks passed.
- This is DB-constraint isolation evidence on disposable DB; not a full HTTP multi-tenant runtime test (BASE_URL not provided / no app started with BASE_URL+mock hub in this run).
