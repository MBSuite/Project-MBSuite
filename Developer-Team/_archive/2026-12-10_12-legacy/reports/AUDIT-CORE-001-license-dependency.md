# AUDIT-CORE-001 — License Dependency ก่อนปิด Core ISSUE/RENEW

- วันที่ตรวจ: 2026-12-10
- ขอบเขต: `00-PRODUCTS/` 8 repo ที่ไม่ใช่ Core/MBSuite.Dev
- ประเภท: read-only audit
- เป้าหมาย: ตรวจ dependency ก่อนปิดการออก/ต่อ license ฝั่ง Core

## สรุปผู้บริหาร

**สรุปท้าย: ปลอดภัยที่จะปิด**

การปิด `ISSUE`/`RENEW` ฝั่ง Core ไม่ทำให้ flow ออก/ต่อ license ของ MBA พัง เพราะ MBA มี implementation, API, UI และ signing authority ของตัวเองอยู่แล้ว ไม่มี runtime code ใน 8 repo ที่เรียก Core bridge เพื่อออก/ต่อ license ในปัจจุบัน โมดูลทั้ง 7 repo ใช้ license เป็น verify-only และเรียก MBA โดยตรง

เงื่อนไข: ต้องปิด endpoint/UI/CLI ของ Core พร้อมกัน และคง `VERIFY` ของ bridge กับ `MBS_ADMIN_LICENSE_TOKEN` ไว้ เพราะยังมีหน้าที่ตรวจ license

## วิธีตรวจ

- ค้น `createLicenseKey`, `issueLicense`, `renewLicense`, `crypto.createHmac`, `MBS_ADMIN_LICENSE_TOKEN`, `/api/bridge/admin-license`, และ endpoint issue/renew ในโค้ด runtime ของ 8 repo
- ตรวจ import/call graph ของ MBA bridge client
- แยก runtime code จาก test/documentation/archive
- ไม่แตะไฟล์ใด ๆ นอก report นี้

## 1. จุดที่เรียก `createLicenseKey` / เซ็น license key

