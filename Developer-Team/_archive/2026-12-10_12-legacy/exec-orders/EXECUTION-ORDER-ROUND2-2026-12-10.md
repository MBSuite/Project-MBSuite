# EXECUTION ORDER — รอบ 2 (2026-12-10)

- จัดทำโดย: ฌอน (PM) · อนุมัติหลักการโดย: พี่ฆัง ("สั่งงานได้เลย")
- หลักการ: **งานที่แตะ repo `Micro-Business-Suite` ห้ามทำขนานกัน** — เรียงทีละคน มี gate ตรวจก่อนไปขั้นถัดไป
- ทุกขั้นต้องส่ง: รายงานใน `Developer-Team/reports/` + commit hash + ผลคำสั่งที่รันจริง

## ลำดับรวม

| # | ใคร | งาน | ผลลัพธ์ที่ต้องได้ | gate |
|---|---|---|---|---|
| 0 | **พี่ฆัง** | ตัดสินใจ incident (ทาง A/B/C) | คำตอบ 1 ข้อ | ไม่บล็อกงานอื่น แต่ยิ่งช้า PITR window ยิ่งแคบ |
| 1 | **CodeBuddy** | commit UI-001 เฟส 1 (5 repo) | 5 commit hash | typecheck+lint ผ่าน, diff มีแค่ `app/page.tsx` |
| 2 | **Devin + Cursor** | CORE-001 รอบ 2 | commit ใหม่ + test ใหม่ | ไม่เหลือ `createHmac`, guard ครอบ `_archives` |
| 3 | **ธาร** (read-only) | รีวิว CORE-001 รอบ 2 | `AUDIT-CORE-001-review2.md` | PASS ครบ 6 ข้อ |
| 4 | **Flint** | SAFETY-001 prod write guard | commit | test guard ผ่าน, มี `pnpm db:target` |
| 5 | **Flint** | DB-001 รอบ 2 | commit | per-ALTER test + negative fixture ผ่าน |
| 6 | **ธาร** (read-only) | รีวิว SAFETY + DB | `AUDIT-SAFETY-DB-review2.md` | PASS |
| 7 | **Seaglass** | ตรวจแผน TAX-001 เฟส 1b | `PLAN-TAX-001-1b-review.md` | "อนุมัติให้ทำ 1b" |
| 8 | **Iceman** | TAX-001 เฟส 1b | commit | ตาราง old-vs-new ตรงถึงสตางค์ทั้ง 9 จุด |
| 9 | **พี่ฆัง → CodeBuddy** | Gen ภาพ 6 ใบ → UI-001 เฟส 2 | 6 ไฟล์ภาพ + commit | contrast ≥4.5:1, LCP ไม่แย่ลง |

**ทำไมเรียงแบบนี้**
- 1 ก่อน: งานค้าง 5 repo เสี่ยงหาย และไม่แตะ Core → ปลดล็อกเร็วสุด
- 2-3: license signer ที่ยังใช้ได้ = ช่องออก license จาก Core (นโยบายธุรกิจ) → ปิดก่อน
- 4-6: ป้องกัน incident ซ้ำ + แก้ test ที่หลอกตัวเอง → ทำต่อทันทีเพราะเพิ่งเกิดของจริง
- 7-8: แตะตัวเลขเงิน → ต้องมีคนตรวจ "แผน" ก่อนเขียน และทำท้ายสุดตอน repo สะอาด
- 9: รอไฟล์ภาพจากพี่ฆัง (ทำขนานได้ แต่ commit ต้องรอคิว)

---

## ขั้น 0 — พี่ฆังตัดสินใจ incident

ดู `Developer-Team/reports/INCIDENT-2026-12-10-prod-bootstrap.md` §4
ตอบ 1 ข้อ: **A** กู้จาก Neon PITR (ต้องให้รหัส authenticator) · **B** ให้แต่ละบริษัท authorize ใหม่ · **C** ยืนยันว่าไม่เคยตั้งค่า Google Drive

---

## ขั้น 1 — สั่ง CodeBuddy (คัดลอกได้เลย)

