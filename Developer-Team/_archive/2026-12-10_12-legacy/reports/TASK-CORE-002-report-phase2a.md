# TASK-CORE-002 — รายงาน เฟส 2a (verify v2 + dual verify)

**Commit:** `2024db9` — "CORE-002 phase 2a: verify Ed25519 license v2 (MBS2.) alongside v1 HMAC" (local `main`, ต่อจาก `52e2558`; ไม่ amend `59f032d`/`e2964df`, ไม่ push)
**Scope:** เฟส 2a เท่านั้น — ยังไม่ลบ HMAC/v1, ไม่แตะ MBA, ไม่แตะ DB/env จริง
**Spec:** `Developer-Team/specs/CORE-002/{requirements,design,tasks}.md` + `DECISIONS-S1-S5.md`

---

## 1. สิ่งที่เปลี่ยน (before → after)

| จุด | Before | After | path:line |
|-----|--------|-------|-----------|
| key format | `MBS.<payload>.<hmac>` เท่านั้น | เพิ่ม `MBS2.<payload_b64url>.<ed25519_sig>` — sig เซ็นทับ bytes ของ payloadB64 | `lib/license-utils.ts:1-9` |
| verify v2 | ไม่มี | `verifyLicenseKeyV2()` — parse → ตรวจ `LICENSE_PUBLIC_KEY` (หลายดอกคั่น `,`) → `crypto.verify(null, data, key, sig)` → `checkPayloadSemantics` เดียวกับ v1 · **ไม่ throw** | `lib/license.ts:200-236`, `lib/license-utils.ts:24-78` |
| public key | ไม่มี | `getPublicKey(): KeyObject[]` — base64 SPKI DER หรือ PEM, comma-separated, array ว่าง = fail closed | `lib/license-utils.ts:51-61` |
| dispatch | ทุกจุดเรียก `verifyLicenseKey(key, salt)` ตรง ๆ | `verifyLicenseKeyAuto()` แยกตาม prefix: `MBS2.`→v2, `MBS.`→v1, อื่น→`{valid:false, reason:"unsupported_key_version"}` | `lib/license.ts:238-246` |
| `verifyConfiguredLicense` | v1 only | dispatch `MBS2.` → v2 (ไม่ต้องใช้ `LICENSE_SALT`), `MBS.` → v1 เดิม | `lib/license.ts:249-256` |
| `requireActiveLicense` | ผ่าน `verifyConfiguredLicense` | ได้ v2 อัตโนมัติผ่าน dispatch ข้างบน (ไม่แก้โค้ดเพิ่ม) | `lib/license.ts:260-269` |
| call sites | `license-check.ts`, `company-gate.ts`, bridge VERIFY ใช้ `verifyLicenseKey+salt` | ทั้ง 3 เปลี่ยนเป็น `verifyLicenseKeyAuto` | `lib/license-check.ts:47`, `lib/company-gate.ts:112`, `app/api/bridge/admin-license/route.ts:63` |
| bridge VERIFY | รับเฉพาะ `MBS.` | รับ `MBS.` และ `MBS2.` | `app/api/bridge/admin-license/route.ts:60-63` |
| `parseLicenseKey` | parse ได้เฉพาะ `MBS.` | parse ได้ทั้ง `MBS.`/`MBS2.` (payload schema เดียวกัน, ไม่ verify) | `lib/license.ts:80-83` |
| guard | จับ `createLicense*Key` + `createHmac` license-bound | เพิ่มการจับ `createPrivateKey(`/`crypto.sign(`/`.sign(` license-bound (S5) + allowlist 2 ไฟล์พร้อมเหตุผล | `scripts/guard-no-license-signing.mjs:9-11,31-36,40,76-83` |
| env | ไม่มี `LICENSE_PUBLIC_KEY` | เพิ่มใน `.env.example` (verify-only, comma-separated) | `.env.example:121-132` |

**v1 HMAC ไม่เปลี่ยนพฤติกรรม** — `verifyLicenseKey()` เดิมทุกบรรทัด (cutoff `LICENSE_HMAC_ACCEPT_UNTIL` เป็นงานเฟส 2c.2 โดยตั้งใจยังไม่ใส่)

## 2. หลักฐาน "Core เซ็น license ไม่ได้" (verify-only โดยโครงสร้าง)

