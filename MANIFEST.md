# MANIFEST — บัญชีทรัพย์สิน MBSuite

> วันที่จัดทำ: **2026-12-09** · โดย ฌอน (ผู้แทนพี่ฆัง) · ตรวจ/อัปเดตหมายเหตุ path: 2026-12-30
> การย้าย (historical): `services/next/00-MAIN-WEB/<project>` → ปัจจุบัน `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/<project>` (absolute path นี้เป็นตำแหน่งบนเครื่องนี้ ณ วันจัดทำ — งานใน checkout ปัจจุบันให้ใช้ relative path จาก root `00-PRODUCTS/<project>`)
> วิธี: `mv` บน filesystem เดียวกัน (atomic) — **ไม่มีการคัดลอกซ้ำ ไม่มีการลบข้อมูล**

---

## 1) โปรเจกต์ที่ย้าย (10/10 สำเร็จ)

| # | โปรเจกต์ | Remote | Branch | HEAD (ณ วันย้าย) | ขนาด |
|---|---|---|---|---|---|
| 1 | `Micro-Business-Suite` (Core) | `github.com/MBSuite/Micro-Business-Suite.git` | main | `8da9d0b` | 1.8G |
| 2 | `Micro-Business-FNB` | `github.com/MBSuite/Micro-Business-FNB.git` | master | `e14634d` | 2.0G |
| 3 | `Micro-Business-Hotel` | `github.com/MBSuite/Micro-Business-Hotel.git` | master | `fc39503` | 849M |
| 4 | `Micro-Business-Pharmacy` | `github.com/MBSuite/Micro-Business-Pharmacy.git` | master | `11e10a0` | 695M |
| 5 | `Micro-Business-Rental` | `github.com/MBSuite/Micro-Business-Rental.git` | master | `fd5efa4` | 630M |
| 6 | `Micro-Business-Retail` | `github.com/MBSuite/Micro-Business-Retail.git` | master | `cf5401c` | 1.6G |
| 7 | `Micro-Business-Service` | `github.com/MBSuite/Micro-Business-Service.git` | master | `f53bd6c` | 958M |
| 8 | `Micro-Business-Admin` (MBA) | `github.com/MBSuite/Micro-Business-Admin.git` | main | `ab2f59a` | 1.6G |
| 9 | `Micro-Business-Contracts` | `github.com/MBSuite/Micro-Business-Contracts.git` | master | `e1d1f98` | 4.5M |
| 10 | `MBSuite.Dev` | `github.com/MBSuite/MBSuite.Dev.git` | main | `63b5013` | 329M |

**ตรวจหลังย้าย:** ทุก repo เปิดได้, `git remote -v` ตรงเดิม, `git rev-parse HEAD` ตรงเดิม, working tree แสดงผลปกติ

> หมายเหตุ: ตอนตรวจหลังย้าย ทุก repo รายงาน working tree สะอาด (`dirty=0`)
> หากเคยจำได้ว่ามีไฟล์ค้าง ให้ตรวจซ้ำด้วย `git -C <path> status` ก่อนสรุป

---

## 2) เอกสาร (01-DOCS)

| ไฟล์ | ที่มาเดิม | ขนาด |
|---|---|---|
| `MBSUITE-PRESENTATION-MASTER.md` | `~/workspace/MBSUITE-PRESENTATION-MASTER.md` | 37 KB |
| `MBSUITE-LAO-CUSTOMER-DECK-15.md` | `~/workspace/MBSUITE-LAO-CUSTOMER-DECK-15.md` | 39 KB |

> สำเนาชั่วคราวยังอยู่ใน `/tmp/opencode/` (ลบได้เมื่อไม่ต้องการ — ไม่ใช่แหล่งความจริง)

---

## 2.1) นโยบายปฏิบัติการ (อัปเดต 2026-12-25)

