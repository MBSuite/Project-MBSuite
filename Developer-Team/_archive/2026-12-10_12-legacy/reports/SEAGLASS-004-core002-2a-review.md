# SEAGLASS-004 — CORE-002 phase 2a review

Commit `2024db9` · repo `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/Micro-Business-Suite`  
Criteria: `Developer-Team/tasks/TASK-CORE-002-asymmetric-license-signing.md` §6; `Developer-Team/specs/CORE-002/DECISIONS-S1-S5.md`.  
Verdict: **findings F1–F3; checks not listed as findings passed; read-only source review.** Citations inside `lib/`, `app/`, `tests/`, `scripts/` are repo-relative; `Developer-Team/` is BMSuite-root-relative.

## Checks 1–7

1. **No finding (license scope).** `lib/license-utils.ts:32-59`, `lib/license-utils.ts:63-79` uses only `crypto.createPublicKey` + `crypto.verify`; no `createPrivateKey`, `crypto.sign`, `privateKey`, `LICENSE_PRIVATE_KEY`, `PRIVATE KEY`, or `LICENSE_SALT` private material in `lib/`. No license-bound `.sign`. Raw `.sign(` matches are unrelated JWT/session signing: `lib/auth.ts:217-227`, `.sign(SECRET);`; `lib/two-factor.ts:150-159`, `.sign(getJwtSecret());`; `lib/google-oauth-state.ts:15-22`, `.sign(getStateSecret());`. `lib/license.ts:60-62` `return crypto.createHmac("sha256", salt).update(payloadB64).digest("base64url");` verifies v1, does not issue v1; `lib/license-utils.ts:7` says “ไม่มี private key”.
2. **No finding.** `lib/license-utils.ts:63-73`: `const data = Buffer.from(payloadB64, "base64url");` then `crypto.verify(null, data, key, sig)`. `lib/license-utils.ts:4-5`, `:23-29` defines `MBS2.<payload_b64url>.<sig_b64url>`; **not raw JSON**. `sig` is detached Ed25519 (`lib/license-utils.ts:2`, `lib/license.ts:198-200`). `ed25519Verify` loops rotation keys `lib/license-utils.ts:68-77`.
3. **No finding.** `lib/license.ts:177-195` retains v1 `parts[0] !== KEY_VERSION` check, `hmacSignature(payloadB64, salt)`, `safeEqual`, `parseLicenseKey`, `checkPayloadSemantics`. `hmacSignature` `lib/license.ts:60-62` uses `createHmac("sha256", salt).update(payloadB64)`. `verifyLicenseKeyAuto` `lib/license.ts:238-245` dispatches `MBS.`. In-memory v1 HMAC fixture returned `valid:true`; full `pnpm test` passed.
4. **FINDING F1.** Unknown keys return invalid (`lib/license.ts:241-245`), `verifyLicenseKeyV2` catches malformed v2 (`lib/license.ts:200-233`; `lib/license-utils.ts:24-30`, `:63-79`), `verifyLicenseKey` rejects malformed v1 (`lib/license.ts:178-192`); **but `verifyLicenseKeyAuto` can throw**. Call sites have outer `try/catch`, but verify itself does not satisfy “unknown/malformed returns `valid:false`, no throw.”
5. **No finding.** `lib/license.ts:236-245` `verifyLicenseKeyAuto`: `MBS2.` → `verifyLicenseKeyV2`, `MBS.` → `verifyLicenseKey`, else invalid; no v2→v1 fallback. Call sites all dispatch, none retain old verify-only path:  
   - `lib/license-check.ts:45-48`, `const result = verifyLicenseKeyAuto(licenseKey);`  
   - `lib/company-gate.ts:108-113`, `const result = verifyLicenseKeyAuto(licenseKey);`  
   - `app/api/bridge/admin-license/route.ts:57-64`, `const result = verifyLicenseKeyAuto(key);`  
   `app/api/bridge/admin-license/route.ts:59-62` allows `MBS.` / `MBS2.`. Separate `lib/license.ts:248-255` `verifyConfiguredLicense` also checks `isV2Key`, not one of the three. Bridge prefilter unknown prefix returns `bad`, not `valid:false`; no acceptance.
6. **FINDING F2.** `scripts/guard-no-license-signing.mjs:39-40`, `:75-81`, `:85-89` scans repo and rejects license-context `CREATE_HMAC`, `createPrivateKey`, `crypto.sign`, `.sign`, but `SIGN_PRIMITIVE` does not include unqualified `sign`, permits whitespace/alias bypasses, `LICENSE_CONTEXT` at `:21` checks `MBS.` not `MBS2`, and `walk` at `:42-52` skips hidden dirs. Verified temp false-negative `import { sign } from "node:crypto"; export function issueLicense(privateKey, payload) { return sign(null, payload, privateKey); }` exits **0**. Requirement S5 `DECISIONS-S1-S5.md:16`; task `TASK-CORE-002...md:78`. Normal `createPrivateKey(`, `crypto.sign(`, `.sign(`, `createHmac(` in license-context are caught; current repo scan itself passes.
7. **No finding.** `tests/license-authority.test.mjs:79-112`, `:141-166`, `:168-186`: `crypto.generateKeyPairSync("ed25519")`, in-memory `privateKey`; `publicKey.export({ format: "der", type: "spki" }).toString("base64")`; `crypto.sign` in `signV2`; valid, tampered payload, wrong key, malformed, no public key, `MBS2.`, rotation. `tests/license-authority.test.mjs:79-82` says private key only in test memory. `pnpm test` includes `tests/**/*.test.mjs`; `package.json:23`. Nothing private is committed/logged; `lib/license.ts:212-214` logs only `sig …${parsed.sigB64.slice(-8)}`, per S2 `DECISIONS-S1-S5.md:13`.

