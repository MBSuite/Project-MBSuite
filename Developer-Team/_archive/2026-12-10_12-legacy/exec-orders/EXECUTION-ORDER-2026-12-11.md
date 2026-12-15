# EXECUTION ORDER — 2026-12-11 (หลังพี่ฆังอนุมัติ 5 ข้อ)

> ใช้คู่กับ `ASSIGNMENT-BOARD.md` / `MODEL-ROSTER.md` · Track A = Core (ทำทีละงาน) · Track B = UI (ขนานได้)
> กติกาเดิมยังอยู่: ห้าม push/deploy/แตะ prod DB/env/secret · ทุกงานต้องมี `path:line` + ผลรันคำสั่งจริง

---

## ขั้น 1 — Iceman: แยก worktree เป็น 2 commit (ต้องทำก่อนทุกอย่างใน Track A)

**สถานะปัจจุบัน:** Core `main` ahead 7 / worktree ไม่สะอาด 19 ไฟล์ (18 แก้ + 1 ใหม่) — เอา 2 งานปนกัน

```text
อ่าน Developer-Team/reports/AUDIT-2026-12-11-while-away.md §3 แล้วทำตามนี้เท่านั้น — ห้ามแก้โค้ดเพิ่ม

เป้าหมาย: แยก diff ปัจจุบันออกเป็น 2 commit โดยไม่แตะเนื้อหา

Commit 1 — fix(guard): check the URL actually used (POSTGRES_URL first)
ไฟล์: scripts/_lib/db-target-guard.mjs, scripts/apply-column-type-fix.mjs,
      scripts/bootstrap-init-db.mjs, scripts/print-db-target.mjs,
      tests/db-target-guard.test.mjs, docs/HANDOFF.md

Commit 2 — feat(tax): phase 1b profile-driven VAT at call sites
ไฟล์: ที่เหลือทั้งหมด (lib/tax.ts, lib/taxAutomator.ts, lib/aiAudit.ts, lib/journaling.ts,
      app/expenses/page.tsx, app/quotations/**, app/system-audit/route.ts,
      components/SettingsClient.tsx, tests/taxPhase1b.test.ts, package.json, docs/DECISIONS.md)

ห้าม: amend commit เดิม · push · แก้ .env/secret/DB · squash ข้ามงาน
ต้องส่ง: hash ทั้ง 2 + ผลรัน pnpm test / pnpm typecheck / pnpm lint ของแต่ละ commit
        + git status ต้องว่างหลัง commit 2
รายงาน: Developer-Team/reports/TASK-SPLIT-2026-12-11.md
```

## ขั้น 2 — Kiro: เขียน spec 3 ไฟล์ของ CORE-002 (ทำขนานกับขั้น 1 ได้ — ไม่แตะ repo Core)

```text
อ่าน Developer-Team/tasks/TASK-CORE-002-asymmetric-license-signing.md ทั้งไฟล์
แล้วสร้าง 3 ไฟล์ (ภาษาไทย + path:line ทุกข้อ):

1. Developer-Team/specs/CORE-002/requirements.md
   - พฤติกรรมที่ต้องได้ / ต้องไม่ได้, env ที่ใช้, timeline เฟส 2a–2c, สิ่งที่ห้าม
   - ยกข้อความจาก task card มาเป็น requirement ที่ตรวจได้ (ไม่ใช่คำอธิบายลอย)
2. Developer-Team/specs/CORE-002/design.md
   - โครงฟังก์ชัน (ชื่อจริง/ไฟล์จริง), scheme MBS2.<payload>.<sig>, การถือ key สองฝั่ง,
     error cases, guard rule ใหม่, สิ่งที่ต้องไม่ปรากฏใน Core
3. Developer-Team/specs/CORE-002/tasks.md
   - แตกงานเป็น checkbox ต่อเฟส พร้อมไฟล์เป้าหมาย + คำสั่งตรวจต่อข้อ

ห้าม: แก้โค้ดใน 00-PRODUCTS · ห้ามตัดสิน "ผ่าน" เอง · ห้ามใส่ key/secret ตัวอย่างจริง
เกณฑ์: ทุกข้ออ้างต้องมี path:line จาก repo จริง; ถ้าไม่พบให้เขียน "ไม่พบใน repo"
ส่ง: 3 path + สรุป 5 บรรทัดว่าจุดไหนยังต้องให้ฌอนตัดสิน
```

