# SECURITY AUDIT — 00-PRODUCTS (Fact-checked / Updated)

**วันที่ตรวจต้นฉบับ:** 2026-12-16  
**ผู้ตรวจต้นฉบับ:** ธาร (Copilot SDK in VS Code)  
**Fact-check / อัปเดตสถานะ:** ฌอน (OpenCode) — 2026-12-16  
**ขอบเขต:** `/home/neon13/workspace/services/next/BMSuite/00-PRODUCTS`  
**ประเภท:** source review, secret/config inventory, dependency audit snapshot, และการตรวจยืนยันเฉพาะจุดที่รันได้จริงในรอบนี้

## สรุปผู้บริหาร (หลัง fact-check)

- **ยืนยันแล้ว (แก้จริง/มี guard):** สคริปต์ seed ของ Retail/Hotel/Rental มี fail-closed guard สำหรับ non-local DB, `NODE_ENV=production`, hosted env (`VERCEL`/`VERCEL_ENV`) และบังคับรหัสผ่าน seed ผ่าน env vars (ไม่มี fallback รหัสผ่านเดาได้ในโค้ด seed ที่ตรวจ).
- **ยืนยันแล้ว (รันเทส):** `tests/seed-security.test.mjs` ของ Retail/Hotel/Rental ผ่าน (`pass 1, fail 0`) ในรอบนี้.
- **ยืนยันแล้ว (dep hygiene บางส่วน):** ลบ `@vercel/postgres` ที่ไม่ถูกใช้งานออกจาก `Micro-Business-Suite/package.json` และอัป `eslint` เป็น `^10.17.0` ใน Suite/Admin/Pharmacy/Retail/Service (FNB/Hotel/Rental ใช้ eslint 10 อยู่แล้ว). ไม่พบ `@vercel/postgres` ใน product package.json และไม่พบ `eslint@9.39.5` ใน product package.json แล้ว.
- **ยังไม่ยืนยันจบ:** ตัวเลข dependency advisory ด้านล่างเป็น **snapshot ก่อน remediation** (initial audit) ไม่ใช่ผล rerun หลังแก้ล่าสุดทั้งหมด. การ rerun `pnpm audit` แบบครบทุกผลิตภัณฑ์หลัง lockfile/workspace override เปลี่ยนยังต้องทำก่อน release sign-off.
- **ข้อจำกัด:** ไม่ได้ทดสอบ live production exploit, ไม่ได้อ่าน/เปิดเผยค่า secret จริง, และไม่ได้ยืนยัน production runtime config/Vercel env โดยตรงในรอบนี้.

## Fact-check Checklist (2026-12-16)

### A. Seed / Config Safety
- [x] ตรวจ source จริง: `Micro-Business-Retail/db/seed.ts` มี guard non-local + production + hosted + บังคับ `ADMIN_PASSWORD`/`STAFF_PASSWORD`
- [x] ตรวจ source จริง: `Micro-Business-Hotel/db/seed.ts` มี guard non-local + production + hosted + บังคับ `ADMIN_PASSWORD`/`KITCHEN_PASSWORD`/`CASHIER_PASSWORD`
- [x] ตรวจ source จริง: `Micro-Business-Rental/db/seed.ts` มี guard non-local + production + hosted + บังคับ `ADMIN_PASSWORD`/`KITCHEN_PASSWORD`/`CASHIER_PASSWORD` (ไม่มี fallback รหัสผ่าน)
- [x] ตรวจ `.env.example`: Retail/Hotel/Rental มีตัวแปร seed password แบบ placeholder (`replace_with_local_seed_password`) ไม่ใช่รหัสจริงเดาได้
- [x] รันทดสอบจริง: `00-PRODUCTS/Micro-Business-Retail` `node --test tests/seed-security.test.mjs` => PASS (1/1)
- [x] รันทดสอบจริง: `00-PRODUCTS/Micro-Business-Hotel` `node --test tests/seed-security.test.mjs` => PASS (1/1)
- [x] รันทดสอบจริง: `00-PRODUCTS/Micro-Business-Rental` `node --test tests/seed-security.test.mjs` => PASS (1/1)

