# CORE-002 — Tasks

**Repo:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite`  
**Spec:** `Developer-Team/specs/CORE-002/requirements.md`, `design.md`  
**คำตัดสินของฌอน:** `Developer-Team/specs/CORE-002/DECISIONS-S1-S5.md` (มีผลบังคับใช้)  
**อ้างอิง:** `TASK-CORE-002-asymmetric-license-signing.md:4` (แบ่งเฟส), `lib/license.ts:1-213`, `tests/license-authority.test.mjs`

---

## เฟส 2a — Core verify v2 + dual verify (ไม่แตะ DB, ไม่แตะ MBA)

### 2a.1 เพิ่ม `verifyLicenseKeyV2()` ใน `lib/license.ts`
- [ ] สร้าง `verifyLicenseKeyV2(key: string): LicenseVerifyResult` ที่ใช้ Ed25519 verify
- [ ] แยก `MBS2.` prefix แล้ว parse payload + sig ด้วย base64url
- [ ] ใช้ `crypto.verify(null, Buffer.from(payloadB64,"base64url"), publicKey, sig)`
- [ ] ตรวจสอบ public key จาก `LICENSE_PUBLIC_KEY` env (รองรับหลายดอกคั่นด้วย `,`)
- [ ] ใช้ `validateLicensePayload()` + `isExpired()` เหมือน v1
- [ ] Return `{ valid, payload?, error? }` — **ห้าม throw**
- **ตรวจ:** `pnpm typecheck` · `pnpm lint` (0 errors)
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/lib/license.ts:1-213`

### 2a.2 เพิ่ม `getPublicKey()` utility ใน `lib/license.ts`
- [ ] สร้าง `getPublicKey(): Buffer[]` แยก public keys (คั่นด้วย `,`)
- [ ] ใช้ `Buffer.from(process.env.LICENSE_PUBLIC_KEY ?? "", "base64")`
- [ ] รองรับหลาย public keys เพื่อ rotate
- **ตรวจ:** `pnpm typecheck`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/lib/license.ts:1-213`

### 2a.3 อัปเดต `requireActiveLicense()` และ `verifyConfiguredLicense()` ใน `lib/license.ts`
- [ ] แยกตรวจสอบ prefix (`MBS.` = v1, `MBS2.` = v2)
- [ ] เรียก `verifyLicenseKeyV2()` สำหรับ v2, `verifyLicenseKey()` สำหรับ v1
- [ ] Return result ตรงไป (ไม่เปลี่ยนพฤติกรรม)
- **ตรวจ:** `pnpm typecheck`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/lib/license.ts:1-213`

