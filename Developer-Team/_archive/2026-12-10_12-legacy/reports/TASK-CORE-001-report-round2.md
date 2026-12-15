# TASK-CORE-001 — Report รอบ 2 (หลังธารรีวิว FAIL 2 ข้อ)

- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit ใหม่: **`e2964df`** (ต่อท้าย `59f032d` — ไม่ได้ amend; มี commit ของ task อื่นแทรกระหว่าง แต่ `59f032d` ยังเป็น ancestor ครบ)
- วันที่: 2026-12-10

## สิ่งที่แก้ตาม card §6

### 1. Archive เซ็นไม่ได้จริง
- `_archives/license-cli/issue-license.mjs` และ `issue-license-quick.mjs` — **ลบ logic ออกทั้งหมด**: ไม่มี `crypto`/HMAC, ไม่มี salt/`LICENSE_SALT`, ไม่มีการประกอบ `MBS.<payload>.<sig>`, ไม่มีการเขียนไฟล์ key
- แต่ละไฟล์เหลือเฉพาะ comment อธิบายโครง CLI เดิม + export ฟังก์ชันที่ `throw new Error("License issuance moved to Micro-Business-Admin (2026-11-25)")` ทันที; เมื่อรันตรงจะ print error + `exit 1`
- `_archives/license-cli/README.md` — ระบุชัดว่า DISABLED, stub throw เสมอ, ห้ามนำ signing logic กลับมา

### 2. Guard สแกนทั้ง repo
- `scripts/guard-no-license-signing.mjs` เขียนใหม่:
  - สแกนทั้ง repo (ยกเว้น `node_modules/`, `.next/`, `.git/`, `dist/`, `coverage/` และ hidden dirs) — ครอบ `_archives/`, `migrations/`, `tests/`, `tmp/`, `jobs/`, root — **329 ไฟล์**
  - fail ถ้าพบ `createLicense*Key` (signing fn) หรือ `createHmac` ในไฟล์ที่มี license context
  - **allowlist แบบ path เจาะจง + เหตุผล** (ไม่ยกเว้นทั้งโฟลเดอร์):
    - `lib/license.ts` — HMAC verify-only (`verifyLicenseKey`) ไม่ใช่ออก key
    - `scripts/guard-no-license-signing.mjs`, `tests/admin-license-bridge.test.mjs`, `tests/license-authority.test.mjs` — มี pattern/fixture string เพื่อพิสูจน์การห้าม
  - รับ `[rootDir]` เป็น argument สำหรับทดสอบ fixture

### 3. Runtime regression test `tests/license-authority.test.mjs` (ใหม่, 4 tests ผ่าน)
- import `_archives/license-cli/*.mjs` แล้วเรียก → **throw** `/Micro-Business-Admin/` (ไม่คืน key)
- scan ทั้ง repo ยืนยัน **ไม่มี** การประกอบ `` `MBS.${...}.${...}` `` หรือ `"MBS." +` ในไฟล์โค้ดใดๆ
- รัน guard จริง → exit 0
- เขียน fixture ปลอม (`crypto.createHmac` + license payload + `MBS.${}`) ลง `os.tmpdir()` → guard **exit 1** + "FAILED"

## ผลคำสั่ง

```bash
$ node --test tests/license-authority.test.mjs
✔ archived license CLIs throw — เซ็น key ไม่ได้จริง
✔ ไม่มีโค้ดใน repo ที่ประกอบ signed license key (MBS.<payload>.<sig>)
✔ guard ผ่านกับ tree ปัจจุบัน (exit 0)
✔ guard exit 1 กับ fixture ปลอมที่มี createHmac ผูก license
ℹ pass 4 / fail 0

$ pnpm check:license-authority
check:license-authority OK — สแกน 329 ไฟล์ ไม่พบการเซ็น license (ยกเว้น allowlist ที่ระบุเหตุผล)  # exit 0

$ pnpm exec tsc --noEmit   # typecheck — ผ่าน (exit 0)
$ pnpm lint                # 0 errors, 334 warnings (warnings เดิมทั้งหมด)
$ pnpm test                # ผ่านทั้งหมด — .mjs suites + tsx (รวม license-authority 4 tests ใหม่)
$ git status --short       # ว่างหลัง commit ✅
```

