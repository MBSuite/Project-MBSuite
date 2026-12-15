# CORE-002 — ข้อกำหนด (Requirements)

**Repo:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite`  
**อ้างอิง:** `lib/license.ts:38` `getSigningSalt()`, `lib/license.ts:52` `hmacSignature()`, `lib/license.ts:145` `verifyLicenseKey()`, `.env.example:126`, `docs/LICENSE_STANDARD.md:N1`, `tests/license-authority.test.mjs`

---

## 1. พฤติกรรมที่ต้องได้

| # | Requirement | หลักฐาน/Path |
|---|-------------|--------------|
| R1 | Core ต้องสามารถ **verify v2 license key** (`MBS2.<payload>.<sig>`) ได้ | `lib/license.ts` ต้องมี `verifyLicenseKeyV2()` |
| R2 | Core ต้องสามารถ **verify v1 license key** (`MBS.<payload>.<hmac>`) ได้ในช่วงเปลี่ยนผ่าน (ก่อน cutoff) | `verifyLicenseKey()` ต้องยังทำงาน (ยังไม่ลบ HMAC) |
| R3 | v1 ต้องถูกปฏิเสธเมื่อ ** vượt `LICENSE_HMAC_ACCEPT_UNTIL`** | ต้องมี env var และ check วันที่ — **ห้ามมี default ในโค้ด** |
| R4 | Core **ห้ามมี private key** (`LICENSE_PRIVATE_KEY`) หลังเฟส 2c | Guard rule ต้องตรวจไม่มี `sign()`/`createPrivateKey()` |
| R5 | v2 verify ต้องใช้ **Ed25519 detached signature** ของ `payload_b64url` | `crypto.verify(null, Buffer.from(payloadB64,"base64url"), publicKey, sig)` |
| R6 | ลายเซ็นผิด / payload ถูกแก้ / key ไม่ตรง / หมดอายุ → `valid:false` พร้อมเหตุผล (ห้าม throw) | ต้อง return error message ไม่ใช่ throw |

---

## 2. พฤติกรรมที่ต้องไม่ได้ (Fail Closed)

| # | Prohibition | หลักฐาน/Path |
|---|-------------|--------------|
| P1 | **หลัง 2c ห้าม fallback ไปตรวจ HMAC** แม้แต่กรณีเดียว — ถ้า fallback ได้ = 2c ไม่จบ | Core ต้องปฏิเสธ v1 ทั้งหมดโดยไม่ลอง HMAC |
| P2 | **ห้ามมี `createHmac`/`createPrivateKey`/`sign(`** ที่ใช้สำหรับออก license | `scripts/guard-no-license-signing.mjs` ตรวจแบบนี้ |
| P3 | Core **ห้ามมี `LICENSE_SALT`** หลังเฟส 2c | `lib/license.ts:38` `getSigningSalt()` ต้องถูกลบ |
| P4 | ห้าม log **key material หรือ payload ดิบ** | `tests/license-authority.test.mjs` ใช้ fixture ชั่วคราวใน memory เท่านั้น |

---

## 3. Environment variables ที่ใช้

| Env | ฝั่ง | ฟังก์ชัน | เฟสที่ใช้ | หมายเหตุ |
|-----|------|---------|----------|----------|
| `LICENSE_PUBLIC_KEY` | Core | ตรวจสอบ Ed25519 public key (รองรับหลายดอกคั่นด้วย `,`) | 2a | — |
| `LICENSE_PRIVATE_KEY` | MBA | Private key สำหรับเซ็น license v2 | 2b | PKCS8 base64 |
| `LICENSE_HMAC_ACCEPT_UNTIL` | Core | วันที่ตัด v1 (ISO date string) | 2c | **ห้ามมี default ในโค้ด** — ไม่ตั้ง env = ปฏิเสธ v1 ทั้งหมด |
| `LICENSE_SALT` | Core | HMAC salt (v1) — **ลบออกใน 2c** | 2a-2b | — |

---

## 4. Timeline เฟส

| เฟส | เป้าหมาย | แตะ DB? | แตะ MBA? | แตะ Core env? | หมายเหตุ |
|------|----------|---------|----------|---------------|----------|
| 2a | Core verify v2 + dual verify | ❌ | ❌ | ✅ เพิ่ม `LICENSE_PUBLIC_KEY` | ยังไม่ลบ HMAC; test ใช้ fixture |
| 2b | MBA ออก v2 | ❌ | ✅ | ✅ เพิ่ม `LICENSE_PRIVATE_KEY` | ยังไม่ออกให้ลูกค้าจริง |
| 2c | ตัด v1 | ❌ | ✅ | ✅ ลบ `LICENSE_SALT` | หลังพี่ฆังยืนยันลูกค้าทุกรายได้ v2 แล้ว |

---

## 5. สิ่งที่ห้ามทำ

| # | Prohibition | หลักฐาน/Path |
|---|-------------|--------------|
| H1 | ห้ามใส่ private key / passphrase ลง Core, fixture ที่ commit, log, รายงาน | `docs/LICENSE_STANDARD.md:N1` |
| H2 | ห้าม push / deploy / แตะ prod DB / `.env*` / `05-SECRETS` | `EXECUTION-ORDER-2026-12-11.md` กติกา |
| H3 | ห้ามเปลี่ยน payload format จนกว่าจะมี migration note | `docs/LICENSE_STANDARD.md` |
| H4 | ห้ามออก key v2 ให้ลูกค้าจริงเอง (ops + owner เท่านั้น) | `TASK-CORE-002-asymmetric-license-signing.md:4` |

---

## 6. เกณฑ์ตรวจรับ (ฌอนเป็นเจ้าของ)

| # | Check | หลักฐาน/Path |
|---|-------|--------------|
| A1 | Core ไม่มีทางสร้างลายเซ็น: `grep -rn "createPrivateKey\|crypto\.sign\|sign("` ใน Core scope = มีเฉพาะใน test fixture ที่ generate ในหน่วยความจำ | `tests/license-authority.test.mjs` |
| A2 | test พิสูจน์: key ที่ประกอบเองใน Core (ใช้ public key ที่มี) → `verifyLicenseKeyV2` = `valid:false` | ต้องมี test |
| A3 | test: v2 ที่เซ็นด้วย private key ของ fixture → `valid:true`; แก้ payload 1 ตัวอักษร → `valid:false`; เซ็นด้วย key อื่น → `valid:false` | ต้องมี test |
| A4 | test: v1 ยังผ่านก่อน cutoff / หลัง cutoff → `valid:false` | ต้องมี test |
| A5 | `pnpm typecheck` · `pnpm lint` (0 errors) · `pnpm test` ผ่าน · `pnpm check:license-authority` exit 0 (ก่อน revert) | Core repo |
| A6 | **หลัง revert 2c: `pnpm check:license-authority` ต้อง FAIL** (เพราะโค้ดกลับไปมี HMAC verify) | นี่คือพฤติกรรมที่ถูก ไม่ใช่บั๊ก |
| A7 | รายงานมีตาราง before/after + path:line ทุกข้อ + ระบุว่า "Core เซ็นไม่ได้เพราะอะไร" แบบพิสูจน์ได้ | ต้องส่งแบบนี้ |

---

## 7. คำตัดสินของฌอนต่อ S1–S5 (มีผลบังคับใช้)

| ข้อ | คำถาม | คำตัดสิน |
|-----|--------|----------|
| **S1** | หลัง 2c เจอ v1 key ที่ลูกค้าใช้อยู่ → Core ต้อง fallback ยังไง? | **ปฏิเสธแบบสุภาพ ไม่ throw** — คืน `{ valid:false, reason:"unsupported_key_version" }` + log 1 บรรทัด (ห้าม log key/payload) · UI แสดง "license ต้องอัปเดต" |
| **S2** | ถ้า MBA ออก key ที่เซ็นด้วย private key ที่ไม่ตรงกับ `LICENSE_PUBLIC_KEY` ที่ Core มี | **reject ทันที** `reason:"signature_mismatch"` + log 1 บรรทัด (ระบุ key id/last 8 ตัวของลายเซ็น ไม่ใช่ key material) |
| **S3** | `LICENSE_HMAC_ACCEPT_UNTIL` — ค่าเริ่มต้นควรเป็นเมื่อไหร่? | **ห้ามมี default ในโค้ด** — ไม่ตั้ง env = **ปฏิเสธ v1 ทั้งหมด (fail closed)** · วันที่ต้องมาจากพี่ฆังเท่านั้น |
| **S4** | ถ้า Core ถูกย้อนกลับด้วย `git revert` หลัง 2c → guard ต้อง exit 0 หรือไม่? | **`pnpm check:license-authority` ต้อง FAIL** — นี่คือพฤติกรรมที่ถูก ไม่ใช่บั๊ก (guard ต้องตรวจจับการถอยกลับ) |
| **S5** | ต้องมี test `pnpm test` ที่สแกนทั้ง repo ว่าไม่มี `createHmac`/`sign(` หรือไม่? | **ต้องมีและต้องรันใน `pnpm test`** — ขยาย `scripts/guard-no-license-signing.mjs` ให้จับพฤติกรรม ไม่ใช่แค่สแกนชื่อไฟล์ |