- นโยบายแม่ (ข้อจริง): `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md`
- Production sync = **Franchise Push Sync** (สาขา Push ขึ้น Neon) · MBA ไม่ดึงข้อมูลเองรายวัน (No Manual Pull)
- `Micro-Business-Admin/scripts/sync-docker-from-neon.sh` = เครื่องมือทดสอบ mirror dev (Neon→Docker) เท่านั้น
- License authority เดียว = MBA (มนุษย์ยืนยัน) · Core read-only + Views/RLS เฉพาะร้านที่ผูกคีย์ใต้ Core
- ห้ามแก้ Production เพื่อปรับตามนโยบายจนกว่าจะได้รับอนุมัติเป็นรายข้อ (`POLICY-IMPROVEMENT-PLAN.md`)

## 3) ประวัติเซสชั่น (02-SESSIONS)

| รายการ | ค่า |
|---|---|
| Snapshot DB | `opencode.db.snapshot-20261209.db` (295 MB) |
| ตรวจ integrity | `ok` |
| Sessions ทั้งหมด | 163 |
| Messages ทั้งหมด | 31,604 |
| Sessions ที่เกี่ยวกับ MBSuite | 124 (จาก keyword + directory scan) |
| Transcript | 123 ไฟล์ `.md` ใน `transcripts/` |
| สิทธิ์ไฟล์ | `700` โฟลเดอร์ / `600` ไฟล์ |

**แหล่งสด (ไม่ย้าย):** `~/.local/share/opencode/opencode.db`
**เหตุผล:** เป็นฐานข้อมูลที่ OpenCode กำลังใช้งาน — การย้ายจะทำให้ระบบพัง; snapshot เพียงพอสำหรับการค้นย้อนหลัง

**คำเตือน:** snapshot/transcript อาจมีข้อความที่เคย paste credential ในอดีต → ห้าม commit/push/แชร์

---

## 4) Reference (03-REFERENCE)

`mbs-system-knowledge-snapshot-2026-12-09/` — สำเนา skill จาก `~/.config/opencode/skills/mbs-system-knowledge/`
(11 ไฟล์: SKILL.md + INSTALL.md + references/01–09) — **sync แล้วหลังอัปเดต path ใหม่** (เหมือน live 100% ณ 2026-12-09)

> **ตรวจซ้ำ 2026-12-30:** ข้อความ “เหมือน live 100%” ยังตรงเฉพาะสถานะ ณ 2026-12-09 — ทั้ง snapshot และ live skill ยังมี **absolute path เก่า** `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS` ค้างอยู่ 4 ไฟล์ (`SKILL.md`, `references/01-system-map.md`, `references/07-micro-admin.md`, `references/08-verification-playbook.md`) และเนื้อหา license authority ใน snapshot เป็นของก่อนนโยบาย 2026-11-25 → ดู `README.md` หมวด 03-REFERENCE และ `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/NOTE-POLICY-2026-12-25.md` (คงข้อความเดิมไว้เป็นประวัติ)


### อัปเดต path ใน skill (2026-12-09)
- แก้ `00-MAIN-WEB` → `MBSuite/00-PRODUCTS` ใน 5 ไฟล์: `SKILL.md`, `references/01-system-map.md`, `02-canonical-sources.md`, `07-micro-admin.md`, `08-verification-playbook.md`
- ตรวจแล้วเปลี่ยนเฉพาะ path ไม่แตะเนื้อหาอื่น (diff ยืนยัน)
- ทุก path ใหม่ชี้โฟลเดอร์จริงได้ 10/10 โปรเจกต์
- Skill live: `~/.config/opencode/skills/mbs-system-knowledge/` · description ในระบบอัปเดตแล้ว

---

## 5) ตาราง mapping path เก่า → ใหม่

> **historical mapping ณ 2026-12-09/23:** absolute path ทั้ง 2 คอลัมน์เป็นตำแหน่งบนเครื่องต้นทาง ใช้เพื่อแปล transcript/เอกสารประวัติเท่านั้น **ไม่ใช่ path สำหรับรันงานใน checkout ปัจจุบัน** (ให้ใช้ relative path จาก root `MBSuite/` แทน) — ห้ามแก้ path ใน transcript หรือบันทึกประวัติ

