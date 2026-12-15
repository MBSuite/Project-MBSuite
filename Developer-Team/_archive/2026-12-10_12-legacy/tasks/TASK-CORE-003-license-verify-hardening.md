# TASK-CORE-003 — ปิดหนี้ CORE-002 เฟส 2a (verify hardening + guard bypass)

**ที่มา:** `Developer-Team/reports/SEAGLASS-004-core002-2a-review.md` F1 (no-throw / fail-closed) + F2 (guard false negatives)
**ผู้รับผิดชอบ:** Iceman (Core) + Devin (MBA) · **ผู้ตรวจ:** ฌอน
**Repo:** `00-PRODUCTS/Micro-Business-Suite` + `00-PRODUCTS/Micro-Business-Admin`
**สถานะ:** **DONE (local, ไม่ push)** — 2026-12-11

> หมายเหตุ: การ์ดนี้เขียนย้อนหลัง หลัง Dev ทำงานเสร็จ — รอบแรก Dev ไม่พบไฟล์การ์ดในเครื่อง จึงทำตามคำสั่งในแชท
> เนื้อหาด้านล่างคือ "สิ่งที่ทำจริง + เกณฑ์ตรวจรับ" ไม่ใช่แผนล่วงหน้า

---

## 1. ปัญหาที่ต้องปิด (ยืนยันจากโค้ดจริง)

| # | ที่ | ปัญหา | สถานะ |
|---|---|---|---|
| F1-a | `lib/license.ts` `getSigningSalt()` | `verifyLicenseKeyAuto` เรียก SALT ตรง ๆ → env ไม่มี SALT = **throw** (ไม่ใช่ `{valid:false}` ตาม S1) | ปิดแล้ว (Core `b1e9fc9`) |
| F1-b | `lib/license.ts` `validateLicensePayload` | เช็กแค่ `typeof === "number" && < 1` → `1e999` (JSON → `Infinity`) ผ่านเป็น `valid:true` | ปิดแล้ว (Core `b1e9fc9`) + MBA ปฏิเสธก่อนเซ็น (`224b37a`) |
| F1-c | `lib/license.ts` `verifyLicenseKeyAuto` / `verifyLicenseKey` / `verifyLicenseKeyV2` | input ที่ไม่ใช่ string (`null`, number, object) → `.startsWith` / `.split` throw | ปิดแล้ว (Core `fde156e`) |
| F2 | `scripts/guard-no-license-signing.mjs` | bypass: `sign()` ไม่มี prefix, whitespace `crypto . sign (`, alias import, context `MBS2`, hidden dir ถูกข้าม | ปิดแล้ว (Core `fde156e`) |

**ไม่อยู่ในขอบเขตนี้ (เป็นงาน 2c ตามแผน):** การบังคับ `LICENSE_HMAC_ACCEPT_UNTIL` / การตัด v1 — รอ checklist ใน `TASK-CORE-002` §9

---

## 2. สิ่งที่ต้องทำ (เกณฑ์ตรวจรับ)

### Core (`Micro-Business-Suite`)
1. `verifyLicenseKeyAuto` และ `verifyConfiguredLicense` **ไม่ throw** เมื่อไม่มี `LICENSE_SALT` หรือ payload ผิด → คืน `{valid:false, reason:"license_salt_missing" | "invalid_payload"}` (S1)
2. `verifyLicenseKeyAuto` / `verifyLicenseKey` / `verifyLicenseKeyV2` คืน `{valid:false, reason:"unsupported_key_version"}` เมื่อ input ไม่ใช่ string/ว่าง — ห้าม throw
3. `validateLicensePayload` ใช้ `Number.isFinite` + `Number.isInteger` + `>= 1` กับ `max_users`, `max_transactions_per_month`
4. guard ต้องจับ: `createPrivateKey`, `crypto.sign` (เว้นวรรคได้), `sign(` แบบไม่มี prefix/alias, `import { sign } from "node:crypto"`, context `MBS2`, ไฟล์ใน hidden dir
5. **ห้ามแตะ** v1 happy path (SALT มี + key ถูก ยัง verify ได้) · ห้ามแตะ env/DB · ห้าม push

### MBA (`Micro-Business-Admin`)
6. ปฏิเสธ payload ที่ quota ไม่ใช่ integer ≥ 1 **ก่อนเซ็น** (ทั้ง v1/v2)
7. `verifyLicenseKeyAuto` ฝั่ง MBA ไม่ throw เมื่อไม่มี SALT/ไม่มี public key → คืน reason (`no_signing_salt` / `no_public_key` / `unsupported_key_version`)

---

## 3. หลักฐาน (ตามที่ Dev รายงาน + ฌอนสปอตเช็กซ้ำ)

### Core
- commit `b1e9fc9` — `fix(license): harden verify paths and payload validation` (2 ไฟล์)
- commit `fde156e` — `fix(license): close guard bypasses and fail-closed on non-string keys` (3 ไฟล์)
- `pnpm typecheck` EXIT 0 · `pnpm lint` 0 errors (333 warnings เดิมทั้ง repo)
- `pnpm test` → mjs 99 tests: pass 79 / fail 0 / skip 20 · ts 51 pass / 0 fail
- `pnpm check:license-authority` EXIT 0 (สแกน 334 ไฟล์)

### MBA
- commit `224b37a` — `CORE-003 (MBA side): harden license sign/verify edge cases` (2 ไฟล์)
- `pnpm test` 29/29 pass · `pnpm lint` 0 errors/warnings
- `pnpm typecheck` = **0 errors** (หลังฌอนซ่อม `@types/react` ใน node_modules ที่ถูกเขียนทับ — ดู `VERIFY-2026-12-11-core003-tax004.md` §3.1; ไม่ใช่หนี้โค้ด)

### ฌอนสปอตเช็กเพิ่ม (2026-12-11)
- `node --test tests/license-authority.test.mjs` → **10/10 pass** (รวม fixture bypass ใหม่ 4 แบบ + hidden dir)
- อ่านโค้ดจริง: `lib/license.ts:250,274` (`license_salt_missing`), `:137-151` (`Number.isFinite`), `:190,201,246` (typeof guard)
- `scripts/guard-no-license-signing.mjs` สแกนเอง exit 0 (ไม่มี false positive จาก pattern ใหม่)
- E2E ข้าม repo: MBA เซ็น v2 → Core verify = `true`; tamper = `signature_mismatch`; ไม่มี public key = fail closed; Core ไม่มี signer ใน `lib/` (มีแต่ `getSigningSalt`)

---

## 4. ข้อควรระวังต่อ
- `requireActiveLicense()` ยัง throw ตามสัญญาเดิม (ใช้ตอน startup) — ถ้าจะให้ fail-closed แบบไม่ throw ต้องแก้ call site แยก ไม่ใช่ใน task นี้
- guard ใช้ `LICENSE_CONTEXT` เป็นตัวกรอง — ไฟล์ที่เซ็น key โดยไม่พูดคำว่า license/MBS จะไม่ถูกจับ (ยอมรับได้ในระดับนี้ เพราะ S5 ระบุ "license-context")
