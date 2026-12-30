# MBSuite — ศูนย์รวมแหล่งความจริงเดียว (Single Source of Truth)

> สร้าง: 2026-12-09 · เจ้าของ: พี่ฆัง · ผู้ดูแล: ฌอน
> เป้าหมาย: **รวมทุกอย่างเกี่ยวกับ MBSuite ไว้ที่เดียว** เพื่อสืบค้น/อ้างอิงโดยไม่ต้องเดา และไม่ตัดข้อมูลใดทิ้ง

---

## โครงสร้าง

```
MBSuite/   (root ของ checkout นี้; ตัวอย่าง path บนเครื่องนี้ ณ 2026-12-30: /home/neon13/workspaces/employee1/MBSuite — คำสั่งด้านล่างใช้ relative path จาก root ได้)
├── 00-PRODUCTS/     10 โปรเจกต์จริง (git repo เดิม พร้อม .git/history)
├── 01-DOCS/         เอกสารขาย/พรีเซนท์ที่ทำล่าสุด
├── 02-SESSIONS/     ประวัติเซสชั่น OpenCode (snapshot + transcript ที่ค้นได้)
├── 03-REFERENCE/    snapshot ความรู้ระบบ (skill mbs-system-knowledge)
├── 04-ARTIFACTS/    diff/log ประวัติการแก้ไขที่ยังไม่ commit + บันทึกไฟล์ความลับ
├── 05-SECRETS/      ⛔ สำรอง .env จริง 3 ชั้น + checksum + archive เข้ารหัส + ทะเบียนตำแหน่ง (700/600)
├── README.md        ไฟล์นี้ — วิธีใช้/กติกา
├── MANIFEST.md      บัญชีรายการทั้งหมด (path, remote, HEAD, ขนาด)
├── TEST-DATA-MASTER.md  ชุดข้อมูลตัวอย่างกลาง (ทุกอย่างเป็นข้อมูลทดสอบ 100%)
└── Developer-Team/  กฎ ทีม งานค้าง QA และเอกสาร legal/ISMS
```

---

## 00-PRODUCTS — 10 โปรเจกต์

| กลุ่ม | โปรเจกต์ |
|---|---|
| Core | `Micro-Business-Suite` |
| โมดูลธุรกิจ 6 ตัว | `Micro-Business-FNB`, `Micro-Business-Hotel`, `Micro-Business-Pharmacy`, `Micro-Business-Rental`, `Micro-Business-Retail`, `Micro-Business-Service` |
| ชั้นสนับสนุน | `Micro-Business-Admin` (MBA / license authority), `Micro-Business-Contracts` (`@mbs/contracts`), `MBSuite.Dev` (เว็บเอกสาร/การตลาด) |

**หมายเหตุสำคัญ:**
- ทุกโฟลเดอร์เป็น **git repo เดิม** — remote, branch, commit history ครบ ไม่ได้สร้างใหม่
- วางเรียงเป็นพี่น้องกันเหมือนเดิม → `Micro-Business-Suite7app.code-workspace` (`../Micro-Business-*`) **ยังใช้ได้**
- `microtronic.biz.code-workspace` ถูกแก้ path ให้ชี้ `../../MBSuite/00-PRODUCTS/...` แล้ว (สำรองอยู่ที่ `/tmp/opencode/`)

---

## 01-DOCS — เอกสารล่าสุด

| ไฟล์ | เนื้อหา |
|---|---|
| `MBSUITE-PRESENTATION-MASTER.md` | ชุดข้อมูลทั้งระบบ + หลักฐาน + Security Evidence Pack (หมวด 13) |
| `MBSUITE-LAO-CUSTOMER-DECK-15.md` | Deck 15 สไลด์ Security-First สำหรับลูกค้าลาว |
| `SUPPORT-CHANNEL-POLICY-2026-12-21.md` | นโยบาย/แผนช่องทางสนับสนุน: Discord = Support/Help · ฟอร์มในแอป→Support Inbox (ticket) · LINE OA = ฝ่ายขายบน MBSuite.Dev · ตัดโทร/WhatsApp · อีเมลเป็นทางรอง |
| `SITEMAP-2026-12-21.md` | ดัชนี Site Map ของทุกแอป (รายละเอียดอยู่ใน `sitemap/<แอป>/`) |
| `sitemap/<แอป>/` | Site Map + screenshots ต่อแอป (ครบ 10 แอป) |
| `BATTLE-CARD-SECURITY-AND-STANDARDS.md` | สรุปความปลอดภัย/มาตรฐานสำหรับคุยลูกค้า |

