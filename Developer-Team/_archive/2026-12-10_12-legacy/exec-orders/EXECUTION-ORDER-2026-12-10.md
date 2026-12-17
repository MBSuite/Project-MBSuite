# EXECUTION ORDER — ลำดับสั่งงาน 2026-12-10

- จัดทำโดย: ฌอน (PM) · อนุมัติโดย: พี่ฆัง ("อนุมัติครับ แก้เลย")
- หลักการ: **งานโค้ดทุกงานอยู่ใน repo เดียว (`Micro-Business-Suite`) → ห้ามทำขนานกันเด็ดขาด** ต้องเรียงทีละงาน + มี gate ตรวจก่อนไปงานถัดไป
- ทุกขั้นต้องส่ง: (1) รายงานใน `Developer-Team/reports/` (2) commit hash (3) หลักฐานคำสั่งที่รัน

---

## ลำดับรวม (ทำตามนี้)

| # | ใคร | งาน | แตะอะไร | gate ก่อนไปขั้นถัดไป |
|---|---|---|---|---|
| 0 | **พี่ฆัง** | Gen ภาพ 6 ใบใน Gemini | ไม่แตะโค้ด | มีไฟล์ภาพครบ 6 (ทำขนานได้เลย) |
| 1 | **ธาร** (read-only) | ตรวจว่ามีใครพึ่ง Core ออก license ไหม | อ่านอย่างเดียว | รายงาน "ไม่มี dependency" |
| 2 | **Devin + Cursor** | TASK-CORE-001 ปิด license ฝั่ง Core | Core: 2 API + UI + CLI + guard + test + docs | build/typecheck/lint/test ผ่าน + commit |
| 3 | **ธาร** (read-only) | รีวิว diff ของขั้น 2 | อ่านอย่างเดียว | PASS checklist (security + standard) |
| 4 | **Flint** | TASK-DB-001 แก้ migration safety | Core: `scripts/`, `migrations/`, docs, test | migration-safety test ผ่าน + commit |
| 5 | **ธาร** (read-only) | รีวิว diff ของขั้น 4 | อ่านอย่างเดียว | PASS checklist |
| 6 | **Trae + CodeBuddy** | TASK-UI-001 ใส่ภาพ 5 หน้า | Core? → **แต่ละโมดูล 6 repo** | contrast ≥4.5:1 + LCP ไม่แย่ลง |
| 7 | **Iceman + Muse Ember** | TASK-TAX-001 เฟส 1a → 1b | Core: `lib/tax.ts` + call sites + test | ตารางเทียบ old-vs-new ตรงถึงสตางค์ |

**ทำไมเรียงแบบนี้**
- 1-3 ก่อน: license = นโยบายธุรกิจ กระทบลูกค้า ถ้าพลาดคือ "ขายของไม่ได้" → ต้องปิดให้จบและรีวิวก่อนแตะอย่างอื่น
- 4-5: DB safety เป็นเรื่องความเสียหายถาวร (schema เสีย = กู้ยาก) → ทำหลัง license จบ แต่ก่อนงานเยอะ ๆ
- 6: UI เห็นผลเร็ว แต่ต้องรอไฟล์ภาพจากพี่ฆัง
- 7: ใหญ่สุด แตะ 9 ไฟล์ + ต้องมี test เทียบสตางค์ → ทำตอนที่ repo สะอาดแล้วเท่านั้น
- ขั้น 1 กับ 3/5 เป็นงานอ่านของธาร ไม่กินเวลาเขียน → ใช้เป็น "ประตูกันพลาด" ราคาถูก

---

## ขั้น 0 — พี่ฆัง Gen ภาพ (ทำได้เลยตอนนี้ ขนานกับขั้นอื่น)

ใช้ prompt จาก `Developer-Team/tasks/TASK-UI-001-homepage-backgrounds.md` §3
- 4 ใบ 16:9: F&B, Hotel, Retail, Rental
- 2 ใบ 4:5: Pharmacy, Service
- เก็บไฟล์ชื่อ: `background-home.jpg`, `background-hotel.jpg`, `background-pharmacy.jpg`, `background-retail.jpg`, `background-rental.jpg`, `background-service.jpg`

---

## ขั้น 1 — สั่งธาร (คัดลอกได้เลย)

```
ธารครับ งาน read-only audit ก่อนปิด license ฝั่ง Core

ตรวจใน /home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/
1) มีที่ไหนนอกจาก Micro-Business-Suite/app/api/admin/customers/[id]/license/route.ts
   และ app/api/bridge/admin-license/route.ts ที่เรียก createLicenseKey / เซ็น license key
2) มีโค้ดใดใน 8 repo ที่พึ่ง Core ในเรื่อง "ออก/ต่อ license" (ไม่ใช่ verify)
3) ใครใช้ MBS_ADMIN_LICENSE_TOKEN และใช้ทำอะไร
4) risk: ถ้าปิด ISSUE/RENEW ที่ Core แล้ว flow ไหนจะพัง

ห้ามแก้ไฟล์ใด ๆ · รายงานที่ Developer-Team/reports/AUDIT-CORE-001-license-dependency.md
สรุปท้าย: "ปลอดภัยที่จะปิด" หรือ "ห้ามปิดเพราะ <เหตุ>"
```

---

## ขั้น 2 — สั่ง Devin + Cursor (หลังขั้น 1 ผ่าน)