| Repo/ไฟล์ | หน้าที่ | สถานะ |
|---|---|---|
| [Micro-Business-Admin/lib/license-authority.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/license-authority.ts#L61) | สร้าง HMAC-SHA256 และ key | Active authority ของ MBA |
| [Micro-Business-Admin/lib/license-service.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/license-service.ts#L152) | `issueLicense()` เรียก signer | Active |
| [Micro-Business-Admin/lib/license-service.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/license-service.ts#L190) | `renewLicense()` เรียก signer | Active |
| [Micro-Business-Suite/lib/license.ts](../../00-PRODUCTS/Micro-Business-Suite/lib/license.ts#L76) | signer ของ Core | ต้องปิด |
| [Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts](../../00-PRODUCTS/Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts#L85) | ISSUE/RENEW แบบ direct | ต้องปิด |
| [Micro-Business-Suite/app/api/bridge/admin-license/route.ts](../../00-PRODUCTS/Micro-Business-Suite/app/api/bridge/admin-license/route.ts#L221) | ISSUE/RENEW/REVOKE ผ่าน bridge | ISSUE/RENEW ต้องปิด; VERIFY ต้องคง |

ผลค้น `createLicenseKey(` ใน 8 repo ที่ตรวจพบเฉพาะ:

- MBA: signer และ issue/renew service
- Core: direct route และ bridge route

ไม่พบ `createLicenseKey` หรือการสร้าง HMAC ของ license ใน 7 โมดูล/Contracts

## 2. โค้ดใน 8 repo ที่พึ่ง Core เรื่องออก/ต่อ license

### Runtime dependency ที่ใช้งานจริง

**ไม่พบ**

ค้น `callCoreAdminLicense()`, import `lib/bridge-client`, และ `/api/bridge/admin-license` ใน runtime code ของ 8 repo พบว่า:

- [Micro-Business-Admin/lib/bridge-client.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/bridge-client.ts#L77) มี client ที่เรียก Core bridge และใช้ `MBS_ADMIN_LICENSE_TOKEN`
- ไม่มีไฟล์ runtime ใด import client นี้
- ไม่มีจุดใดเรียก `callCoreAdminLicense()`
- API issue/renew ของ MBA เรียก `issueLicense`/`renewLicense` ใน [Micro-Business-Admin/lib/license-service.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/license-service.ts#L152) โดยตรง ไม่ผ่าน Core

ดังนั้น bridge client เป็นโค้ดค้าง/legacy เท่านั้น ไม่ใช่ dependency ของ flow ปัจจุบัน

### ราย repo

| Repo | โค้ด license ที่พบ | พึ่ง Core ISSUE/RENEW หรือไม่ |
|---|---|---|
| Micro-Business-Admin | Issue/Renew API และ UI; signer ใน MBA | ไม่พึ่ง Core; ออก/ต่อโดยตรง |
| Micro-Business-Contracts | Contract ของ `POST /api/license/verify` เท่านั้น | ไม่พึ่ง Core |
| Micro-Business-FNB | ไม่พบ runtime license signing/issue/renew | ไม่พึ่ง Core |
| Micro-Business-Hotel | ไม่พบ runtime license signing/issue/renew | ไม่พึ่ง Core |
| Micro-Business-Pharmacy | ส่ง key ไป MBA verify และเก็บ key ในร้าน | ไม่พึ่ง Core; verify-only |
| Micro-Business-Rental | ไม่พบ runtime license signing/issue/renew | ไม่พึ่ง Core |
| Micro-Business-Retail | ส่ง key ไป MBA verify และเก็บ key ในร้าน | ไม่พึ่ง Core; verify-only |
| Micro-Business-Service | ไม่พบ runtime license signing/issue/renew | ไม่พึ่ง Core |

หลักฐาน verify-only ที่สำคัญ:

- [Micro-Business-Pharmacy/lib/license.ts](../../00-PRODUCTS/Micro-Business-Pharmacy/lib/license.ts#L52) เรียก `MBA_LICENSE_VERIFY_URL`
- [Micro-Business-Retail/lib/license.ts](../../00-PRODUCTS/Micro-Business-Retail/lib/license.ts#L46) เรียก `MBA_LICENSE_VERIFY_URL`
- [Micro-Business-Admin/app/api/license/verify/route.ts](../../00-PRODUCTS/Micro-Business-Admin/app/api/license/verify/route.ts#L17) เป็น authority สำหรับ verify

## 3. `MBS_ADMIN_LICENSE_TOKEN` ใช้ทำอะไร

### ฝั่ง Core

- [Micro-Business-Suite/app/api/bridge/admin-license/route.ts](../../00-PRODUCTS/Micro-Business-Suite/app/api/bridge/admin-license/route.ts#L130) อ่าน token และตรวจ Bearer authentication สำหรับทุก action ของ bridge
- `proxy.ts` whitelist endpoint นี้ แต่ authorization ที่แท้จริงอยู่ใน route
- เมื่อปิด ISSUE/RENEW แล้ว token ยังคงจำเป็นต้องสำหรับ `VERIFY`

### ฝั่ง MBA

- [Micro-Business-Admin/lib/bridge-client.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/bridge-client.ts#L78) ใช้ token เป็น Bearer token เรียก Core bridge
- ไม่มี runtime import/call ของ client นี้ จึงไม่มี flow ปัจจุบันที่ใช้ token
- [Micro-Business-Admin/lib/env.ts](../../00-PRODUCTS/Micro-Business-Admin/lib/env.ts#L159) ตรวจความแข็งแรงของ token สำหรับ legacy bridge
- `.env.example`, tests และ docs มีชื่อ token แต่ไม่ใช่ runtime dependency ของ issue/renew ปัจจุบัน

สรุป: `MBS_ADMIN_LICENSE_TOKEN` ไม่ใช่ secret สำหรับ signer ของ MBA; เป็น bridge authentication ระหว่าง MBA และ Core แบบ legacy และยังต้องคงไว้สำหรับ Core `VERIFY`

## 4. Flow ที่จะพังถาปิด Core ISSUE/RENEW

### Flow ที่พังตามเจตนา

1. Core admin UI ออก/ต่อ license
   - ปุ่ม [ออก key/ต่ออายุ](../../00-PRODUCTS/Micro-Business-Suite/app/admin/customers/page.tsx#L356)
   - modal [POST `/api/admin/customers/{id}/license`](../../00-PRODUCTS/Micro-Business-Suite/app/admin/customers/page.tsx#L473)
   - ถ้า endpoint ปิดและ UI ไม่ถูกตัด จะได้ error/410

2. Core CLI
   - `pnpm license:issue` และ `pnpm license:quick` ใน [package.json](../../00-PRODUCTS/Micro-Business-Suite/package.json#L32)
   - scripts `issue-license.mjs` และ `issue-license-quick.mjs` สร้าง key ด้วย `LICENSE_SALT`
   - ถ้าไม่ลบ/disable scripts จะยังออก key ได้จาก Core

3. External caller ที่เรียก Core direct/bridge ด้วย action `ISSUE`/`RENEW`
   - ไม่มี caller ใน 8 repo ที่ตรวจพบ
   - caller นอกขอบเขต audit อาจพัง แต่ไม่พบหลักฐานใน repo นี้

### Flow ที่ไม่พัง

1. MBA issue/renew
   - UI เรียก `/api/admin/licenses` และ `/api/admin/licenses/{id}/renew`
   - route เรียก `issueLicense`/`renewLicense` ใน MBA โดยตรง
   - signer และ DB write อยู่ใน MBA

2. MBA verify และ module license gate
   - MBA verify ยังใช้ `LICENSE_SALT`/`MBA_LICENSE_SALT`
   - Pharmacy/Retail/โมดูลอื่นที่มี license client ยังส่ง key ไป MBA verify
   - Core bridge `VERIFY` ต้องคงทำงานเหมือนเดิม

3. Existing keys
   - format ของ MBA และ Core ใช้ key format เดียวกัน (`MBS.<payload>.<HMAC>`)
   - key เก่าที่ออกจาก Core ยังคง verify ได้ถ้า signing salt เดิมยังใช้อยู่

## 5. ความเสี่ยงและเงื่อนไขก่อนปิด

| ความเสี่ยง | ผลประเมิน | การป้องกัน |
|---|---|---|
| ปิด route เดียวแล้วเหลือ UI/CLI/bridge | ยังเซ็น key ได้ | ปิด direct route, bridge ISSUE/RENEW, UI, CLI และ guard พร้อมกัน |
| ปิด token ไปพร้อมกัน | Core VERIFY พัง | คง `MBS_ADMIN_LICENSE_TOKEN` สำหรับ bridge VERIFY |
| ใช้ `LICENSE_SALT` คนละค่า | key เก่า verify ไม่ผ่าน | คง salt เดิมและยืนยันว่า MBA/Core ใช้ salt ที่เข้ากันได้ตาม design |
| legacy bridge client ถูกเรียกโดย code ที่ค้นไม่พบ | อาจมี dynamic import/งานนอก repo | ก่อน deploy ให้ scan ทั้ง workspace และทดสอบ production route |
| ปิด Core แล้ว MBA ล่ม | ไม่สามารถออก/ต่อ license ใหม่ | เป็นผลของ single authority ที่ตั้งใจเลือก; ต้องมี runbook/availability ของ MBA |

## ข้อสรุป

- Core มี 2 จุดที่ออก/ต่อ license จริง: direct admin route และ bridge route
- Core ยังมี UI และ CLI ที่ออก key จริง
- MBA มี issuer/renewal ของตัวเองและไม่พึ่ง Core
- ใน 8 repo ไม่มี runtime caller ที่พึ่ง Core สำหรับ ISSUE/RENEW
- โมดูลส่วนใหญ่ใช้ verify-only; การปิด Core ISSUE/RENEW ไม่กระทบ flow verify
- `MBS_ADMIN_LICENSE_TOKEN` ยังคงจำเป็นต้องสำหรับ bridge VERIFY แม้ issue/renew ถูกปิด

**สรุปท้าย: ปลอดภัยที่จะปิด**

ปลอดภัยภายใต้เงื่อนไขว่า Core direct route, bridge ISSUE/RENEW, UI และ CLI ต้องปิดพร้อมกัน; คง Core VERIFY และ token ไว้; และยืนยันว่า MBA issue/renew พร้อมใช้งานจริงก่อน deploy
