# TASK-CORE-002 — เปลี่ยน License Authority เป็น Asymmetric (Ed25519)

**ที่มา:** `reports/AUDIT-CORE-001-review-round2.md` §2–§3 (ฌอนพิสูจน์ bypass ได้จริง)
**ผู้รับผิดชอบ:** Devin + Cursor (Core) / Iceman (MBA adapter ถ้าจำเป็น) · **ผู้ตรวจ:** ธาร (security) → ฌอน (ตรวจรับ)
**Repo:** `00-PRODUCTS/Micro-Business-Suite` (Core) + `00-PRODUCTS/Micro-Business-Admin` (MBA = authority)
**สถานะ:** เปิดงาน 2026-12-11 (พี่ฆังอนุมัติ) — **ห้ามเริ่มเขียนโค้ดก่อน spec 3 ไฟล์ผ่าน**

---

## 1. ปัญหาที่ต้องปิด (หลักฐานจาก CORE-001)

CORE-001 ปิด "ปุ่ม" ออก license ในโค้ด Core สำเร็จ แต่ **ความสามารถยังอยู่**:

| ข้อเท็จจริง | หลักฐาน |
|---|---|
| Core ถือ `LICENSE_SALT` (64 ตัวอักษร) | `.env.local` (ตรวจแค่ว่ามี) |
| algorithm เซ็นอยู่ใน source ที่อ่านได้ | `lib/license.ts:52` `hmacSignature()` |
| HMAC = symmetric → กุญแจตรวจ = กุญแจเซ็น | `verifyLicenseKey(key, salt)` |
| พิสูจน์แล้ว: ไฟล์ signer ที่ไม่ใช้คำว่า `license` หลบ guard ได้ และ key ที่ mint ผ่าน `verifyLicenseKey` เป็น `ENTERPRISE / max_users 9999` | `AUDIT-CORE-001-review-round2.md` §2 |

**สรุป:** ตราบใด Core ถือ secret ที่ใช้เซ็นได้ → "Core ออก license ไม่ได้" เป็นคำกล่าวอ้างที่ไม่จริง

## 2. เป้าหมาย

Core **verify ได้อย่างเดียว — พิสูจน์ได้ทางคณิตศาสตร์ว่าเซ็นไม่ได้** โดยไม่ต้องเชื่อวินัยของคนเขียนโค้ด

## 3. การออกแบบ (ต้องได้ตามนี้)

### 3.1 รูปแบบ key v2
```
MBS2.<payload_b64url>.<sig_b64url>
```
- `sig` = Ed25519 detached signature ของ **bytes ของ `payload_b64url`** (ไม่ใช่ของ JSON ดิบ — กัน whitespace/key-order เพี้ยน)
- payload เดิมยังใช้ได้ (fields เดิม ไม่เปลี่ยน schema)
- v1 (`MBS.<payload>.<hmac>`) ยังต้อง verify ได้ช่วงเปลี่ยนผ่าน

### 3.2 ใครถืออะไร
| ฝั่ง | ถือ | ทำอะไรได้ |
|---|---|---|
| MBA | **private key** (Ed25519, PKCS8 base64 ใน env `LICENSE_PRIVATE_KEY`) | เซ็น / ออก / ต่อ / revoke |
| Core | **public key** (SPKI base64 ใน env `LICENSE_PUBLIC_KEY`, รองรับหลายดอกคั่นด้วย `,` เพื่อ rotate) | verify เท่านั้น |
| Core | ❌ ไม่ถือ private key, ❌ ไม่ถือ `LICENSE_SALT` หลังเฟส 2c | — |

### 3.3 กติกา verify
- `crypto.verify(null, Buffer.from(payloadB64,"base64url"), publicKey, sig)` — ไม่มีทางเซ็นจากฝั่งนี้
- ลายเซ็นผิด / payload ถูกแก้ / key ไม่ตรง / หมดอายุ → `valid:false` พร้อมเหตุผล (ห้าม throw หลุด)
- v1 รับได้เฉพาะเมื่อ **ยังไม่ถึง `LICENSE_HMAC_ACCEPT_UNTIL`** (ISO date ใน env) — ผ่านวันนั้น = ปฏิเสธทันที
- ห้าม log key material หรือ payload ดิบทั้งก้อน

## 4. แบ่งเฟส (ห้ามข้าม)

### เฟส 2a — Core verify v2 + dual verify (ไม่แตะ DB, ไม่แตะ MBA)
- เพิ่ม `verifyLicenseKeyV2()` + dispatch ตาม prefix ใน `lib/license.ts`
- v1 path เดิมไม่แก้พฤติกรรม (ลูกค้าปัจจุบันใช้ได้)
- test: fixture ที่ generate keypair ชั่วคราวใน test (ไม่ใช้ key จริง)
- **ยังไม่ลบ HMAC** (ยังต้อง verify v1)

### เฟส 2b — MBA ออก v2
- `MBA/lib/license-service.ts` ใช้ private key จาก env เซ็น v2
- UI/license verify ของ MBA แสดง key version
- **ห้ามออก key ให้ลูกค้าจริงในเฟสนี้** (เป็น ops step ที่พี่ฆังอนุมัติทีละราย)