---

## 02-SESSIONS — ประวัติเซสชั่น

| ไฟล์/โฟลเดอร์ | ใช้ทำอะไร |
|---|---|
| `opencode.db.snapshot-20261209.db` | snapshot ฐานข้อมูล session ทั้งหมด (163 sessions, ~31.6k messages) — lossless |
| `INDEX-ALL.md` | ดัชนีทุก session |
| `BMSUITE-SESSION-INDEX.md` | ดัชนีเฉพาะ session ที่เกี่ยวกับ MBSuite |
| `sessions.jsonl` | metadata แบบ machine-readable |
| `transcripts/*.md` | transcript อ่านได้ของ session ที่เกี่ยวกับ MBSuite |

### วิธีค้นหา

```bash
cd <root ของ checkout MBSuite นี้>   # ใช้ relative path จาก root; ตัวอย่างเครื่องนี้: /home/neon13/workspaces/employee1/MBSuite

# 1) ค้นใน transcript (เร็ว อ่านง่าย)
grep -rin "license authority" 02-SESSIONS/transcripts

# 2) ค้น metadata
grep -i "pharmacy" 02-SESSIONS/sessions.jsonl

# 3) query snapshot DB โดยตรง (อ่านอย่างเดียว)
python3 - <<'PY'
import sqlite3
p='02-SESSIONS/opencode.db.snapshot-20261209.db'
con=sqlite3.connect(f'file:{p}?mode=ro',uri=True)
for r in con.execute("select id,title,directory from session_v2 where title like '%license%'"):
    print(r)
PY
```

> ⚠️ **สำคัญ:** ฐาน session ยังใช้งานสดที่ `~/.local/share/opencode/opencode.db` — ที่นี่เป็น **snapshot ณ 2026-12-09** ไม่ใช่ตัว live
> ⚠️ transcript/snapshot อาจมีข้อมูลที่เคย paste ไว้ในอดีต (รวมถึงค่า env/credential) → ตั้งสิทธิ์ `600` ไว้แล้ว **ห้าม commit/push/แชร์ออกนอกเครื่อง**

---

## 03-REFERENCE — ความรู้ระบบ

`mbs-system-knowledge-snapshot-2026-12-09/` = สำเนา skill ความรู้ทั้งระบบ (sync หลังอัปเดต path ใหม่แล้ว — เหมือน live 100%)
ประกอบด้วย system map, canonical sources, auth contract, license standard, database, guardrails, micro-admin, data dictionary, verification playbook

> skill ตัวจริงอยู่ที่ `~/.config/opencode/skills/mbs-system-knowledge/` — **อัปเดต path เป็น `MBSuite/00-PRODUCTS` แล้ว 2026-12-09** (5 ไฟล์) ไม่เหลือการอ้าง `00-MAIN-WEB`
> ⚠️ **ตรวจซ้ำ 2026-12-30:** ไม่เหลือ `00-MAIN-WEB` จริง แต่ยังมี **absolute path เก่า** `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS` ค้างอยู่ 4 ไฟล์ใน snapshot นี้ (และ 4 ไฟล์ใน live skill) — ให้เทียบกับ `00-PRODUCTS/` ของ checkout ปัจจุบันแทน (ห้ามแก้ snapshot ประวัติ)
> ⚠️ **นโยบายใหม่ (2026-12-25):** การซิงค์ production = **Franchise Push Sync** (สาขา Push ขึ้น Neon) · `sync-docker-from-neon.sh` เป็น **dev mirror เท่านั้น** ไม่ใช่ production sync · **License authority เดียว = MBA** (snapshot เก่าที่บอก "logic อยู่ที่ Core" ถูก supersede แล้ว) อ่าน `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` และ `AGENTS.md` ก่อนตีความเอกสาร snapshot เก่า

---

## 04-ARTIFACTS — ประวัติการแก้ไขและหลักฐานประกอบ

| รายการ | เนื้อหา |
|---|---|
| `backup-check-2026-12-04/*.diff` | diff ของทั้ง 10 โปรเจกต์ ณ 2026-12-04 — หลักฐานการเปลี่ยนแปลงที่ยังไม่ commit ในอดีต |
| `logs-2026-12/` | build log, contracts validate log, MBA start/error log |
| `SENSITIVE-NOT-COPIED.md` | บันทึกตำแหน่งไฟล์ env/secret ที่ **ไม่คัดลอกเข้ามา** (ต้นฉบับยังอยู่ที่เดิม) |

