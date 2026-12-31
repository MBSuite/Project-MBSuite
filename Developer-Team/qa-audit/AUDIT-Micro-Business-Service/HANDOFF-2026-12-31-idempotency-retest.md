# HANDOFF — Service: Idempotency cross-company (retest required)

- วันที่: 2026-12-31
- จาก: งานตรวจ/แก้แบบข้ามโมดูล (local)
- สถานะ: **Dev Complete (code+typecheck) + E2E runtime PASS (local Docker, real code path)**

## สิ่งที่แก้แล้ว (code)
- ปิดช่องโหว่ idempotency cross-company บน bridge outbox: namespace key ด้วย tenant + fallback legacy key + reject เมื่อ `existing.companyId !== tenantId` (ไม่ overwrite payload ข้ามบริษัท)
- Commit (local, ไม่ push): `00-PRODUCTS/Micro-Business-Service` `a507dde` — `fix(bridge-sync): namespace idempotency key and block cross-company collision`
- ไฟล์หลัก: `00-PRODUCTS/Micro-Business-Service/lib/bridge-sync.ts`, `lib/bridge-sync-payload.mjs`
- Typecheck: `npx tsc --noEmit` PASS

## ผล retest (2026-12-31)
- E2E runtime real code path (local Docker, dummy hub): namespaced key ไม่ชนข้ามบริษัท, legacy key mismatch reject, same-company retry idempotent (ดู evidence)
- หลักฐาน: `EVIDENCE-2026-12-31-idempotency-cross-company.md` (ในโฟลเดอร์เดียวกัน)
- คงเหลือ: ทดสอบผ่าน HTTP endpoint เต็ม/production-like flow หากต้องการหลักฐานระดับสูงขึ้น

## งานที่ Service ต้องทำต่อ (แยกโมดูล)
1. Runtime retest รูปแบบเดียวกับ pentest เดิม (local Docker/disposable DB เท่านั้น): same idempotency key ข้ามบริษัทต้อง **ไม่** overwrite payload/row ของอีกบริษัท; same-company retry ต้องยัง idempotent
2. เก็บหลักฐานผล retest (json/log + สรุป) ไว้ในโฟลเดอร์ audit ของ Service
3. ถ้าพบว่า “ต้องปรับปรุง/แก้ไข DB schema/index/constraint” เพื่อให้ผ่านเงื่อนไข: **ห้ามแก้ DB เอง** ให้ส่ง REPORT มาที่ `/home/neon13/workspaces/employee1/MBSuite/Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS` เท่านั้น (ระบุเหตุผล, SQL ที่เสนอ, ผลกระทบ, rollback)

## มาตรฐานอ้างอิง
- ระบบทั้งหมดต้องเข้าเงื่อนไข OWASP Level 2: `Developer-Team/qa-audit/OWASP-LEVEL2-SYSTEM-OVERVIEW.md`
- แผน/หลักฐาน MBA: `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/PLANS/` และ `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/OWARP/`

## ข้อจำกัด
- ห้าม push/deploy/แตะ Neon/Prod DB
- ห้าม UPDATE/DELETE `_prisma_migrations`
- ข้อมูล test 100% แต่การแตะ DB จริงต้องมีอนุมัติ+TOTP ตามกฎ