### 2a.4 สร้าง test fixture ใน `tests/license-authority.test.mjs`
- [ ] สร้าง `generateKeyPair()` ใน test (in-memory, ไม่ commit)
- [ ] ใช้ `crypto.generateKeyPair("ed25519", ...)` หรือ `node:crypto` Ed25519 API
- [ ] สร้าง v2 key: `MBS2.<payload>.<sig>` ด้วย private key ชั่วคราว
- [ ] Test: `verifyLicenseKeyV2(fixtureKey)` → `valid: true`
- [ ] Test: แก้ payload 1 ตัวอักษร → `valid: false`
- [ ] Test: ใช้ public key อื่น → `valid: false`
- **ตรวจ:** `node --test tests/license-authority.test.mjs`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/tests/license-authority.test.mjs`

### 2a.5 รัน `pnpm check:license-authority`
- [ ] Guard ต้องผ่าน (exit 0)
- [ ] ไม่พบ `createHmac`/`sign(` ที่ผูกกับ license นอก allowlist
- **ตรวจ:** `pnpm check:license-authority`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/scripts/guard-no-license-signing.mjs`

---

## เฟส 2b — MBA ออก v2 (ไม่แตะ Core, ไม่ออกให้ลูกค้าจริง)

### 2b.1 สร้าง `MBA/lib/license-service.ts`
- [ ] สร้าง `signLicense(payload: LicensePayload, privateKey: string): string` สำหรับ v2
- [ ] ใช้ `crypto.sign(null, Buffer.from(payloadB64,"base64url"), privateKeyBuffer)`
- [ ] Return `MBS2.<payloadB64>.<sigB64url>`
- **ตรวจ:** `pnpm typecheck` · `pnpm lint`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Admin/lib/license-service.ts`

### 2b.2 อัปเดต MBA UI ให้แสดง key version
- [ ] แสดง badge `v1` หรือ `v2`  beside license key ที่ออก
- [ ] ตัวอย่าง: `License Key: MBS2.xxxxxxxx... (v2)`
- **ตรวจ:** ทดสอบ UI เอง
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Admin/app/(admin)/licenses/...`

### 2b.3 ห้ามออก key ให้ลูกค้าจริง
- [ ] ไม่มี UI ให้ user สมัครเอง → ออกเฉพาะผ่าน ops + owner
- [ ] ต้องมี confirm modal ของพี่ฆัง
- **ตรวจ:** ทดสอบ UI เอง
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Admin/app/(admin)/licenses/...`

---

## เฟส 2c — ตัด v1 (หลังพี่ฆังยืนยันว่าลูกค้าทุกรายได้ v2 แล้ว)

### 2c.1 ลบ `LICENSE_SALT` จาก Core
- [ ] ลบ env var ออก (ไม่ใช้แล้วหลัง cutoff)
- [ ] ลบ `getSigningSalt()` ออกจาก `lib/license.ts`
- [ ] อัปเดต `verifyConfiguredLicense()` ให้ไม่เรียก salt
- **ตรวจ:** `pnpm typecheck`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/lib/license.ts:1-213`

### 2c.2 อัปเดต `verifyLicenseKey()` ให้ตรวจสอบ cutoff
- [ ] ถ้า `new Date() > LICENSE_HMAC_ACCEPT_UNTIL` → return `valid: false` ทันที
- [ ] Error message: `Legacy license format is no longer accepted`
- **ตรวจ:** `node --test tests/license-authority.test.mjs`
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/lib/license.ts:1-213`

### 2c.3 อัปเดต guard rule (ขยาย `scripts/guard-no-license-signing.mjs`)
- [ ] เพิ่ม rule: Core ห้ามมี `createPrivateKey`/`sign(` ที่อ่าน env
- [ ] เพิ่ม rule: ห้ามมี `LICENSE_SALT` หลังเฟส 2c
- [ ] **ขยายให้จับพฤติกรรม** `createHmac(` · `createPrivateKey(` · `crypto.sign(` · `.sign(` ที่ผูกกับ license (ไม่ใช่แค่สแกนชื่อไฟล์)
- **ตรวจ:** `pnpm check:license-authority` exit 0 (ก่อน revert)
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/scripts/guard-no-license-signing.mjs`

### 2c.4 อัปเดตเอกสาร
- [ ] ปรับ `docs/LICENSE_STANDARD.md` ข้อความ "Core ออก license ไม่ได้จริง"
- [ ] เพิ่ม section: "Asymmetric key (Ed25519) — v2 key format"
- [ ] เพิ่ม `docs/AUDIT-CORE-002-migration.md` สรุป before/after + path:line
- **ตรวจ:** อ่าน docs เอง
- **ไฟล์:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite/docs/LICENSE_STANDARD.md`, `docs/AUDIT-CORE-002-migration.md`

---

## ตรวจสอบทั้งหมด (ก่อนส่ง)

| # | คำสั่ง | ผลที่คาด |
|---|---------|-----------|
| T1 | `cd /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite && pnpm typecheck` | 0 errors |
| T2 | `cd /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite && pnpm lint` | 0 errors |
| T3 | `cd /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite && node --test tests/license-authority.test.mjs` | ผ่านทั้งหมด |
| T4 | `cd /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite && pnpm check:license-authority` | exit 0 (ก่อน revert) |
| T5 | **หลัง revert 2c:** `pnpm check:license-authority` | ต้อง **FAIL** — นี่คือพฤติกรรมที่ถูก |

---

## ช่องที่ต้องให้ ฌอนตัดสิน (คำตอบใน DECISIONS-S1-S5.md)

| ข้อ | คำถาม | คำตอบ (มีผลบังคับใช้) |
|-----|--------|---------------------|
| **S1** | หลัง 2c เจอ v1 key ที่ลูกค้าใช้อยู่ → Core ต้อง fallback ยังไง? | **ปฏิเสธแบบสุภาพ ไม่ throw** — คืน `{ valid:false, reason:"unsupported_key_version" }` + log 1 บรรทัด (ห้าม log key/payload) · UI แสดง "license ต้องอัปเดต" |
| **S2** | ถ้า MBA ออก key ที่เซ็นด้วย private key ที่ไม่ตรงกับ `LICENSE_PUBLIC_KEY` ที่ Core มี | **reject ทันที** `reason:"signature_mismatch"` + log 1 บรรทัด (ระบุ key id/last 8 ตัวของลายเซ็น ไม่ใช่ key material) |
| **S3** | `LICENSE_HMAC_ACCEPT_UNTIL` — ค่าเริ่มต้นควรเป็นเมื่อไหร่? | **ห้ามมี default ในโค้ด** — ไม่ตั้ง env = **ปฏิเสธ v1 ทั้งหมด (fail closed)** · วันที่ต้องมาจากพี่ฆังเท่านั้น |
| **S4** | ถ้า Core ถูกย้อนกลับด้วย `git revert` หลัง 2c → guard ต้อง exit 0 หรือไม่? | **`pnpm check:license-authority` ต้อง FAIL** — นี่คือพฤติกรรมที่ถูก ไม่ใช่บั๊ก (guard ต้องตรวจจับการถอยกลับ) |
| **S5** | ต้องมี test `pnpm test` ที่สแกนทั้ง repo ว่าไม่มี `createHmac`/`sign(` หรือไม่? | **ต้องมีและต้องรันใน `pnpm test`** — ขยาย `scripts/guard-no-license-signing.mjs` ให้จับพฤติกรรม ไม่ใช่แค่สแกนชื่อไฟล์ |