- Core ถือแค่ **public key**: `LICENSE_PUBLIC_KEY` → `crypto.createPublicKey` เท่านั้น (`lib/license-utils.ts:36-48`) — ไม่มี `createPrivateKey` ในไฟล์ production ใดเลย
- `grep -rn "createPrivateKey" app lib scripts` → **0 ผลลัพธ์**
- `grep -rn "crypto\.sign(\|\.sign(" app lib scripts tests _archives` → hits ทั้งหมดเป็น jose JWT (session/state: `lib/auth.ts:227`, `lib/two-factor.ts:159`, `app/api/login/route.ts:88`, `app/api/auth/2fa/verify-login/route.ts:89`, `app/api/auth/forgot-password/route.ts:86`, `lib/google-oauth-state.ts:22`) หรือ JWT test fixture — **ไม่มีตัวไหนผูก license**; signing primitive เดียวที่ผูก license อยู่ใน `tests/license-authority.test.mjs:110` (Ed25519 keypair generate ใน memory ของ test, private key ไม่ถูก commit/log)
- `pnpm check:license-authority` (รันใน `pnpm test` ผ่าน `tests/license-authority.test.mjs`) exit 0 และมี negative fixture ที่พิสูจน์ว่า guard จับ signer ปลอมได้
- ในเชิงคณิตศาสตร์: Ed25519 sign ต้องการ private key ซึ่งไม่มีใน Core → `MBS2.` key ที่ผ่าน `verifyLicenseKeyV2` ต้องถูกเซ็นจาก MBA เท่านั้น

## 3. ผลตรวจ (commands)

| # | คำสั่ง | ผล |
|---|--------|-----|
| T1 | `pnpm exec tsc --noEmit` | exit 0 |
| T2 | `pnpm lint` | **0 errors**, 334 warnings (เดิมทั้งหมด; warning ใหม่ 0 หลังลบ eslint-disable ที่ไม่จำเป็นใน license-utils.ts) |
| T3 | `node --test tests/license-authority.test.mjs` | **7/7 pass** (4 เดิม + 3 v2 fixture) |
| T4 | `pnpm test` | ผ่านทั้งหมด (mjs + tsx 51 tests) |
| T5 | `pnpm check:license-authority` | exit 0 — สแกน 334 ไฟล์ |

## 4. Test fixture v2 (in-memory, ไม่ commit key)

`tests/license-authority.test.mjs` (รันผ่าน `tsx` child เพราะ `lib/license.ts` เป็น TS):

- `generateKeyPairSync("ed25519")` → public key ส่งให้ Core ผ่าน env `LICENSE_PUBLIC_KEY`, private key ใช้เซ็น fixture ใน memory เท่านั้น
- **PASS:** key ที่เซ็นถูก → `valid:true` (ทั้ง `verifyLicenseKeyV2` และ `verifyLicenseKeyAuto`)
- **PASS:** แก้ payloadB64 1 ตัวอักษร → `valid:false, reason:"signature_mismatch"` + log 1 บรรทัด (sig tail 8 ตัว)
- **PASS:** เซ็นด้วย private key อื่น → `valid:false, reason:"signature_mismatch"`
- **PASS:** `MBS2.abc` malformed → `valid:false`; prefix อื่น → `reason:"unsupported_key_version"`
- **PASS:** rotation — `LICENSE_PUBLIC_KEY=pub1,pub2` verify key ที่เซ็นด้วย pub2 ได้
- **PASS:** ไม่มี `LICENSE_PUBLIC_KEY` → fail closed `valid:false`

## 5. เกณฑ์ §6 ของ card — สถานะในเฟส 2a

| # | เกณฑ์ | สถานะ |
|---|--------|-------|
| 1 | Core ไม่มีทางสร้างลายเซ็น; `.sign(` เฉพาะ test fixture ใน memory | ✅ (หลักฐาน §2) |
| 2 | key ที่ประกอบเอง → `valid:false` | ✅ (`auto dispatch: unknown prefix`, wrong-key, tampered) |
| 3 | v2 ถูกต้อง → `valid:true`; แก้ payload → `valid:false`; key อื่น → `valid:false` | ✅ |
| 4 | v1 ก่อน/หลัง cutoff → `valid:false` | ⏳ **เฟส 2c** — cutoff `LICENSE_HMAC_ACCEPT_UNTIL` ยังไม่ใส่ตาม scope 2a (v1 ต้อง verify ได้ต่อ) |
| 5 | typecheck/lint/test/guard ผ่าน | ✅ |
| 6 | รายงาน before/after + path:line + เหตุผลที่เซ็นไม่ได้ | ✅ (ไฟล์นี้) |

## 6. ข้อสังเกต / งานต่อเฟส

- `LICENSE_PUBLIC_KEY` ยังไม่ถูกตั้งใน env จริง (ไม่แตะ env ตามคำสั่ง) — จนกว่าจะตั้ง v2 key จะ fail closed; v1 ยังทำงานปกติ
- S2 ทำแล้ว: signature mismatch → `reason:"signature_mismatch"` + `console.warn` 1 บรรทัดเฉพาะ sig tail (ไม่ log key/payload)
- S1 (`unsupported_key_version` สำหรับ key ที่ไม่รู้จัก) ทำแล้วใน `verifyLicenseKeyAuto`; การปฏิเสธ v1 หลัง cutoff เป็นงาน 2c.2
- S4 (guard ต้อง FAIL หลัง revert 2c) จะสมบูรณ์เมื่อ 2c.3 เพิ่มกฎตัด v1 — ตอนนี้ guard ครอบ signing primitives แล้ว
- `parseLicenseKey` รับ `MBS2.` แล้ว เพื่อให้ `inspectLicenseKey`/UI อ่าน payload v2 ได้ (verify แยกที่ `verifyLicenseKeyV2`)