### B. Dependency / Supply-chain
- [x] ตรวจจริง: ไม่มี `@vercel/postgres` ใน `00-PRODUCTS/*/package.json` แล้ว (ลบออกจาก Suite)
- [x] ตรวจจริง: ไม่มี `eslint@9.39.5` ใน `00-PRODUCTS/*/package.json` แล้ว
- [x] ตรวจจริง: Suite/Admin/Pharmacy/Retail/Service ใช้ `eslint ^10.17.0`; FNB/Hotel/Rental ใช้ eslint 10.x อยู่แล้ว
- [x] ตรวจจริง: พบ overrides ใน `Micro-Business-Suite/package.json` และพบ `overrides:` ใน `pnpm-workspace.yaml` ของ FNB/Hotel/Pharmacy/Rental/Retail/Service (เป็นหลักฐานว่ามีการใส่ remediation config)
- [ ] ยังไม่ทำ: rerun `pnpm audit --prod` ครบทุก product หลังการแก้ล่าสุด และบันทึกผลหลังแก้ (before/after ต่อ product)
- [ ] ยังไม่ทำ: redeploy โปรเจกต์ที่แก้ dependency หลัง deploy รอบล่าสุด (Suite/Admin/Pharmacy/Retail/Service) เพื่อให้ build/dependency state บน production สะท้อนชุดแก้ล่าสุด
- [ ] ยังไม่ทำ: ตรวจ peer-dependency warnings ของ eslint toolchain (`eslint-config-next` ecosystem) ให้จบแบบมีหลักฐานว่าไม่กระทบ lint/build ใน CI/production

### C. Secret / Repo Hygiene
- [x] ตรวจตามข้อเท็จจริงเดิม: `.env`/`.env.local` ถูก ignore โดยกฎ repo/workspace ที่ตั้งไว้ (ไม่เปิดเผยค่า secret ในรายงานนี้)
- [x] ไม่ได้พิมพ์/คัดลอกค่า secret ลงเอกสาร
- [ ] ยังไม่ทำ: ยืนยันว่า secret ที่ใช้งาน production เป็นค่าที่ rotate/สุ่มแข็งแรง และไม่มีค่าทดสอบหลุดใช้จริง (ต้องทำโดย owner/process ที่เหมาะสม)

### D. Runtime / Tenant / Production Verification
- [ ] ยังไม่ทำ: รัน tenant-isolation checks บน disposable PostgreSQL สำหรับทุกผลิตภัณฑ์ที่มีเทสต์
- [ ] ยังไม่ทำ: live auth/role/tenant-scope verification บน deployed environment ด้วย credential ที่ยืนยันได้
- [ ] ยังไม่ทำ: ตรวจ production session secrets / deployed env completeness แบบ owner-only (ไม่ผ่านแชท)

## ผลการตรวจที่ยืนยันได้ในรอบนี้ (Evidence)

| รายการ | ผล | หลักฐาน |
|---|---|---|
| Retail seed guard test | PASS | `node --test tests/seed-security.test.mjs` (`pass 1, fail 0`) |
| Hotel seed guard test | PASS | `node --test tests/seed-security.test.mjs` (`pass 1, fail 0`) |
| Rental seed guard test | PASS | `node --test tests/seed-security.test.mjs` (`pass 1, fail 0`) |
| `@vercel/postgres` ใน product manifests | ไม่พบ | grep ใน `00-PRODUCTS/*/package.json` ไม่พบ |
| `eslint@9.39.5` ใน product manifests | ไม่พบ | grep ใน `00-PRODUCTS/*/package.json` ไม่พบ |
| eslint bumped (บางโปรเจกต์) | ยืนยัน | Suite/Admin/Pharmacy/Retail/Service = `^10.17.0` |

## Dependency Audit Snapshot (ก่อน remediation — อ้างอิงจากการตรวจเดิม)

> **หมายเหตุสำคัญ:** ตารางนี้เป็น snapshot ที่บันทึกไว้จากการตรวจเดิม (2026-12-16) เพื่อใช้เป็น baseline เปรียบเทียบ ไม่ใช่สถานะหลังแก้ล่าสุดที่ยืนยันด้วย rerun ในรอบนี้

