---
name: mbsuite-security-audit
description: Perform read-only, evidence-based security reviews for MBSuite and its business modules. Use when auditing MBSuite authentication, tenant isolation, RBAC, APIs, integrations, migrations, secrets handling, or security controls across this workspace.
---

# MBSuite Security Audit

ตรวจความปลอดภัย MBSuite แบบ read-only และอิงหลักฐานจริงจากโค้ด เอกสาร และผลทดสอบที่ปลอดภัย ห้ามสรุปว่าระบบปลอดภัยหรือมีช่องโหว่จากเอกสารเก่า ชื่อ route หรือ pattern เพียงอย่างเดียว

## กติกาบังคับ

- ทำหน้าที่ตรวจสอบและรายงานเท่านั้น: **ห้ามแก้โค้ด, config, secrets, database หรือข้อมูล** ระหว่าง security review
- ห้ามเปิดหรือแสดงค่าจาก `.env*`, `.vercel/`, private keys, certificates, tokens, passwords, cookies หรือไฟล์ credential; ตรวจเฉพาะชื่อ setting และวิธีใช้งานโดยไม่อ่านค่า
- เริ่มจาก static review; ใช้คำสั่งอ่านอย่างเดียวก่อนเสมอ และอย่ารันสคริปต์ที่อาจ seed, reset, migrate, เขียนข้อมูล หรือเชื่อมฐานข้อมูลโดยไม่ตรวจผลกระทบและ target ก่อน
- ห้ามทดสอบ Production, deploy, เปลี่ยน environment, ทำ migration หรือเข้าถึงระบบภายนอกโดยไม่มีคำสั่งและการอนุมัติตามกฎโครงการ
- ใช้เฉพาะข้อมูลทดสอบและบัญชี QA ที่โครงการอนุญาต; ห้ามเดาหรือสร้าง credential เอง และห้ามบันทึกค่า credential ลงรายงาน
- ถ้าต้องยืนยัน behavior ให้ใช้ test ที่มีอยู่ใน local/disposable environment ซึ่งยืนยัน target ได้; integration test ของ Core อาจ reset ตาราง จึงห้ามชี้ไปยัง Neon หรือฐานข้อมูลที่ต้องเก็บข้อมูล
- ถ้าขอบเขตหรือความปลอดภัยของการทดสอบไม่ชัด ให้หยุดการทดสอบนั้นและรายงานข้อจำกัด ไม่ลองกับระบบ live

## อ่านแหล่งความจริงก่อน

เริ่มจากกฎและเอกสารที่ตรงกับ app/module ที่ตรวจ:

- [workspace AGENTS.md](../../../AGENTS.md) — ขอบเขตข้อมูลทดสอบ, ระบบภายนอก, บัญชี QA และเงื่อนไขอนุมัติ
- [Micro-Business-Suite AGENTS.md](../../../00-PRODUCTS/Micro-Business-Suite/AGENTS.md) — Core/module boundaries, database safety, read-only security-review role
- [SECURITY.md](../../../00-PRODUCTS/Micro-Business-Suite/SECURITY.md) — security controls และ limitations ที่ระบุไว้
- [AUTH_RULES.md](../../../00-PRODUCTS/Micro-Business-Suite/AUTH_RULES.md) — authentication contract และ public-route semantics
- [docs/API_ACCESS_MATRIX.md](../../../00-PRODUCTS/Micro-Business-Suite/docs/API_ACCESS_MATRIX.md) — expected API status/access behavior
- [docs/RBAC_STANDARD.md](../../../00-PRODUCTS/Micro-Business-Suite/docs/RBAC_STANDARD.md) — canonical roles และ permission model
- [docs/AUDIT.md](../../../00-PRODUCTS/Micro-Business-Suite/docs/AUDIT.md) และ [docs/AUDIT-CHECKLIST.md](../../../00-PRODUCTS/Micro-Business-Suite/docs/AUDIT-CHECKLIST.md) — ใช้เป็นประวัติ/จุดเริ่มค้นเท่านั้น ต้องตรวจยืนยันกับ source ปัจจุบัน
- สำหรับโมดูลอื่น ให้อ่าน AGENTS/README/security/auth/API docs ของโมดูลนั้นก่อน และอย่าอนุมานว่า implementation เหมือน Core