> diff เหล่านี้เป็นเพียงข้อความซอร์สโค้ด ไม่มีค่า secret เป็น literal (ตรวจแล้ว) แต่ยังตั้งสิทธิ์ `600` เพื่อความปลอดภัย

## 05-SECRETS — สำรอง ENV ระดับวิกฤต (ห้าม commit)

| รายการ | เนื้อหา |
|---|---|
| `env-backup-2026-12-09/` | สำเนา `.env`/`.env.local` จริง 12 ไฟล์ + `.env.example` 8 ไฟล์ + `env.local.bak` |
| `ENV-INVENTORY.md` | รายชื่อ/ขนาด/เวลา/SHA-256 (ไม่มีค่า secret) |
| `MANIFEST.sha256` | ตรวจความสมบูรณ์ด้วย `sha256sum -c` |
| `backup-envs.sh` | รันซ้ำได้ทุกครั้งที่ env เปลี่ยน |
| `make-encrypted-archive.sh` | สร้าง archive เข้ารหัส GPG/AES-256 สำหรับเก็บนอกเครื่อง |
| `LOCATIONS.md` | **ทะเบียนตำแหน่ง** สำเนาทุกชั้น (ฌอนใช้ตอบได้ทันทีว่า env อยู่ไหน) |
| `README.md` | วิธีตรวจ/กู้คืน/rotate key/สำรองนอกเครื่อง |

**สำเนา 3 ชั้น (ทุกชั้น checksum ผ่าน, 21 ไฟล์เท่ากัน):**
1. `MBSuite/05-SECRETS/env-backup-2026-12-09/` (primary)
2. `~/.local/share/bmsuite-env-backup-2026-12-09/` (secondary)
3. `~/Documents/bmsuite-env-backup-2026-12-09/` (tertiary)

**สิทธิ์:** โฟลเดอร์ `700` · ไฟล์ `600` — ตรวจแล้วไม่มีไฟล์ที่ group/other เข้าถึงได้

> ระบบไม่ track `.env.*` ใน git (ตรวจแล้วทั้ง 10 repo) — ทั้ง 3 ชั้นอยู่ดิสก์เดียวกัน **ต้องสร้าง archive เข้ารหัส (`make-encrypted-archive.sh`) ไปเก็บนอกเครื่องเพิ่ม** เพื่อกันดิสก์เสีย

## กติกาการใช้ (สำคัญ)

1. **แหล่งความจริงตามลำดับ:** โค้ดจริง → `03-REFERENCE/02-canonical-sources.md` → เอกสารในโปรเจกต์ → transcript (ประวัติ)
2. **Transcript เก่ามี path เก่า:** ข้อความในอดีตจะยังอ้าง `00-MAIN-WEB/...` — ให้ใช้ตาราง mapping ใน `MANIFEST.md`
3. **ห้ามลบ/ย้ายออกโดยไม่บันทึก:** ถ้าต้องย้ายอีก ให้เพิ่มบันทึกใน `MANIFEST.md` ก่อน
4. **ไม่แตะ production โดยพลการ:** งาน MBSuite ทั้งหมดยังอยู่ภายใต้กฎ original (ห้าม push/deploy/แตะ prod DB/login Vercel โดยไม่มีคำสั่ง)
5. **ข้อมูลส่วนตัว:** `02-SESSIONS/` และ `05-SECRETS/` ตั้งสิทธิ์จำกัดแล้ว ห้ามคัดลอกออกนอกเครื่อง
6. **ENV คือจุดตายของระบบ:** git ไม่ track `.env.*` → ทุกครั้งที่แก้ env ต้องรัน `05-SECRETS/backup-envs.sh` และตรวจ `sha256sum -c` ทันที
7. **ชุดข้อมูลทดสอบกลาง:** `TEST-DATA-MASTER.md` (root) = แหล่งความจริงเดียวของข้อมูลตัวอย่างทั้งระบบ — บริษัท 3 · เฟรนชาย 15 · standalone 10 · **user ถาวร 25 (U01–U20 + N01–N05)** + signup 5 · Core `users` รวม 60 accounts · mapping 57 บริบท · สินค้า 50 · TIN จำลอง 28 เลข · **ข้อมูลทดสอบ 100% ลบ/แก้/สร้างซ้ำได้ทันที** · AI ทุกตัวใช้ชุดเดียวกัน ห้ามสร้างแยก (อ้างอิง `TEST-DATA-MASTER.md` ข้อ 0.9/4/4.1/4.2 และ `AGENTS.md` บรรทัดชุดข้อมูลตัวอย่าง)

