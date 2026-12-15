# AUDIT-CORE-001 Review — Commit 59f032df520092811431039921e966436874213e

- วันที่ตรวจ: 2026-12-10
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- Commit: `59f032df520092811431039921e966436874213e`
- ประเภท: read-only diff review
- ผลรวม: **FAIL**

## ผลตรวจแต่ละข้อ

| # | หัวข้อ | ผล | เหตุผล |
|---|---|---|---|
| 1 | ไม่มีช่องเซ็น license เหลือ (`createLicenseKey` / `createHmac`) | **FAIL** | commit ย้าย issuer ไป `_archives/license-cli/` แต่ไฟล์สองไฟล์ยังมี `crypto.createHmac()` และสร้าง `MBS.<payload>.<signature>` ได้จริง |
| 2 | VERIFY ทำงานเหมือนเดิม + `MBS_ADMIN_LICENSE_TOKEN` ถูกต้อง | **PASS** | runtime probe: valid key ได้ `200 valid:true`; token ผิดได้ `401`; missing token route ตอบ `503` |
| 3 | ไม่มีการลบ/แก้ข้อมูล license ใน DB | **PASS** | diff ไม่เพิ่ม SQL mutation ใน runtime code; การแก้คือลบ `UPDATE companies`/`INSERT subscription_events` จาก route เดิม |
| 4 | ไม่มี secret หลุดใน diff | **PASS** | ไม่มี token/key/private key/credential จริงใน added lines; มีเพียง placeholder/test value และชื่อ env |
| 5 | code standard + `410` + `LICENSE_AUTHORITY_MBA` | **PASS** | route ใช้ constant response, HTTP `410`, และ code `LICENSE_AUTHORITY_MBA`; lint/typecheck ผ่าน |
| 6 | test กันถอยหลังได้จริง | **FAIL** | guard/test ผ่าน แต่ guard สแกนเฉพาะ `app/ lib/ scripts/` ไม่ครอบ `_archives`; test เป็น source assertion และไม่มี runtime test สำหรับ direct route/VERIFY |

## หลักฐานข้อ 1

ไฟล์ที่ยังสามารถเซ็น license:

- [_archives/license-cli/issue-license.mjs](../../00-PRODUCTS/Micro-Business-Suite/_archives/license-cli/issue-license.mjs#L138)
- [_archives/license-cli/issue-license-quick.mjs](../../00-PRODUCTS/Micro-Business-Suite/_archives/license-cli/issue-license-quick.mjs#L135)

ทั้งสองไฟล์เรียก `crypto.createHmac("sha256", salt)` และสร้าง license key โดยตรง แม้ README ระบุว่า “ห้ามรัน” แต่ยังเป็น executable channel ที่สามารถใช้ได้

Guard [scripts/guard-no-license-signing.mjs](../../00-PRODUCTS/Micro-Business-Suite/scripts/guard-no-license-signing.mjs#L11) สแกนเฉพาะ `app`, `lib`, `scripts` จึงไม่จับไฟล์ใน `_archives`

ผล grep:

- พบ `createHmac` ใน archive issuer สองไฟล์
- พบการสร้าง key ด้วย `MBS.${payloadB64}.${signature}`
- `pnpm check:license-authority` ยังตอบ `OK`

## หลักฐานข้อ 2

Bridge [app/api/bridge/admin-license/route.ts](../../00-PRODUCTS/Micro-Business-Suite/app/api/bridge/admin-license/route.ts#L31):

- ต้องมี `MBS_ADMIN_LICENSE_TOKEN`
- ถ้าไม่ได้ตั้ง token ตอบ `503`
- token ผิดตอบ `401`
- action `VERIFY` ใช้ `verifyLicenseKey()` และ `getSigningSalt()`

Runtime probe ด้วย key ทดสอบที่เซ็นจาก salt ทดสอบ:

- `VERIFY` + token ถูกต้อง: `200`, `valid:true`
- `VERIFY` + token ผิด: `401`
- `ISSUE`, `RENEW`, `REVOKE` + token ถูกต้อง: `410` + `LICENSE_AUTHORITY_MBA`

## หลักฐานข้อ 3

Diff ลบ mutation เดิมออกจาก direct route และ bridge:

- ลบ `UPDATE companies SET ... license_key`
- ลบ `INSERT INTO subscription_events`
- ไม่มี SQL mutation ใหม่ใน runtime files ของ commit

จึงไม่มีการลบหรือแก้ license record จาก commit นี้

## หลักฐานข้อ 4

Secret scan ของ added lines ไม่พบ:

- AWS access key
- Google API key
- private key block
- GitHub token
- Stripe secret key
- license key จริง

ค่าใน `.env.example` และ test เป็น placeholder/test-only เท่านั้น

## หลักฐานข้อ 5

- [app/api/admin/customers/[id]/license/route.ts](../../00-PRODUCTS/Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts#L8) มี `LICENSE_AUTHORITY_MBA`
- [app/api/bridge/admin-license/route.ts](../../00-PRODUCTS/Micro-Business-Suite/app/api/bridge/admin-license/route.ts#L25) มี `LICENSE_AUTHORITY_MBA`
- retired actions ตอบ `410`
- `pnpm lint`: exit 0
- `pnpm exec tsc --noEmit`: exit 0

## หลักฐานข้อ 6

Test ที่เพิ่ม/แก้ใน [tests/admin-license-bridge.test.mjs](../../00-PRODUCTS/Micro-Business-Suite/tests/admin-license-bridge.test.mjs#L27):

- ตรวจ source ว่ามี `verifyLicenseKey`, ไม่มี `createLicenseKey/createHmac`
- ตรวจมี `LICENSE_AUTHORITY_MBA` และ `status: 410`
- ไม่ตรวจ `_archives`
- ไม่ยิง direct route จริง
- ไม่ยิง VERIFY จริง

Guard [scripts/guard-no-license-signing.mjs](../../00-PRODUCTS/Micro-Business-Suite/scripts/guard-no-license-signing.mjs#L11) ก็ไม่สแกน `_archives`

## ผลรัน

- `pnpm check:license-authority`: PASS
- focused license test: 4/4 PASS
- `pnpm test`: 74 PASS, 20 SKIP, 0 FAIL
- `pnpm lint`: exit 0; มี warnings เดิมใน repo
- `pnpm exec tsc --noEmit`: exit 0
- runtime bridge probe: PASS สำหรับ VERIFY/auth/410

## ผลสรุป

**FAIL**

Commit ยังไม่ผ่านเกณฑ์ “ไม่มีช่องเซ็น license เหลือ” เพราะ archive issuer สามารถรันและเซ็น key ได้จริง และ guard/test ยังไม่ป้องกันช่องทางนี้