ใช้เมื่ออ่าน transcript/เอกสารเก่าที่อ้าง path เดิม:

| Path เก่า | Path ใหม่ |
|---|---|
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Suite` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Suite` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-FNB` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-FNB` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Hotel` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Hotel` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Pharmacy` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Pharmacy` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Rental` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Rental` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Retail` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Retail` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Service` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Service` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Admin` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Admin` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/Micro-Business-Contracts` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/Micro-Business-Contracts` |
| `/home/neon13/workspace/services/next/00-MAIN-WEB/MBSuite.Dev` | `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/MBSuite.Dev` |

---

## 6) ไฟล์ที่แก้ไขเพราะการย้าย

| ไฟล์ | การแก้ |
|---|---|
| `00-MAIN-WEB/microtronic.biz/microtronic.biz.code-workspace` | เปลี่ยน `../MBSuite.Dev` → `../../MBSuite/00-PRODUCTS/MBSuite.Dev` และ `../Micro-Business-Suite` → `../../MBSuite/00-PRODUCTS/Micro-Business-Suite` |

สำรองก่อนแก้: `/tmp/opencode/microtronic.biz.code-workspace.bak-<timestamp>`

ไฟล์ที่ไม่ต้องแก้:
- `Micro-Business-Suite/Micro-Business-Suite7app.code-workspace` — ใช้ `../Micro-Business-*` ซึ่งยังชี้ถูกเพราะวางเรียงพี่น้องเหมือนเดิม

---

## 7) สิ่งที่เหลือใน `00-MAIN-WEB` (ไม่ใช่ MBSuite)

`Micro-Badged-Tags`, `Micro-Free-Service`, `Micro-Gallery`, `Micro-Gallery-security-upgrade`, `microtronic-automation`, `microtronic.biz`, `microtronic.dev`

---

## 8) การเปลี่ยนแปลงระบบ

- ❌ ไม่มี `git commit` / `git push`
- ❌ ไม่ deploy / ไม่ login Vercel / ไม่แตะ production DB
- ❌ ไม่ลบไฟล์หรือโฟลเดอร์ใด ๆ
- ✅ ย้าย (mv) 10 repos + 2 เอกสาร
- ✅ snapshot session DB แบบ consistent (read-only source)
- ✅ copy skill เป็น reference snapshot
- ✅ แก้ path ใน workspace file 1 จุด (พร้อมสำรอง)

---

## 9) งานถัดไปที่แนะนำ

1. ตรวจสอบว่า dev server / IDE ที่เปิดค้างชี้ path เก่า — ให้เปิดใหม่จาก path ใหม่
2. ตรวจ `git -C <project> status` ทุกตัวอีกครั้งก่อนเริ่มงานแก้โค้ดรอบใหม่
3. ถ้าต้องการ archive โครงการที่ไม่ใช่ MBSuite ด้วย → ขยาย `00-PRODUCTS` หรือสร้างหมวดใหม่
4. ~~อัปเดต `mbs-system-knowledge` skill ให้ชี้ path ใหม่ (`00-MAIN-WEB` → `MBSuite/00-PRODUCTS`)~~ — **✅ ทำแล้ว 2026-12-09** (ดูหมวด 4)

---

## 10) ARTIFACTS ที่กู้รักษาไว้ (04-ARTIFACTS)

ย้าย/คัดลอกจาก `/tmp/opencode/` ซึ่งเป็นพื้นที่ชั่วคราว (อาจถูกล้าง):

| รายการ | ต้นทาง | ขนาด |
|---|---|---|
| `backup-check-2026-12-04/*.diff` (10 ไฟล์) | `/tmp/opencode/backup-check/` | ~1.4 MB |
| `logs-2026-12/build.log`, `build5.log`, `contracts-validate.log` | `/tmp/opencode/` | ~4 KB |
| `logs-2026-12/mba-*.log`, `mba-home.html` | `/tmp/opencode/` | ~4 KB |
| `SENSITIVE-NOT-COPIED.md` | สร้างใหม่ | ระบุตำแหน่งไฟล์ env ที่ไม่คัดลอก |