## Findings

### F1 — no-throw + fail-closed violations in check 4
- `lib/license.ts:45-53`
  ```ts
  const salt = process.env.LICENSE_SALT;
  if (!salt) {
    throw new Error(
      "FATAL: LICENSE_SALT is not configured. Set LICENSE_SALT to a long random secret " +
      "to secure offline license verification."
    );
  }
  return salt;
  ```
- `lib/license.ts:238-245`
  ```ts
  export function verifyLicenseKeyAuto(key: string): LicenseVerifyResult {
    if (isV2Key(key)) return verifyLicenseKeyV2(key);
    if (isV1Key(key)) return verifyLicenseKey(key, getSigningSalt());
    return {
      valid: false,
      error: "unsupported_key_version",
      reason: "unsupported_key_version",
    };
  }
  ```
- `lib/license-utils.ts:12`, `:15-17`, `export const LICENSE_V1_PREFIX = "MBS.";` and `export function isV1Key(key: string): boolean { return key.startsWith(LICENSE_V1_PREFIX); }`.  
**Repro A:** `delete process.env.LICENSE_SALT; verifyLicenseKeyAuto("MBS.")` throws `FATAL: LICENSE_SALT...`, not `{ valid:false }`. Same for malformed `MBS.` keys. `MBS2.` malformed does not need `LICENSE_SALT`.  
**Repro B:** runtime `verifyLicenseKeyAuto(null)`, `undefined`, number, or object throws `startsWith`; `verifyLicenseKeyV2(...)` / `verifyLicenseKey(...)` throw `split`, despite the `key: string` type. Verified; empty/unknown/malformed **strings** return invalid.  
**Conditional separate path:** `lib/license.ts:249-255`, `verifyConfiguredLicense`, checks only `isV2Key`, falls through unknown/v1 to `getSigningSalt()`; `MBS_LICENSE_KEY="XXX.aaa.bbb"` or `"MBS."`, `LICENSE_SALT` unset throws (verified).  
**Additional check-4 violation:** `lib/license.ts:135-143`, `typeof payload.max_users !== "number" || payload.max_users < 1`, accepts `Infinity`; `max_transactions_per_month` has the same gap. A correctly signed v1/v2 payload containing `1e999` (JSON overflow to `Infinity`) returns **`valid:true`**, verified for both fields. `validateLicensePayload` `lib/license.ts:103-108` says NaN limits must not pass; `Infinity` must be rejected with `Number.isFinite`.  
Other malformed keys tested are not accepted. Required fix shape: `try/catch`; `typeof key === "string"`; precheck `isV1Key`; check key shape **before** `getSigningSalt`; `Number.isFinite` numeric fields; return `{valid:false}` / `reason:"unsupported_key_version"`; never throw. Verified custom tests currently fail this contract.

### F2 — S5 guard false negatives
- `scripts/guard-no-license-signing.mjs:21`, `const LICENSE_CONTEXT = /license|MBS\./i;`
- `scripts/guard-no-license-signing.mjs:39-40`, `const CREATE_HMAC = /createHmac/;` and `const SIGN_PRIMITIVE = /createPrivateKey\(|crypto\.sign\(|\.sign\(/;`
- `scripts/guard-no-license-signing.mjs:75-81`
  ```js
  if (
    SIGN_PRIMITIVE.test(src) && LICENSE_CONTEXT.test(src) &&
    !SIGN_PRIMITIVE_ALLOWLIST.has(rel) && !SIGNING_ALLOWLIST.has(rel)
  ) {
    violations.push(`${rel}: พบ signing primitive (createPrivateKey/crypto.sign/.sign) ที่ผูกกับ license — Core ห้ามเซ็น (private key อยู่ MBA เท่านั้น)`);
  }
  ```
Requirement S5 says `createHmac`, `createPrivateKey`, `crypto.sign`, `.sign` license-bound; task §6 also checks `sign(`. Verified temporary fixtures, no repo writes. `pnpm check:license-authority` = **exit 0 current tree, 334 files**; custom malicious fixture = **exit 0**.

