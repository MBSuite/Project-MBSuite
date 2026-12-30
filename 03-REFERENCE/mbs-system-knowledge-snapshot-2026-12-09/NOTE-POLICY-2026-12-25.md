# NOTE — Policy update (2026-12-25)

This snapshot was taken on 2026-12-09 (before MBA policy v1.0). Content inside this snapshot may mention old sync wording.

**Authoritative policy (2026-12-25):** `../../Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md`
- Production sync = **Franchise Push Sync** (branch/franchise pushes up to Neon when online). MBA does NOT pull daily.
- `sync-docker-from-neon.sh` is a **dev-machine mirror/test tool only** (Neon→Docker), not production sync.
- If this snapshot conflicts with the policy, the policy wins.
- **License authority (ตรวจซ้ำ 2026-12-30):** Lines in this snapshot claiming Core owns license issuance logic (e.g. `references/04-license-standard.md` N1, `09-data-dictionary.md`, `07-micro-admin.md`, `SKILL.md` C5) are historical as of 2026-12-09. Current authority = **MBA only** (`../../AGENTS.md`, `POLICY-MBA-OPS-SECURITY-v1.0.md` §1); Core `app/api/admin/customers/[id]/license` and `app/api/bridge/admin-license` (ISSUE/RENEW/REVOKE) return **410 `LICENSE_AUTHORITY_MBA`** (VERIFY only) — see `../../Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/GAP-REPORT-POLICY-v1.0-2026-12-25.md` §1 Compliant (line 9). Code location ≠ policy authority.
- **Path (ตรวจซ้ำ 2026-12-30):** 4 files in this snapshot still contain `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS` (old absolute path). Use relative `00-PRODUCTS/` from the current checkout root; snapshot text is kept unchanged as history.