**env files:** `/tmp/opencode/env.local.bak` ถูกสำรองเข้า `05-SECRETS/env-backup-2026-12-09/_from-tmp/` แล้ว (สิทธิ์ 600)
**ไม่พบแล้ว:** production dump `backup-mbs-prod-bridge-20261121-190013.dump` ที่เคยอ้างใน `docs/DECISIONS.md` — ไม่มีในเครื่อง ณ วันย้าย (ไม่ได้เกิดจากการย้ายนี้)

---

## 11) SECRETS — สำรอง ENV 3 ชั้น (05-SECRETS)

| รายการ | ค่า |
|---|---|
| Primary | `05-SECRETS/env-backup-2026-12-09/` |
| Secondary | `~/.local/share/bmsuite-env-backup-2026-12-09/` |
| Tertiary | `~/Documents/bmsuite-env-backup-2026-12-09/` |
| ไฟล์ที่สำรอง | 21 (จริง 12 + example 8 + `env.local.bak` 1) |
| Checksum | `MANIFEST.sha256` — ตรวจผ่านทั้ง 3 ชั้น |
| Inventory | `ENV-INVENTORY.md` (ไม่มีค่า secret) |
| ทะเบียนตำแหน่ง | `05-SECRETS/LOCATIONS.md` |
| สคริปต์สำรองซ้ำ | `05-SECRETS/backup-envs.sh` |
| สคริปต์ archive เข้ารหัส | `05-SECRETS/make-encrypted-archive.sh` (GPG AES-256) |
| สิทธิ์ | โฟลเดอร์ `700` / ไฟล์ `600` (ตรวจแล้วไม่มี group/other) |
| Git tracking ของ `.env.*` | ไม่มีในทุก 10 repo (ตรวจด้วย `git ls-files`) |

**ข้อจำกัดที่ต้องรู้:** สำเนา 3 ชั้นอยู่ดิสก์เดียวกัน — ถ้าดิสก์เสียจะหายทั้งคู่ ต้องสร้าง archive เข้ารหัส (`make-encrypted-archive.sh`) ไปเก็บนอกเครื่อง (USB/external/cloud) และถือ passphrase เอง
**เมื่อ env เปลี่ยน:** รัน `05-SECRETS/backup-envs.sh` แล้วเก็บชุดเก่าไว้ (ห้ามลบ)

---

## หมายเหตุ 2026-12-18
- `00-PRODUCTS/` มี 10 โฟลเดอร์ ตรงกับ 10 โปรเจกต์ MBSuite ในตารางด้านบน (ยืนยันสด 2026-12-18; `Micro-Job-Match` ที่เคยมีถูกพี่ฆังลบแล้ว)

---

## อัปเดตล่าสุด 2026-12-23 (HEAD ปัจจุบัน)

> ค่า HEAD ในตารางด้านบนเป็น ณ วันย้าย (2026-12-09) ตารางนี้คือค่าปัจจุบัน ณ วันอัปเดต

| โปรเจกต์ | Branch | HEAD ปัจจุบัน |
|---|---|---|
| `MBSuite.Dev` | main | `7599ca1` |
| `Micro-Business-Admin` | main | `e610f08` |
| `Micro-Business-Contracts` | master | `492e784` |
| `Micro-Business-FNB` | master | `7236044` |
| `Micro-Business-Hotel` | master | `a1c973f` |
| `Micro-Business-Pharmacy` | master | `2dc1a5d` |
| `Micro-Business-Rental` | master | `9bcc974` |
| `Micro-Business-Retail` | master | `7be5318` |
| `Micro-Business-Service` | master | `8ea8f67` |
| `Micro-Business-Suite` | main | `23363d6` |

> Path ของ checkout นี้ (ตัวอย่างบนเครื่องนี้ ณ 2026-12-30): `/home/neon13/workspaces/employee1/MBSuite` — ใช้ relative path จาก root ได้