> **ฌอนยังเป็นเจ้าของเกณฑ์ตรวจรับ (§6 ใน card)** — Kiro เขียน spec, Dev ทำ, ฌอนตัดสิน

## ขั้น 3 — Nemotron: งานอ่านภาษาอังกฤษ (ไม่คุยกับพี่ฆัง)

```text
Read-only task. Output in English. Do not chat in Thai, do not modify files.
Repo: /home/neon13/workspace/services/next/BMSuite/00-PRODUCTS/Micro-Business-Suite

1. Grep the whole repo (exclude node_modules, .next, .git, _archives) for VAT/withholding
   hardcodes still present after phase 1b: 0.07, 1.07, "* 7 / 107", vat_rate=7, vatRate: 7,
   VAT 7%, "VAT (7%)", 1.03, 0.03, 0.05, THB.
2. Classify each hit: (a) legitimate TH default constant, (b) test fixture, (c) leftover risk.
3. Produce Developer-Team/reports/NEMOTRON-001-tax-hardcode-digest.md:
   table with path:line | snippet (max 1 line) | class | why
4. No opinions, no fixes, no code edits. If a file cannot be read, say so.
Deliverable must be under 200 lines.
```

## ขั้น 4 — ธาร: recheck SAFETY/DB บน tree ใหม่ (หลังขั้น 1 commit แล้ว)

```text
อ่าน Developer-Team/reports/AUDIT-SAFETY-DB-review2.md (ผลเดิม FAIL 2 ข้อ)
แล้ว recheck บน commit ใหม่หลังขั้น 1 — เขียนผลใหม่ที่
Developer-Team/reports/AUDIT-SAFETY-DB-review3.md (ห้ามเขียนทับไฟล์เดิม)

ตรวจ 3 ข้อ:
1. assertSafeWriteTarget ตรวจ URL ตัวเดียวกับที่ connection ใช้จริง (POSTGRES_URL ก่อน)
   — ไล่ทุกสคริปต์ write ใน scripts/ ไม่ใช่แค่ 2 ตัว
2. per-ALTER migration validator: ผมยืนยันแล้วว่า CREATE TABLE ... AS TABLE copy ทุกคอลัมน์
   → 1 backup ต่อตารางพอ; สิ่งที่ต้อง per-column คือ rollback
   ถ้าเห็นต่าง ให้ยกหลักฐาน SQL มาจริง ไม่ใช่ความเห็น
3. ช่องที่ยังเหลือ: validator ไม่บังคับลำดับ "backup ก่อน ALTER" — ระบุว่าควรปิดหรือไม่

Read-only เท่านั้น · ห้ามแก้โค้ด · ทุกข้อต้องมี path:line
```

---

## ลำดับถัดไป (หลัง 4 ขั้นนี้)

| ลำดับ | งาน | ผู้ทำ | หมายเหตุ |
|---|---|---|---|
| 5 | TAX-001 1b ตรวจรับรอบสุดท้าย | ฌอน | ใช้ hash จากขั้น 1 |
| 6 | CORE-002 เฟส 2a | Devin + Cursor | หลัง spec Kiro ผ่าน + ฌอนเซ็นเกณฑ์ |
| 7 | UI-001 เฟส 2 (รวม background 5 แบบเป็นเดียว) | Trae + CodeBuddy | Track B ขนานได้ |
| 8 | Final Gate + Browser E2E | อัล | 15–16/12 |
| 9 | ส่งมอบ | พี่ฆัง | 17/12 |