### เฟส 2c — ตัด v1 (หลังพี่ฆังยืนยันว่าลูกค้าทุกรายได้ v2 แล้ว)
- ลบ v1 verify + `LICENSE_SALT` ออกจาก Core (env + โค้ด)
- เพิ่ม guard rule: Core ห้ามมี `createPrivateKey`/`sign(` ที่อ่าน env
- เอกสาร `LICENSE_STANDARD` N1 + README ปรับข้อความ "Core ออก license ไม่ได้จริง"

## 5. ห้ามทำ

- ห้ามใส่ private key / passphrase ลง Core, fixture ที่ commit, log, รายงาน
- ห้าม push / deploy / แตะ prod DB / `.env*` / `05-SECRETS`
- ห้ามเปลี่ยน payload format จนกว่าจะมี migration note
- ห้ามออก key v2 ให้ลูกค้าจริงเอง (ops + owner เท่านั้น)
- ห้ามลบ v1 ก่อนพี่ฆังอนุมัติเฟส 2c

## 6. เกณฑ์ตรวจรับ

1. Core ไม่มีทางสร้างลายเซ็น: `grep -rn "createPrivateKey\|crypto\.sign\|sign("` ใน Core scope = มีเฉพาะใน test fixture ที่ generate ในหน่วยความจำ (ระบุ path ในรายงาน)
2. test พิสูจน์: key ที่ประกอบเองใน Core (ใช้ public key ที่มี) → `verifyLicenseKeyV2` = `valid:false`
3. test: v2 ที่เซ็นด้วย private key ของ fixture → `valid:true`; แก้ payload 1 ตัวอักษร → `valid:false`; เซ็นด้วย key อื่น → `valid:false`
4. test: v1 ยังผ่านก่อน cutoff / หลัง cutoff → `valid:false`
5. `pnpm typecheck` · `pnpm lint` (0 errors) · `pnpm test` ผ่าน · `pnpm check:license-authority` exit 0
6. รายงานมีตาราง before/after + path:line ทุกข้อ + ระบุว่า "Core เซ็นไม่ได้เพราะอะไร" แบบพิสูจน์ได้

## 7. Spec ก่อนโค้ด (Kiro ทำ — ตามที่พี่ฆังสั่ง 2026-12-11)

Kiro เขียน 3 ไฟล์ที่ `Developer-Team/specs/CORE-002/`:
- `requirements.md` — พฤติกรรมที่ต้องได้/ไม่ได้, env ที่ใช้, timeline 2a–2c, สิ่งที่ห้าม
- `design.md` — โครงฟังก์ชัน, signature scheme, key handling, error cases, guard rule ใหม่
- `tasks.md` — แตกงานเป็นข้อ ๆ ต่อเฟส พร้อมไฟล์เป้าหมาย + คำสั่งตรวจ

**ฌอนยังเป็นเจ้าของ "เกณฑ์ตรวจรับ"** (§6) — Kiro เขียนSpec, Dev ทำ, ฌอนตัดสิน — คนเขียน spec ห้ามเป็นคนตัดสินผ่านเอง

## 8. Rollback

- เฟส 2a: `git revert <commit>` → กลับไป verify v1 เดิม (ไม่กระทบลูกค้า)
- เฟส 2b: revert MBA commit + คง env private key ไว้ (ไม่ลบ)
- เฟส 2c: **ห้าม revert** หลังออก v2 ให้ลูกค้าแล้ว — ต้องคง public key ไว้อย่างน้อย 1 release cycle

## 9. 2c Readiness Checklist (พี่ฆังเป็นคนเปิด/ปิดด่านนี้ — ห้าม AI เริ่มเอง)

2c = บังคับ cutoff v1 (`LICENSE_HMAC_ACCEPT_UNTIL`) และถอด fallback — **ห้ามเริ่มจนครบทุกข้อ**:

- [ ] 1. ลูกค้าทุกรายที่ใช้งานอยู่มี key v2 แล้ว (รายการจริงจาก MBA — ไม่ใช่ประมาณ)
- [ ] 2. `LICENSE_PUBLIC_KEY` ถูกตั้งใน Core production env แล้ว (พี่ฆังทำใน Dashboard เอง)
- [ ] 3. พี่ฆังกำหนดวัน `LICENSE_HMAC_ACCEPT_UNTIL` **เอง** — ห้ามมี default ในโค้ด (S3: ไม่ตั้ง = ปฏิเสธ v1)
- [ ] 4. `TASK-CORE-003` ปิดครบ (verify ไม่ throw, finite-number, guard bypass) — สถานะ 2026-12-11: ผ่าน local
- [ ] 5. มี rollback plan ที่ทดสอบแล้ว: revert ได้ภายใน 1 คำสั่ง และคง public key ไว้ ≥ 1 release cycle (§8)
- [ ] 6. มี test สแกนพฤติกรรมใน `pnpm test` ที่พิสูจน์ว่า: หลัง cutoff v1 = `{valid:false, reason:"unsupported_key_version"}`, ห้าม fallback HMAC; revert แล้ว guard ต้อง FAIL

**สถานะ 2026-12-11:** ข้อ 4 ผ่าน (local) · ข้อ 1–3, 5–6 ยังไม่ครบ → **2c ยังปิด**