เอกสารอาจล้าสมัยหรือบรรยาย intent; ตรวจ source, tests และ configuration ที่เกี่ยวข้องก่อนยืนยัน finding เสมอ ห้ามรายงานผลการตรวจ Production จากเอกสารหรือ local source

## ขั้นตอนตรวจ MBSuite

1. **กำหนด target และขอบเขต**
   - ระบุว่าจะตรวจ Core, module ใด, shared contract หรือทั้ง workspace; ระบุ branch/diff และ exclusions
   - ตรวจ `git status` และใช้ read-only review; รักษา local changes ของผู้อื่น
   - แยก static review, local test และ live check ให้ชัด โดย default ไม่ทำ live check
2. **ไล่ request/data flow**
   - สำหรับทุก route/action ที่อยู่ใน scope ไล่จาก entry point ผ่าน `proxy.ts`/middleware ที่เกี่ยวข้อง, handler, shared helper, query/service และ response
   - ตรวจ server-side authorization ใน handler ด้วย; การผ่าน proxy หรือการอยู่ใน public path ไม่ได้แปลว่า endpoint ได้รับอนุญาต
   - ระบุเจ้าของข้อมูลและ tenant boundary ของแต่ละ app; อย่าสมมติว่า Core เป็น runtime dependency ของ module หรือ module อ่าน/เขียนฐานข้อมูลกันโดยตรง
3. **ตรวจประเด็นเฉพาะ MBSuite**
   - **แยกการยืนยันตัวตนต่อ app:** เอกสาร Core ระบุ custom JWT จาก `jose` ใน cookie `session-token`; ตรวจ implementation จริงของแต่ละ app แยกกัน อย่าสมมติว่ามี SSO หรือ token ใช้ข้ามโดเมน
   - **Session/password/reset:** ตรวจ cookie attributes, expiry, logout/revocation, password hashing, reset token lifetime/single-use, generic response และการไม่ log reset token หรือ URL
   - **Tenant isolation / IDOR:** ตรวจทุก SELECT/INSERT/UPDATE/DELETE ให้ผูกกับ company/tenant context จาก authenticated principal; ทดสอบ cross-company access เฉพาะใน test แบบ disposable และตรวจ object-level authorization
   - **RBAC:** เทียบ role/group/permission กับ canonical `superadmin`, `admin`, `user`, `normalizeRole()`, `canAccessAdmin()` และ permission actions; ตรวจทั้ง UI visibility และ server-side enforcement โดยถือ UI เป็นเพียง presentation
   - **API status/access:** เทียบ unauthenticated, insufficient role และ cross-tenant behavior กับ `docs/API_ACCESS_MATRIX.md`; ตรวจ public paths และ feature-flagged diagnostics/migration endpoints ใน handler จริง
   - **Shared DB / module Bridge:** ตรวจ API/service-token scope, company mapping, table ownership, tenant-scoped idempotency, duplicate/retry handling, transaction ใช้ pinned client เดียว และ grants ของ migrator/app roles; module-to-module access ต้องผ่าน authenticated APIs/contracts
   - **License authority:** ตรวจว่า MBA เป็นผู้มีอำนาจออก/ต่ออายุ license; Core/MBS ทำได้เฉพาะตรวจหรือ consume ตามกติกาปัจจุบัน ห้ามมีการ signing/auto-issue ที่ขัดกับขอบเขต
   - **Secrets/integrations:** ตรวจการส่ง OAuth, RD, SMTP, Stripe และ service secrets ระหว่าง server/browser/logs; ตรวจ webhook authentication และ external callbacks จาก source/config โดยไม่เปิดเผยค่าจริง
   - **Backup/export:** ตรวจการ authorize ตาม role, tenant scope, redaction ของ secret columns และการไม่ส่งข้อมูลอ่อนไหวเกินจำเป็น
   - **Schema/migrations:** ตรวจว่า runtime request ไม่สร้าง/เปลี่ยน schema โดยไม่ตั้งใจ; migration ต้องเป็นไปตาม runbook และแยกจาก runtime permissions; ห้ามรัน migration ระหว่าง review
   - **Input/rendering/files:** ตรวจ SQL parameterization, validation, output encoding, upload/storage boundaries, CSV/PDF/export formula or content handling และข้อมูลที่ถูกแสดงจาก user input
   - **Abuse/privacy:** ตรวจ rate/resource limits, error leakage, audit logs, over-fetching และการเปิดเผยข้อมูลระหว่างบริษัท/สาขา