```
อ่าน Developer-Team/tasks/TASK-UI-001-homepage-backgrounds.md §7 (รอบ 2) แล้วทำเฉพาะข้อนั้น

สถานะจริง: 5 repo ยัง uncommitted — Hotel, Pharmacy, Retail, Rental, Service (FNB สะอาดแล้ว)
แต่ละ repo: รัน pnpm typecheck && pnpm lint ให้ผ่าน แล้ว commit แยกทีละ repo
ข้อความ commit: TASK-UI-001 phase 1: homepage background layer (image pending)

ห้าม: แตะ Core, ใส่ไฟล์ภาพ, แก้ .env, push/deploy
ห้ามให้หน้าเว็บพังเมื่อยังไม่มีภาพ — ถ้า path ภาพยังไม่มีให้คง // TODO(TASK-UI-001) + fallback สีเดิม
ส่ง: hash ทั้ง 5 repo + diff stat ที่ยืนยันว่ามีแค่ app/page.tsx
รายงานที่ Developer-Team/reports/TASK-UI-001-report.md
```

---

## ขั้น 2 — สั่ง Devin + Cursor

```
อ่าน Developer-Team/tasks/TASK-CORE-001-close-license-issuance.md §6 (รอบ 2) แล้วทำตามทั้งหมด

repo: 00-PRODUCTS/Micro-Business-Suite เท่านั้น
งาน: (1) ทำให้ _archives/license-cli/*.mjs เซ็น key ไม่ได้จริง
     (2) ขยาย scripts/guard-no-license-signing.mjs ให้สแกนทั้ง repo รวม _archives
     (3) เพิ่ม tests/license-authority.test.mjs (runtime regression + negative fixture)

ห้าม: amend commit 59f032d, แตะ DB/env/secret, แก้ repo MBA, push/deploy
ผ่านเมื่อ: grep createHmac เหลือ 0 · pnpm check:license-authority exit 0 · typecheck+lint+test ผ่าน
ส่ง: commit hash + ผลคำสั่ง · รายงานที่ Developer-Team/reports/TASK-CORE-001-report-round2.md
```

---

## ขั้น 3 — สั่งธารรีวิว

```
ธารครับ read-only review commit <hash> ใน 00-PRODUCTS/Micro-Business-Suite

โฟกัส 4 ข้อ:
1) ใน _archives/license-cli/ ยังสร้าง key MBS.<payload>.<sig> ได้ไหม (ต้องไม่ได้)
2) guard สแกนครอบ _archives จริงไหม และมี allowlist ที่แคบเกินไปหรือเปล่า
3) tests/license-authority.test.mjs เป็น runtime test จริงหรือแค่ grep ข้อความ
4) commit ใหม่ไม่แตะ DB/env/secret และไม่แก้ย้อนหลัง commit 59f032d

ห้ามแก้ไฟล์ · รายงานที่ Developer-Team/reports/AUDIT-CORE-001-review2.md
สรุปท้าย: PASS / FAIL พร้อมข้อที่ไม่ผ่าน
```

---

## ขั้น 4 — สั่ง Flint (SAFETY-001)

```
อ่าน Developer-Team/tasks/TASK-SAFETY-001-prod-write-guard.md แล้วทำตามทั้งหมด

repo: 00-PRODUCTS/Micro-Business-Suite เท่านั้น
สร้าง scripts/_lib/db-target-guard.mjs + ต่อสายเข้าทุกสคริปต์ที่เขียน DB + tests/db-target-guard.test.mjs + pnpm db:target

ห้าม: รันสคริปต์ที่เชื่อม DB จริง (test ต้อง unit ล้วน), แก้ .env.local, push/deploy
ผ่านเมื่อ: node --test tests/db-target-guard.test.mjs ผ่าน · typecheck/lint/test ผ่าน · พิสูจน์ว่า URL production ถูก abort ก่อนเชื่อม
ส่ง: commit hash · รายงานที่ Developer-Team/reports/TASK-SAFETY-001-report.md
```

---

## ขั้น 5 — สั่ง Flint (DB-001 รอบ 2)

```
อ่าน Developer-Team/tasks/TASK-DB-001-fix-column-types-safety.md §6 (รอบ 2) แล้วทำตามทั้งหมด

งาน: (1) ผูก guard+backup+rollback กับ ALTER แต่ละตัว (per-ALTER ไม่ใช่ per-file)
     (2) เพิ่ม negative fixture test ที่ต้อง fail
     (3) rollback คืน typmod ด้วย format_type(atttypid, atttypmod)
     (4) อัปเดต docs/RUNBOOK_COLUMN_TYPE_CHANGE.md

ห้าม: รัน SQL กับ DB ใด ๆ, push/deploy
ผ่านเมื่อ: node --test tests/migration-safety.test.mjs ผ่าน + พิสูจน์ว่าใส่ fixture ผิดแล้ว fail จริง
ส่ง: commit hash · รายงานที่ Developer-Team/reports/TASK-DB-001-report-round2.md
```