---

## สถานะความพร้อมรวม (อัปเดต 2026-12-30 โดย ฌอน)

> **สถานะรวม: `Dev Complete / รอ UAT + decision`** — **ยังไม่ใช่ full pentest pass หรือ production-ready ทั้งระบบ** (`Developer-Team/dev-queue/qa-2026-12-30/security-evidence/PENTEST-RESULT-2026-12-30.md:5,18`)
> **ขอบเขตหลักฐาน:** Pentest ชุดนี้รันบน **Local Docker / disposable DB เท่านั้น** (`PENTEST-RESULT-2026-12-30.md:3`) — ใช้ยืนยันผล local ได้ แต่ **ยังใช้ยืนยันความปลอดภัยของระบบที่ deploy อยู่ไม่ได้** (ไม่ได้แตะ Neon/Production)

### ⛔ บล็อก 2FA/TOTP (คำสั่งพี่ฆัง 2026-12-30 → ธาร / read-only security review)

- **ห้ามรายงานว่า 2FA / full pentest ผ่าน** จนกว่าจะแก้+retest TOTP ผ่าน หรือเจ้าของรับความเสี่ยงอย่างชัดเจนพร้อม live verification ครบ
- ผล live local: recovery code race **PASS** (`200:1, 401:14`, ใช้ได้ครั้งเดียว, replay `401`); **TOTP เดียวกันยิงพร้อมกัน 15 คำขอได้ `200:15`** เพราะ `app/api/auth/2fa/verify-login/route.ts` ตรวจแค่ `verifyTotp()` ไม่มี server-side nonce/used-step guard
- ธารบันทึกบล็อกไว้แล้วใน commit `2dea76e`: `SECURITY-REVIEW.md:7-15`, `qa-2026-12-30/security-evidence/PENTEST-RESULT-2026-12-30.md:7-18`, `qa-2026-12-28/PENTEST-FOLLOWUP-OPEN-ITEMS.md:3-10`, `HANDOFF-2026-12-30-MBA-PENTEST-FOLLOWUP-CLOSED.md:35`

### ความเสี่ยงที่ต้องจัดการก่อนเคลมความพร้อม

