# 02 — Canonical Sources & Precedence

## ลำดับความสำคัญเมื่อขัดกัน (มีผลบังคับ)

```
1. คำสั่ง "พี่ฆังสั่ง"  (global AGENTS.md §0 — ข้ามทุกกฎ)
2. คำสั่ง "หยุด/stop"  (global AGENTS.md §0)
3. กฎความปลอดภัย / operation (global AGENTS.md §2 + Core AGENTS.md:63-72)
4. Canonical docs ของระบบ (ด้านล่าง)
5. โค้ดจริง + DB จริง (ตรวจด้วย SELECT/read)
6. เอกสารเก่า / ความทรงจำ / เอกสารที่ถูก marker ว่า legacy
```

**ถ้า canonical docs ขัดกับโค้ดจริง → หยุดแล้วแจ้งพี่ฆัง ห้ามเลือกเอง** (เช่นกรณี `LICENSE_STANDARD.md` ขัดกับ D3 เดิม)

---

## Canonical sources (absolute path — ใช้ path นี้เสมอ)

### ขอบเขตทั้งระบบ / governance

| ไฟล์ | สิ่งที่กำหนด |
|---|---|
| `~/.config/opencode/AGENTS.md` | Global rules: priority hierarchy, อัตลักษณ์ผู้แทนพี่ฆัง, Zero Guessing, ห้าม push/Vercel/prod DB, DoD, Next.js rules, 9 สมาชิกครอบครัว |
| `/home/neon13/workspace/AGENTS.md` | Workspace rules + ชี้ skills ที่ `.opencode/skills/`, Self-Documenting Pipeline, Zero Interruption |
| `.../MBSuite/00-PRODUCTS/Micro-Business-Suite/AGENTS.md` | Product boundaries, owner sample companies, AI handoff (Kiro/OpenCode), DB safety, module migration runbook, standing authorization, deployed URLs |
| `.../Micro-Business-Suite/CORE_RULES.md` | Single Standard Policy, forbidden/protected ops, roles Lowercase, RBAC groups, schema finalized |
| `.../Micro-Business-Suite/docs/DECISIONS.md` | ประวัติการตัดสินใจจริง (Gate 2/3, 2FA, license, hardening 2026-11-21) |
| `.../Micro-Business-Suite/docs/HANDOFF.md` | Vision, business model, Bridge pattern, standalone requirements |
| `.../Micro-Business-Suite/docs/KNOWLEDGE_PACK.md` | Persistent project memory pack (ตาม CORE_RULES.md:16) |
| `.../Micro-Business-Suite/docs/RBAC_STANDARD.md` | Canonical RBAC reference (ตาม CORE_RULES.md:15) |

### Auth (Authoritative)

| ไฟล์ | สิ่งที่กำหนด |
|---|---|
| `.../Micro-Business-Suite/AUTH_RULES.md` | FORBIDDEN/MANDATORY, protected files, public paths, no SSO, password reset flow |
| `.../Micro-Business-Suite/proxy.ts` | Reference implementation: rate limits, JWT verify, role guard, 401 JSON, matcher |
| `.../Micro-Business-Suite/lib/auth.ts` | Reference `jose` JWT + `auth()` + `getUserCompanyId` + revocation |

### License (Authoritative)

| ไฟล์ | สิ่งที่กำหนด |
|---|---|
| `.../Micro-Business-Suite/docs/LICENSE_STANDARD.md` | **Authoritative v1** — N1..N10, key format, tier matrix, §8 live facts |
| `.../Micro-Business-Suite/docs/AI_BRIEF-license-standard.md` | ข้อความสั่ง copy-paste สำหรับ module |
| `.../Micro-Business-Suite/lib/license.ts` | Implementation เดียวของ `createLicenseKey`/`verifyLicenseKey`/`validateLicensePayload` |
| `.../Micro-Business-Suite/lib/license-packages.ts` | Tier matrix แห่งเดียว |
| `.../Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts` | License issuance จริง (ต้อง superadmin session) |

### DB / migration

| ไฟล์ | สิ่งที่กำหนด |
|---|---|
| `.../Micro-Business-Suite/docs/MODULE_MIGRATION_RUNBOOK.md` | prefix, migrator role, GRANT, failed migration = stop |
| `.../Micro-Business-Suite/docs/HANDOFF.md` §13 | table-prefix / DB-role / migration / env contract |
| `.../Micro-Business-Suite/lib/db.ts` | TLS/fail-fast pattern |
| `.../Micro-Business-Suite/scripts/backup.sql` | **Historical schema snapshot — ต้อง verify live** |

### งานปัจจุบัน

| ไฟล์ | สิ่งที่กำหนด |
|---|---|
| `/home/neon13/.opencode/plan/micro-admin-security-hardening.md` | Plan รอบที่ 2 (302 บรรทัด) |
| `.../Micro-Business-Admin/docs/PRD-user-license-management.md` | PRD ที่ Core อ้างอิง 4 จุด |
| `.../Micro-Business-Admin/docs/RISK-license-management.md` | Risk doc เดิม (ต้องอัปเดต) |

---

## กฎการใช้ canonical docs

1. **อ่านด้วย absolute path** — ห้ามอ้างความทรงจำหรือ path ที่ไม่มีจริง (Core AGENTS.md:42 ระบุ path ผิดที่เคยใช้: `DESK/NOW.md`, `MEMORY/DECISIONS.md`, `KNOWLEDGE/MBSUITE/` — **ไม่มีจริง**)
2. งาน dev อยู่ที่ `MBSuite/00-PRODUCTS/Micro-Business-Suite` — **ไม่ใช่** `01-PRODUCTS-BUSINESS/Micro-Business-Suite` (ไม่มีจริง; มีแค่ `Micro-Business-Suite-full`)
3. หลังแก้โค้ด → อัปเดต docs ใน repo ที่แก้ให้ตรง 100% (Anti-Drift)
4. ถ้าเอกสารใน repo ขัดกับ canonical → หยุด + ถามพี่ฆัง (โดยเฉพาะ `LICENSE_STANDARD.md` §0.2)
5. อย่าเชื่อ doc ว่าเป็นตัวตัดสินความเป็น production — ตรวจจาก live system (`DECISIONS.md` Gate 3)

---

## ตัวอย่างการตัดสินใจที่ถูกต้อง (case study)

**ปัญหา:** D3 เดิมตกลงให้ micro-admin เขียน license ตรงลง `companies`
**ตรวจ:** `LICENSE_STANDARD.md` N1 (logic อยู่ Core เดียว) + N7 (ห้าม cross-database) + Core gate 7 module
**ผล:** หยุด → ถามพี่ฆัง → พี่ฆังเลือก **A: ระงับ License write (501)** → อัปเดต plan รอบที่ 2
**บทเรียน:** เอกสาร Authoritative + รัศมีกระทบข้าม repo **อยู่เหนือความสะดวกของงานใน repo เดียว**