### F3 — S3 `LICENSE_HMAC_ACCEPT_UNTIL` not enforced; phase-scope conflict
- `lib/license.ts:177-195` verifies v1 HMAC + expiry + payload only; `lib/license.ts:238-245` routes `MBS.` to `verifyLicenseKey`; no `LICENSE_HMAC_ACCEPT_UNTIL`. `grep` finds no `LICENSE_HMAC_ACCEPT_UNTIL`.
- `lib/license.ts:249-255`, `verifyConfiguredLicense`, routes any non-`MBS2.` key, including v1, to `verifyLicenseKey(key, getSigningSalt())`.  
**Repro:** valid in-memory v1 key + `LICENSE_SALT`, `LICENSE_HMAC_ACCEPT_UNTIL` unset → `valid:true`. S3 `DECISIONS-S1-S5.md:14`: no default; **unset rejects all v1**; date source owner.  
**Scope caveat:** `Developer-Team/specs/CORE-002/requirements.md:34-49` marks `LICENSE_HMAC_ACCEPT_UNTIL` phase **2c**; `TASK-CORE-002...md:52-56`, `:63-74` says phase **2a** leaves v1 verify unchanged. `TASK-CORE-002...md:46-47` §3.3 requires v1 acceptance before `LICENSE_HMAC_ACCEPT_UNTIL`. Thus this conflicts with S3/fail-closed reading, though it is explicitly deferred in phase2a scope. If S3 applies to this commit, violation; if only phase2a, scheduled for 2c.

## S1–S5

- **S1 no finding for phase 2a; F1 prevents full no-throw.** `lib/license.ts:241-245` `reason:"unsupported_key_version"`. `isV1Key` means v1 is accepted in phase 2a; no v1 fallback for `MBS2`. After 2c, currently nothing prints S1 log. No HMAC fallback verified.
- **S2 no finding.** `lib/license.ts:206-220`: `ed25519Verify` false → `valid:false`, `reason:"signature_mismatch"`, one `console.warn`, `sig …${parsed.sigB64.slice(-8)}`. `lib/license-utils.ts:68-77` rejects wrong keys. Wrong-key test passed; no raw key/payload log.
- **S3 FINDING F3.** `LICENSE_HMAC_ACCEPT_UNTIL` absent; valid v1 verifies when `LICENSE_SALT` exists. No code default. Phase2a conflict noted above. No v1 rejection cutoff implemented. Fail-closed would require rejecting v1 unless env explicitly permits; currently it permits v1 without that env.
- **S4 no finding for phase 2a; must verify after 2c revert.** `scripts/guard-no-license-signing.mjs:39-73`, `:75-89` `CREATE_HMAC`, `HMAC_ALLOWLIST`, `CREATE_HMAC` check, `SIGN_PRIMITIVE`, repo scan, `process.exit(1)`. `tests/license-authority.test.mjs` contains regression tests; S4 `DECISIONS-S1-S5.md:15`. Current commit has not reverted 2c; no test run after revert.
- **S5 FINDING F2.** Guard exists and **runs in `pnpm test`** `package.json:23`, test `tests/license-authority.test.mjs:54-58`, `:60-77`; `pnpm check:license-authority` `package.json:34`. But patterns/context are incomplete; full `pnpm test` passes current repo yet verified malicious temp fixture passes.

## Before / after (2024db9^ → 2024db9)

Before: v1 only; `verifyConfiguredLicense` `verifyLicenseKey(key,getSigningSalt())`; `MBS_LICENSE_KEY` `MBS.`; call sites `verifyLicenseKey + getSigningSalt`; no `LICENSE_PUBLIC_KEY`, `verifyLicenseKeyV2`, `verifyLicenseKeyAuto`, v2 dispatch.  
After: `MBS2.` Ed25519 + v1 dual verify; shared `checkPayloadSemantics`; `LICENSE_PUBLIC_KEY` comma rotation; v1 HMAC path preserved; three call sites + `verifyConfiguredLicense`; `.env.example` `LICENSE_PUBLIC_KEY=` added, `LICENSE_SALT` retained for v1; in-memory v2 tests; guard additions. `git show 2024db9` confirms v1 checks refactored not removed. No DB/MBA changes; `git status --short` source tree clean.

## Verification

- `pnpm test` **pass** (`fail 0`; 76 + 51 passed; 20 skipped; integration skipped without test DB env; child `check:license-authority` prints a fixture `FAILED`, but test itself passes).
- `pnpm typecheck` **0 errors**; `pnpm lint` **0 errors** (333 warnings); `pnpm check:license-authority` **OK 334**; `node --test tests/license-authority.test.mjs` **7/7**.
- Custom `/tmp` adversarial tests reproduce F1/F2; v1 valid + v2 valid/wrong/tampered/malformed/null-key + rotation + no-throw probes checked; no private key created on disk; repo unchanged.
- Core has no actual license-signing code in current repo; v2 reads only `LICENSE_PUBLIC_KEY`, v1 verify uses `LICENSE_SALT`; no `createPrivateKey`/`crypto.sign`/`sign` for license; in phase 2a this does **not** prove guard completeness (F2).