| Product | Low | Moderate | High | Critical |
|---|---:|---:|---:|---:|
| MBSuite.Dev | 0 | 0 | 0 | 0 |
| Micro-Business-Admin | 0 | 0 | 0 | 0 |
| Micro-Business-Contracts | 0 | 0 | 0 | 0 |
| Micro-Business-FNB | 3 | 9 | 10 | 1 |
| Micro-Business-Hotel | 3 | 9 | 10 | 1 |
| Micro-Business-Pharmacy | 3 | 9 | 10 | 1 |
| Micro-Business-Rental | 3 | 9 | 10 | 1 |
| Micro-Business-Retail | 3 | 9 | 10 | 1 |
| Micro-Business-Service | 0 | 0 | 2 | 1 |
| Micro-Business-Suite | 0 | 6 | 5 | 1 |

Advisory ที่เคยพบใน snapshot เดิม (ต้อง rerun เพื่อยืนยันสถานะปัจจุบัน): `cross-spawn`, `lodash`, `undici`, `zod`, `ws`, `DOMPurify`, `minimatch`, `fast-uri`, `source-map-js`, `effect`, `node-semver`, `unzipper` (ตาม lockfile/advisory ณ เวลาตรวจเดิม)

## สิ่งที่แก้แล้ว (ยืนยันจากโค้ด/การรันจริง)

1. Retail/Hotel/Rental seed scripts: fail-closed guards (non-local/production/hosted) + บังคับ seed passwords ผ่าน env
2. Retail/Hotel/Rental: ไม่มี fallback password แบบเดาได้ใน seed path ที่ตรวจ
3. Retail/Hotel/Rental: มี seed security tests และผ่านจริง
4. Retail/Hotel/Rental `.env.example`: มีตัวแปร seed password แบบ placeholder
5. Suite: ลบ `@vercel/postgres` ที่ไม่ถูกใช้งาน
6. หลายโปรเจกต์: อัป eslint เป็น `^10.17.0` (ลด warning/deprecated line ที่ถูกร้องขอ)

## ความเสี่ยงที่ยังคงเหลือ (ต้องติดตาม)

1. **Dependency audit ยังไม่ rerun หลังแก้ล่าสุด** — ห้ามสรุปว่า critical/high advisories หมดแล้ว
2. **โปรเจกต์ที่แก้ dep แล้วยังไม่ redeploy** — production build อาจยังใช้ dependency ชุดก่อนแก้
3. **Peer dependency warnings** จาก eslint ecosystem อาจทำให้ CI/tooling บางที่ไม่เสถียร ต้องตรวจด้วย lint/build จริง
4. **ไม่มีหลักฐาน live runtime security verification** (auth/tenant/session/env บน deployed) ในรอบนี้
5. **Secret rotation/completeness** เป็นงาน owner-only และยังไม่ถูกยืนยันในรายงานนี้

## Recommended Next Actions (ลำดับถัดไป)

1. รัน `pnpm audit --prod` (หรือเทียบเท่า) ต่อ product และบันทึกผลหลังแก้ลงรายงาน
2. รัน `pnpm lint`/`pnpm typecheck`/`pnpm build` ในโปรเจกต์ที่ bump eslint/เปลี่ยน lockfile เพื่อจับ peer/tooling regressions
3. Redeploy โปรเจกต์ที่แก้ dependency (Suite/Admin/Pharmacy/Retail/Service) หลังตรวจ build ผ่าน
4. รัน tenant-isolation tests บน disposable PostgreSQL ทุกโปรเจกต์ที่รองรับ
5. ทำ owner-only verification: production secrets/rotation/Vercel env completeness (ไม่บันทึกค่า secret)

## Limitations

- ไม่ได้อ่าน/เปิดเผยค่า secret จริง
- ไม่ได้ทดสอบ live Vercel/Production services แบบ authenticated exploit scan
- ไม่ได้ทำ external penetration test
- รายงานนี้เป็นการ fact-check + อัปเดตสถานะจากหลักฐานที่ตรวจได้ ไม่ใช่ certification ว่า production ปลอดภัยครบทุกมิติ