---

## ขั้น 6 — สั่งธารรีวิว

```
ธารครับ read-only review 2 commit: SAFETY-001 และ DB-001 รอบ 2 ใน 00-PRODUCTS/Micro-Business-Suite

โฟกัส:
1) guard กัน production ได้จริงทุกสคริปต์ write ไหม มีสคริปต์ไหนหลุด
2) error/log ไม่มี password/credential หลุด
3) migration-safety test จับ ALTER ที่ไม่มี backup ได้จริง (ดู negative fixture ว่า assert จริง)
4) rollback คืน varchar length/typmod ได้จริงตาม SQL

ห้ามแก้ไฟล์ · รายงานที่ Developer-Team/reports/AUDIT-SAFETY-DB-review2.md
สรุปท้าย: PASS / FAIL
```

---

## ขั้น 7 — สั่ง Seaglass (แทน Muse Ember ที่ติด 402)

```
คุณคือ auditor อ่านแผนเท่านั้น ยังไม่ต้องเขียนโค้ด

อ่าน Developer-Team/tasks/TASK-TAX-001-tax-profile-refactor.md §1 + §2 (เฟส 1b) + §5
และ lib/tax.ts ที่มีอยู่จริง (commit dbf20fd)

ตรวจ "แผน" 1b ว่า:
1) ครบ 9 call site ตาม §1 หรือขาดไฟล์ไหน (ไล่ด้วย grep เอง ห้ามเชื่อเอกสาร)
2) แต่ละจุด map ไปฟังก์ชันไหนของ lib/tax.ts — ระบุชื่อให้ชัด
3) จุดที่ค่ามาจาก company_settings ต้องผ่าน resolveTaxProfile() ไม่ใช่ hardcode
4) มีแผนเทียบ old-vs-new ก่อน merge และ test ครอบทั้ง 9 จุดจริง
5) อะไรที่จะทำให้ยอดเงินเปลี่ยน (ถ้ามี = ต้องหยุดและถามเจ้าของ)

ห้ามแก้ไฟล์ · รายงานที่ Developer-Team/reports/PLAN-TAX-001-1b-review.md
สรุปท้าย: "อนุมัติให้ทำ 1b" หรือ "แก้แผนก่อน เพราะ <เหตุ>"
```

---

## ขั้น 8 — สั่ง Iceman (หลังขั้น 7 อนุมัติ)

```
อ่าน Developer-Team/tasks/TASK-TAX-001-tax-profile-refactor.md เฟส 1b
+ Developer-Team/reports/PLAN-TAX-001-1b-review.md (แผนที่อนุมัติแล้ว)

แทน hardcode ทั้ง 9 จุดด้วย lib/tax.ts ตามแผน ห้ามเปลี่ยนยอดเงินที่ผู้ใช้เห็น
เพิ่ม test ครอบทั้ง 9 จุด + ตารางเทียบ old-vs-new

ผ่านเมื่อ: typecheck/lint/test ผ่าน · ไม่เหลือ 0.07 หรือ 7/107 ใน logic · ตารางเทียบตรงทุกสตางค์
ส่ง: commit hash · รายงานที่ Developer-Team/reports/TASK-TAX-001-report-1b.md
```

---

## ขั้น 9 — ภาพ + UI เฟส 2

1. พี่ฆัง Gen ภาพ 6 ใบตาม `TASK-UI-001` §3 (ชื่อไฟล์ตาม §2)
2. สั่ง CodeBuddy ใส่ภาพ + ทำตาม §4-§5 แล้ว commit

---

## กติกากลาง (ทุกขั้น)

- ห้าม `git push` / deploy / login Vercel / แตะ env production
- ห้ามแก้ไฟล์ใน `05-SECRETS/` หรือ `.env*`
- ถ้าเจอสิ่งที่ไม่ตรงกับ task card → **หยุดและรายงาน** ห้ามเดา
- ถ้าต้องรันอะไรที่แตะ DB จริง → ต้องขออนุมัติเจ้าของก่อนทุกครั้ง