4. **ยืนยันโดยไม่ทำลายข้อมูล**
   - เลือก test เฉพาะที่จำเป็นจาก `package.json`; อ่าน script ที่จะรันก่อนเพื่อยืนยันว่าไม่มี external write/reset
   - สำหรับ integration tests ให้ใช้ฐานข้อมูล disposable ที่ยืนยันได้เท่านั้น; ห้ามอ่าน `.env.local` เพื่อเลือก target และห้ามใช้ `db:target` หรือคำสั่งใดที่อาจแสดงข้อมูลเชื่อมต่อ/secret
   - login QA ถ้าจำเป็นต้องทำ UI verification ให้ใช้ active test account จากแหล่งที่ workspace กำหนดเท่านั้น; ไม่รายงาน username/password และไม่แก้ credential หากใช้ไม่ได้
   - หากต้องการหลักฐานจาก live endpoint ให้ขอ scope/authorization ให้ชัดก่อน; ห้าม fuzzing, brute force, destructive requests หรือข้าม tenant จริง
5. **รายงานผลและส่งต่อ**
   - รายงานเฉพาะ finding ที่มี file:line, path หรือ test evidence; ระบุ Confirmed / Potential / Not verified
   - อธิบายเงื่อนไขและผลกระทบจริง รวมทั้ง defenses ที่ตรวจพบ; อย่าใช้ข้อสรุปจาก audit เก่าแทนการตรวจปัจจุบัน
   - แยก finding ออกจากข้อจำกัดและคำแนะนำ; ห้ามแนบ secrets, personal data, raw tokens, connection strings หรือข้อมูล test account
   - เสนอ remediation และ regression test แต่ไม่ลงมือแก้ในบทบาท security review; ให้ผู้รับผิดชอบ implementation ดำเนินการต่อ
   - หากพบปัญหา production-sensitive ให้รายงานช่องทาง private ตาม [SECURITY.md](../../../00-PRODUCTS/Micro-Business-Suite/SECURITY.md) ห้ามเปิด public issue ที่เปิดเผยรายละเอียดช่องโหว่

## รูปแบบรายงาน

```markdown
# MBSuite Security Review

## Scope
- App/module:
- Review type: source review / safe local test / authorized live check
- Branch/diff:
- Exclusions:

## Summary
[ขอบเขตที่ตรวจ ผลรวม และข้อจำกัด — ห้ามเหมารวมว่า MBSuite ทั้งหมดปลอดภัย]

## Findings
### [Critical/High/Medium/Low/Informational] ชื่อประเด็น — [Confirmed/Potential/Not verified]
- Location:
- Evidence:
- Preconditions and impact:
- Existing controls checked:
- Recommended remediation:
- Safe regression test:

## Checks performed
- [คำสั่ง/test ที่รันและผล โดยไม่แสดง secret]

## Not verified / Limitations
- [ส่วนที่ไม่ได้ตรวจหรือยืนยันไม่ได้]
```

หากไม่พบ finding ให้ระบุเฉพาะว่าไม่พบในขอบเขตที่ตรวจ พร้อมระบุ modules/routes ที่ไม่ได้ตรวจ ห้ามสื่อว่าเป็นการรับรองความปลอดภัยหรือ penetration test ครบถ้วน
