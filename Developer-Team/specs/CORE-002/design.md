# CORE-002 — ออกแบบ (Design)

**Repo:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite`  
**อ้างอิง:** `lib/license.ts:1-213`, `tests/license-authority.test.mjs`, `scripts/guard-no-license-signing.mjs`, `docs/LICENSE_STANDARD.md`

---

## 1. โครงฟังก์ชัน

### 1.1 ไฟล์จริง / ชื่อฟังก์ชัน

| ไฟล์ | ชื่อฟังก์ชัน | หน้าที่ | ต้องแก้/สร้าง |
|------|--------------|---------|---------------|
| `lib/license.ts:1-213` | `verifyLicenseKeyV2(key: string): LicenseVerifyResult` | verify v2 (`MBS2.<payload>.<sig>`) | สร้างใหม่ |
| `lib/license.ts:1-213` | `verifyLicenseKey(key: string, salt: string): LicenseVerifyResult` | verify v1 (HMAC-SHA256) | ไม่แก้พฤติกรรม (ยังใช้) |
| `lib/license.ts:1-213` | `parseLicenseKey(key: string): LicensePayload \| null` | แยก payload (ไม่ verify) | ไม่แก้ |
| `lib/license.ts:1-213` | `requireActiveLicense(): LicensePayload` | fail fast ถ้า key ไม่ผ่าน | แก้ให้รับ v2 |
| `lib/license.ts:1-213` | `verifyConfiguredLicense(): LicenseVerifyResult` | ตรวจสอบ `MBS_LICENSE_KEY` | แก้ให้รับ v2 |

### 1.2 ไฟล์ใหม่ที่ต้องสร้าง

| ไฟล์ | หน้าที่ |
|------|---------|
| `lib/license-utils.ts` | utilities สำหรับ Ed25519: `ed25519Verify()`, `parseV2Key()`, `isV1Key()` |

---

## 2. Signature Scheme

```
MBS2.<payload_b64url>.<sig_b64url>
```

- `sig` = Ed25519 detached signature ของ **bytes ของ `payload_b64url`** (ไม่ใช่ JSON ดิบ)
- ใช้ `crypto.verify(null, Buffer.from(payloadB64,"base64url"), publicKey, sig)`
- `payload_b64url` = base64url ของ JSON payload (fields เดิม ไม่เปลี่ยน schema)

### 2.1 Key format comparison

| Format | Prefix | Algorithm | Verification |
|--------|--------|-----------|--------------|
| v1 | `MBS.` | HMAC-SHA256(payloadB64, LICENSE_SALT) | `createHmac("sha256", salt).update(payloadB64).digest()` |
| v2 | `MBS2.` | Ed25519 detached of payloadB64 | `crypto.verify(null, payloadB64, publicKey, sig)` |

---

## 3. การถือ Key สองฝั่ง

| ฝั่ง | Key | ที่เก็บ | ใช้ทำอะไร |
|------|-----|----------|-----------|
| **Core** | `LICENSE_PUBLIC_KEY` | env (รองรับหลายดอกคั่นด้วย `,`) | verify เท่านั้น |
| **Core** | ❌ ไม่มี `LICENSE_SALT` (หลัง 2c) | — | — |
| **MBA** | `LICENSE_PRIVATE_KEY` | env (PKCS8 base64) | เซ็น / ออก / ต่อ / revoke |
| **MBA** | `LICENSE_PUBLIC_KEY` | env (SPKI base64) | verify了自己的 keys |

---

## 4. Error Cases (Fail Closed)

| กรณี | Result | ต้องทำ |
|------|--------|--------|
| ลายเซ็นผิด | `{ valid: false, error: "License signature verification failed" }` | ไม่ throw |
| Payload ถูกแก้ | `{ valid: false, error: "License signature verification failed"` (verify ไม่ผ่าน) | ไม่ throw |
| Key ไม่ตรง (public key อื่น) | `{ valid: false, error: "Invalid public key" }` | ตรวจสอบ match กับ `LICENSE_PUBLIC_KEY` |
| หมดอายุ | `{ valid: false, error: "License expired on ${expires_at}" }` | ใช้ `isExpired()` |
| v1 ผ่าน cutoff | `{ valid: false, error: "Legacy license format is no longer accepted"` | ใช้ `LICENSE_HMAC_ACCEPT_UNTIL` check |
| v1 หลัง 2c (ไม่มี env cutoff) | `{ valid: false, error: "unsupported_key_version" }` | **ปฏิเสธแบบสุภาพ ไม่ throw** — UI แสดง "license ต้องอัปเดต" |

---

## 5. Guard Rule ใหม่ (หลัง 2c)

| ไฟล์ | กฎ | ตรวจจาก |
|------|-----|----------|
| `scripts/guard-no-license-signing.mjs` | ห้ามมี `createPrivateKey`/`sign(` ที่อ่าน env ใน Core | scan ไฟล์ |
| `lib/license.ts` | ห้ามมี `getSigningSalt()` หลัง 2c | lint/inspection |
| `.env.example` | ห้ามมี `LICENSE_SALT` หลัง 2c | docs |

---

## 6. สิ่งที่ต้องไม่ปรากฏใน Core

| สิ่งที่ต้องไม่ปรากฏ | เหตุผล |
|--------------------|--------|
| `createHmac()` / `createPrivateKey()` / `sign()` | Core ห้ามเซ็น license (authority = MBA) |
| `LICENSE_SALT` env var | HMAC salt ใช้สำหรับ v1 ย้ายไป MBA |
| `MBS_LICENSE_KEY` env var | ใช้เฉพาะ verification; ค่าจริงอยู่ MBA |
| `LICENSE_PRIVATE_KEY` env var | Private key ต้องอยู่ MBA เท่านั้น |

---

## 7. Rollback Strategy (Fail Closed)

| เฟส | Rollback | ผล |
|------|----------|-----|
| 2a | `git revert <commit>` | กลับไป `verifyLicenseKey()` เดิม (verify v1) |
| 2b | revert MBA commit + คง env private key ไว้ (ไม่ลบ) | ไม่กระทบ Core |
| 2c | **`pnpm check:license-authority` ต้อง FAIL** หลัง revert — นี่คือพฤติกรรมที่ถูก | ไม่สามารถ revert ได้เมื่อ guard ตรวจจับการถอยกลับ |

---

## 8. คำตัดสินของฌอนต่อ S1–S5 (มีผลบังคับใช้)

| ข้อ | คำถาม | คำตอบในโค้ด |
|-----|--------|------------|
| **S1** | หลัง 2c เจอ v1 key ที่ลูกค้าใช้อยู่ → Core ต้อง fallback ยังไง? | **ปฏิเสธแบบสุภาพ ไม่ throw** — คืน `{ valid:false, reason:"unsupported_key_version" }` + log 1 บรรทัด (ห้าม log key/payload) |
| **S2** | ถ้า MBA ออก key ที่เซ็นด้วย private key ที่ไม่ตรงกับ `LICENSE_PUBLIC_KEY` ที่ Core มี | **reject ทันที** `reason:"signature_mismatch"` + log 1 บรรทัด (ระบุ key id/last 8 ตัวของลายเซ็น ไม่ใช่ key material) |
| **S3** | `LICENSE_HMAC_ACCEPT_UNTIL` — ค่าเริ่มต้นควรเป็นเมื่อไหร่? | **ห้ามมี default ในโค้ด** — ไม่ตั้ง env = **ปฏิเสธ v1 ทั้งหมด (fail closed)** |
| **S4** | ถ้า Core ถูกย้อนกลับด้วย `git revert` หลัง 2c → guard ต้อง exit 0 หรือไม่? | **`pnpm check:license-authority` ต้อง FAIL** — นี่คือพฤติกรรมที่ถูก ไม่ใช่บั๊ก |
| **S5** | ต้องมี test `pnpm test` ที่สแกนทั้ง repo ว่าไม่มี `createHmac`/`sign(` หรือไม่? | **ต้องมีและต้องรันใน `pnpm test`** — ขยาย `scripts/guard-no-license-signing.mjs` ให้จับพฤติกรรม |