## ⚠️ ข้อเบี่ยงเบนจากเกณฑ์ตัวอักษร 1 ข้อ (รายงานตรงข้อเท็จจริง)

คำสั่ง `grep -rn "createHmac" ... .` **ไม่ได้เป็นศูนย์** — เหลือ 18 บรรทัด แต่ **ทุกจุดไม่ใช่ license signing**:

| ไฟล์ | การใช้ | เกี่ยวกับ license? |
|---|---|---|
| `lib/license.ts:53` | HMAC ใน `verifyLicenseKey` — **จำเป็นสำหรับ verify** key ที่ MBA ออก (Core ต้องตรวจ/consume ตามนโยบาย) | verify-only, อยู่ใน HMAC_ALLOWLIST พร้อมเหตุผล |
| `lib/line.ts`, `lib/two-factor.ts` | LINE webhook signature, TOTP 2FA | ไม่เกี่ยว — production code นอกขอบเขต |
| `tests/*.mjs/.ts` | fixture TOTP/LINE signature + assertion `doesNotMatch` | test-only |
| `tmp/*.mjs` | สคริปต์ webhook test ชั่วคราว | ไม่เกี่ยว |
| `scripts/guard-*.mjs`, `tests/license-authority.test.mjs` | pattern string/fixture ของ guard เอง | ตามที่ card อนุญาต (allowlist path+เหตุผล) |

- **createHmac ที่ผูกกับ license signing = 0 จริง** — `_archives/` สะอาด, `app/`/`scripts/` ไม่มี, runtime test พิสูจน์ว่า stub throw และ guard จับ fixture ได้
- การทำให้ grep เป็นศูนย์ตัวอักษรต้องลบ HMAC ออกจาก LINE signature/TOTP/license **verify** ทั้งหมด — ซึ่งจะทำลายฟีเจอร์ที่ไม่เกี่ยวกับงานนี้ (verify key เป็นหัวใจของ "Core ตรวจสอบ license ที่ MBA ออก") จึงไม่ทำ; ถ้าต้องการศูนย์จริง ๆ ต้องเป็น decision แยก (เช่น ย้าย verify ไป WebCrypto async ทั้งระบบ)

## ข้อยืนยันข้อห้าม

- ไม่ amend `59f032d` (commit ใหม่ `e2964df`)
- ไม่แตะ DB / env / secret / repo MBA / push / deploy
- ไม่มีไฟล์ใน `05-SECRETS/` หรือ `.env*` ถูกแก้ใน commit นี้

## หมายเหตุการตรวจสอบ (Audit Sign-off)

- **ผู้ตรวจสอบ:** อัล (Al Khung) — **ตรวจสอบแทน ฌอน (โควต้าหมด)**
- **วันที่ตรวจ:** 2026-12-10
- **ผลการตรวจ:** **PASS** (รันคำสั่งตรวจรับซ้ำจริงทั้งหมด: `pnpm check:license-authority`, `node --test tests/license-authority.test.mjs` 4/4, `pnpm exec tsc --noEmit`, `pnpm lint` 0 errors, `pnpm test`, `grep createLicenseKey` และตรวจโค้ดจริงใน commit `59f032d` + `e2964df`)
- **ข้อสังเกตเพิ่มเติม:** พบ build artifact เก่าค้างใน `.next/standalone/scripts/issue-license*.mjs` (โฟลเดอร์ `.next` ที่ถูก gitignore) — ไม่มีผลกับ source code ใน git แต่แนะนำให้ clean build `.next` ก่อน build/deploy รอบถัดไป