| # | ประเด็น | หลักฐาน | สถานะ |
|---|---|---|---|
| 1 | **ข้อมูลข้ามร้านปะปนได้ (สำคัญที่สุด):** Bridge outbox idempotency ของ FNB ยอมให้บริษัท A ถูกเขียนทับ payload ของบริษัท B เมื่อใช้ key ซ้ำ; `buildIdempotencyKey()` ไม่มี company/branch และ `idempotencyKey` เป็น `@unique` global; พบ pattern เดียวกัน 6 โมดูล (Suite webhook idempotency ผ่าน แต่คนละเส้นทาง ไม่ได้ลบ finding นี้) | `PENTEST-RESULT-2026-12-30.md:187-212, :235, :273` | **FAIL** — ต้องแก้ contract (namespace key + reject company mismatch) แล้ว retest |
| 2 | **TOTP replay/race** (ดูบล็อกด้านบน) | `PENTEST-RESULT-2026-12-30.md:7-18, :126-153` | **FINDING / BLOCKED** |
| 3 | **Tenant authorization ใน Core:** integration test คาด `404` สำหรับแก้ invoice ข้ามบริษัท แต่ได้ `200`; ระบุเป็น pre-existing failure ยังไม่สรุป root cause | `00-PRODUCTS/Micro-Business-Suite/tests/integration-security.test.mjs:579-580`, `PENTEST-RESULT-2026-12-30.md:148, :230` | แยกสอบสวน + ปิดด้วยหลักฐาน |
| 4 | **Production Push Sync ยังเป็นเป้าหมายนโยบาย:** นโยบายแม่ข้อ 2 = Franchise Push Sync แต่ endpoint รับข้อมูล / monitor / alert / audit log ยังไม่ครบ; `sync-docker-from-neon.sh` = dev mirror เท่านั้น | `POLICY-MBA-OPS-SECURITY-v1.0.md:18-21`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md:8,31`, `POLICY-IMPROVEMENT-PLAN.md:44-47` | รออนุมัติเป็นรายข้อ |
| 5 | **Core isolation ยังรออนุมัติ/implement:** role `mbs_core_app` แบบ read-only + Views/RLS เฉพาะร้านที่ผูก Core ยังไม่ทำครบ (มีแค่ POC บน branch ที่ถูกลบแล้ว ≠ ใช้งานจริง) | `GAP-REPORT-POLICY-v1.0-2026-12-25.md:18,28-29`, `POLICY-IMPROVEMENT-PLAN.md:24,26-30,37` | ⏳ ยังไม่ทำ |
| 6 | **2FA ใน MBA ≠ TOTP finding ใน Core/Suite:** โค้ด step-up deploy production แล้ว แต่ยังรอ enroll U01 + ทดสอบบน deployed; แก้เรื่องหนึ่งไม่ได้ปิดอีกเรื่องโดยอัตโนมัติ | `POLICY-IMPROVEMENT-PLAN.md:35`, `PHASE4-2FA-STEPUP-DESIGN-2026-12-25.md:3-6,38-42`, `GAP-REPORT-POLICY-v1.0-2026-12-25.md:19` | ⏳ รอ enroll + deployed test |

### ด้านที่มีหลักฐานดีขึ้น (local)
- **License authority = MBA เท่านั้น** (จัดการ/แจกจ่าย `license_key`): Core endpoint เดิมตอบ `410 LICENSE_AUTHORITY_MBA` เหลือเฉพาะ VERIFY — `00-PRODUCTS/Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts:10`, `app/api/bridge/admin-license/route.ts:24,31` · นโยบายแม่ข้อ 1 `POLICY-MBA-OPS-SECURITY-v1.0.md:8-9`
- **Recovery code ใช้ซ้ำไม่ได้** · **Link Code replay/rate-limit ผ่าน** (51 burst → `429` + `Retry-After`) · **Standalone ไม่สร้าง outbox ครบ 6/6** · **Password-change session replay แก้แล้ว + live retest 6/6 + UAT Retail** — `PENTEST-RESULT-2026-12-30.md:136-138, :159-185, :239-264, :95-124`

### ขอบเขตคำว่า "ปิดครบ" และ Doc drift ที่รอจัดการ
- `HANDOFF-2026-12-30-MBA-PENTEST-FOLLOWUP-CLOSED.md:4` หมายถึง **ปิดเฉพาะลิสต์เดิมของ `qa-2026-12-28`** ไม่ใช่ปิด Pentest ทั้งหมด (บรรทัด 35 เตือนบล็อก TOTP ไว้แล้ว)
- ตรวจพบ 2 จุดที่ข้อความในเอกสารเดียวกัน/ต่างไฟล์ยังไม่ตรงกัน (บันทึกไว้ รอเจ้าของ/ธารปรับ — ไม่แก้ไฟล์ของ ธาร ในรอบนี้):
  1. `PENTEST-RESULT-2026-12-30.md:272` สรุปข้อ 3 ยังเขียน `"no 429 observed on claim"` ขัดกับ `:177-185` ที่บันทึก FIXED + LIVE RETEST PASS (`429` + `Retry-After`)
  2. `qa-2026-12-30/security-evidence/REPORT-2026-12-30-security-verification.md:116-119` ระบุ FNB/Retail ยังไม่ live-replay ขณะที่ `PENTEST-RESULT-2026-12-30.md:95-124` ทำ retest ครบ 6/6 หลังปรับ local DB mapping — ควร标注ลำดับเวลาให้ชัด

---

## สิ่งที่ไม่ได้ย้าย (ไม่ใช่ MBSuite)

ยังอยู่ที่ `~/workspace/services/next/00-MAIN-WEB/`:
`Micro-Badged-Tags`, `Micro-Free-Service`, `Micro-Gallery`, `Micro-Gallery-security-upgrade`, `microtronic-automation`, `microtronic.biz`, `microtronic.dev`

> ถ้าพี่ฆังต้องการรวมโครงการเหล่านี้ด้วย บอกได้ครับ — แต่ยังไม่อยู่ในขอบเขต MBSuite

## ข้อมูลนิติบุคคล (Legal entity)

- **ชื่อ:** บริษัท ไมโครทรอนิก (ไทยแลนด์) จำกัด · MICROTRONIC (THAILAND) CO., LTD.
- **ที่อยู่:** 136/34 ถนนประดิพัทธ์ แขวงพญาไท เขตพญาไท กรุงเทพมหานคร 10400
- **เลขประจำตัวผู้เสียภาษีอากร:** 0105561182888

> ใช้เป็นข้อมูลผู้ให้บริการในหน้า Terms / Privacy / Legal ของทุกแอป (`lib/legal-content.ts` ของแต่ละ repo)