```
อ่าน Developer-Team/tasks/TASK-CORE-001-close-license-issuance.md แล้วทำตามทั้งหมด

repo: 00-PRODUCTS/Micro-Business-Suite เท่านั้น
ทำ 4 เฟสตาม card (API → UI+CLI → guard+test → docs)
ห้าม: แตะ DB / env / secret / repo MBA / push / deploy
ต้องส่ง: commit local + hash + ผล pnpm typecheck && pnpm lint && pnpm test
       + ผล pnpm check:license-authority
รายงานที่ Developer-Team/reports/TASK-CORE-001-report.md
```

---

## ขั้น 3 — สั่งธารรีวิว (หลังขั้น 2 ส่งงาน)

```
ธารครับ รีวิว diff ของ commit <hash> ใน 00-PRODUCTS/Micro-Business-Suite

โฟกัส:
1) ไม่มีช่องเซ็น license เหลือ (grep createLicenseKey / createHmac)
2) VERIFY ยังทำงานเหมือนเดิม + token MBS_ADMIN_LICENSE_TOKEN ยังถูกต้อง
3) ไม่มีการลบ/แก้ข้อมูล license ใน DB
4) ไม่มี secret/env หลุดใน diff
5) code standard + error handling (410 + code LICENSE_AUTHORITY_MBA)
6) test ใหม่กันถอยหลังได้จริง

ห้ามแก้โค้ด · ตอบ PASS/FAIL ทีละข้อ + เหตุผล
รายงานที่ Developer-Team/reports/AUDIT-CORE-001-review.md
```

---

## ขั้น 4 — สั่ง Flint

```
อ่าน Developer-Team/tasks/TASK-DB-001-fix-column-types-safety.md แล้วทำทั้ง 4 ชั้น

repo: 00-PRODUCTS/Micro-Business-Suite
ห้ามรัน SQL กับ DB ใด ๆ (ห้ามแม้แต่ local) — แก้ไฟล์/สคริปต์/test/docs เท่านั้น
ต้องส่ง: commit hash + ผล pnpm test (migration-safety test ต้องผ่าน)
       + grep ยืนยัน fix_column_types ไม่อยู่ใน FILES แล้ว
รายงานที่ Developer-Team/reports/TASK-DB-001-report.md
```

---

## ขั้น 5 — สั่งธารรีวิว DB

```
ธารครับ รีวิว diff ของ commit <hash> (TASK-DB-001)

โฟกัส: bootstrap ไม่มีทางแตะชนิดคอลัมน์แล้ว · backup table สร้างจริงก่อน ALTER
· guard IF EXISTS ครบ · rollback กู้ได้จริง · ไม่มี DROP/TRUNCATE/DELETE
· migration-safety test ดักได้จริง (ลองคิดเคสที่มันควร fail)
ห้ามแก้โค้ด · PASS/FAIL ทีละข้อ
รายงานที่ Developer-Team/reports/AUDIT-DB-001-review.md
```

---

## ขั้น 6 — สั่ง Trae + CodeBuddy (หลังภาพครบ)

```
อ่าน Developer-Team/tasks/TASK-UI-001-homepage-backgrounds.md

ใส่ภาพพื้นหลังหน้าแรก 6 โมดูล ตามหัวข้อ §4 (วิธีติดตั้ง)
- FNB: คง full-bleed เดิม เปลี่ยนไฟล์ภาพ
- Hotel: แถบภาพใต้ hero · Pharmacy/Service: การ์ดด้านขวา
- Retail/Rental: ภาพซ้อนในการ์ดเดิม + overlay ตามที่ระบุ
ห้ามแตะ logic/ข้อมูล — diff ต้องมีแค่ app/page.tsx + public/*.jpg ของแต่ละ repo
ต้องส่ง: ภาพย่อ/สกรีนช็อตหน้าแรก 6 หน้า + ค่า contrast + ผล LCP ก่อน/หลัง
```

---

## ขั้น 7 — สั่ง Iceman + Muse Ember (งานใหญ่สุด ทำท้ายสุด)

```
อ่าน Developer-Team/tasks/TASK-TAX-001-tax-profile-refactor.md
+ แผนละเอียดที่ Developer-Team/reports/TASK-EVAL-003-muse-ember.md

Iceman = ลงมือเขียน · Muse Ember = ตรวจแผน/หาจุดพลาดก่อน merge
ทำเฉพาะเฟส 1a (additive, ไม่แตะ DB) ก่อน แล้วหยุดรายงาน
ห้ามทำเฟส 2 (schema) จนพี่ฆังอนุมัติแยก
ต้องส่ง: ตารางเทียบ old-vs-new อย่างน้อย 30 เคส (ตรงถึงสตางค์) + commit hash
```

---

## กติกากลาง (ทุกขั้น)

1. **ห้ามขนาน**: ถ้าขั้นก่อนยังไม่ commit ห้ามเริ่มขั้นถัดไป (repo เดียวกัน)
2. **1 งาน = 1 commit** ที่ข้อความ commit ขึ้นต้นด้วย task id (`CORE-001: ...`)
3. ส่งงานไม่ครบ 3 อย่าง (รายงาน + hash + หลักฐานคำสั่ง) = **ไม่ผ่าน** ให้ทำใหม่
4. ฌอนเป็นคนตรวจรับสุดท้ายทุกงานก่อนรายงานพี่ฆัง
5. ห้าม push/deploy/แตะ prod DB ในทุกขั้น — commit local เท่านั้น
