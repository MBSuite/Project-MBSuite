# DEV REPORT — TASK-DEV-006 Data Separation Checklist (Handover INTL-New)

## Task ID
- ID: TASK-DEV-006
- Assignee: Iceman (OpenCode Dev)
- Date: 2026-12-10
- Status: DONE (checklist เอกสารเท่านั้น / ยังไม่ implement)

## Summary
- จัดทำ checklist ส่งมอบลูกค้าต่างประเทศรายใหม่ (INTL-New) เพื่อป้องกันข้อมูลลูกค้าเดิม (TH-Main) ปน
- Checklist ครอบคลุม pre-create, ห้ามทำ, พิสูจน์ก่อนส่งมอบ, หลังส่งมอบ, RACI และ unknowns
- อ้างอิงจาก Genesis plan + โครงสร้าง `05-SECRETS` (metadata/ชื่อไฟล์เท่านั้น) + สคริปต์ backup ที่มีอยู่จริง (read-only)

## Files Changed / Created
- `Developer-Team/reports/TASK-DEV-006-data-separation-checklist.md` (สร้างใหม่)

## What Was Checked
- คำสั่ง/การตรวจที่รัน:
  - `sed -n '1,260p' .../Developer-Team/tasks/TASK-DEV-006-data-separation-checklist.md`
  - อ่าน Genesis plan: `.../2026-12-10-แผนปรับโครงสร้าง-MBSuite-INTL-Offline-Data-Separation.md` (ข้อ 3,5,10,14)
  - ตรวจ metadata `05-SECRETS` (ชื่อไฟล์/README/LOCATIONS เท่านั้น): `ls -la 05-SECRETS && sed -n '1,120p' 05-SECRETS/README.md && sed -n '1,180p' 05-SECRETS/LOCATIONS.md`
  - ตรวจว่ามี/ไม่มีไฟล์ inventory ที่ระบุใน task: `sed -n '1,120p' 05-SECRETS/ENV-INVENTORY.md` (ผล: ไม่พบไฟล์)
  - อ่านอ้างอิง read-only: `00-PRODUCTS/Micro-Business-Suite/scripts/auto-backup.mjs`, `00-PRODUCTS/Micro-Business-Suite/scripts/backup-prod.mjs`, `00-PRODUCTS/Micro-Business-Suite/.env.example`, `docker-compose.yml`
- ผลลัพธ์ (หลักฐาน):
  - `05-SECRETS/README.md` และ `LOCATIONS.md` ระบุชัดว่าเป็นสำรอง env จริงที่มี credential, ห้าม commit/push/แชร์ และมีสำเนาหลายชั้น (ยืนยันความเสี่ยง secret leakage/cross-use)
  - `05-SECRETS/ENV-INVENTORY.md` ที่ task ระบุไว้ **ไม่พบในโฟลเดอร์ปัจจุบัน** (พบ `README.md`, `LOCATIONS.md`, `MANIFEST.sha256` ใน backup set ตาม LOCATIONS) — จึงบันทึกเป็นช่องว่างข้อมูล
  - `scripts/auto-backup.mjs` อัปโหลดไป Google Drive โฟลเดอร์ `Backup-Auto` และ dump ตาราง DB จริง (มี redaction password แต่ยังเป็นข้อมูลธุรกิจ) — ถ้าชี้ env/ปลายทางผิดเสี่ยงปน
  - `scripts/backup-prod.mjs` รับ DB URL จาก env/args และสร้างไฟล์ backup local — เสี่ยงผิดชุดถ้าใช้ env/URL ผิด
  - `docker-compose.yml` ปัจจุบันชี้ `DATABASE_URL` จาก env และคอมเมนต์ระบุ Neon pooled connection string (ต้องแยกชุด INTL ใหม่ ไม่ reuse)

## Compliance Check
- [x] ทำเฉพาะใน scope ที่ task card กำหนด (สร้างรายงาน 1 ไฟล์ใน `Developer-Team/reports/`)
- [x] ไม่แตะ TH-Main / prod DB / env จริง / secret
- [x] ไม่ commit / push / deploy
- [x] ไม่เดาข้อมูลที่ไม่มีหลักฐาน
- [x] ไม่เปิด/คัดลอกค่า env จริงใน `05-SECRETS` (อ่านเฉพาะ README/LOCATIONS/metadata ที่จำเป็น)

---

## 1) Checklist ก่อนสร้างระบบใหม่ (แยก DB/env/Drive/secret/license/admin)

| ID | รายการ (Pass/Fail) | เกณฑ์ผ่าน | หลักฐานที่ต้องเก็บ (masked) | ผู้รับผิดชอบหลัก |
|---|---|---|---|---|
| P-01 | [ ] สร้าง Track/Deployment ชุด INTL-New แยกจาก TH-Main | มีชื่อชุด/สภาพแวดล้อมชัดเจน (INTL-New) และไม่มีการใช้ resource TH-Main | ชื่อ environment/release track, แผน deploy แยก | ฌอน/อัล (แผน), Dev (ตาม task อนุมัติ) |
| P-02 | [ ] สร้าง DB ใหม่ว่างสำหรับ INTL-New (Core + โมดูลที่ใช้) | DB ใหม่ว่าง, ไม่ใช่ DB เดิม TH-Main, ไม่มี restore dump เก่า | DB identifier แบบ masked, เวลา create, ผลตรวจ schema-only | Dev ตาม task + พี่ฆังอนุมัติ |
| P-03 | [ ] ใช้ env ชุดใหม่ทั้งหมดสำหรับ INTL-New | ค่า env ทุกตัวที่เสี่ยงถูกสร้างใหม่/แยกชุด (ไม่มี reuse จาก TH-Main) | รายชื่อ key ที่ตั้งค่าแล้ว (ไม่แสดง value), แหล่งที่มา masked | Dev/ผู้ดูแล deploy |
| P-04 | [ ] แยก secret/keys สำคัญครบ | `SESSION_SECRET`, DB URL, `LICENSE_SALT`, `MBS_LICENSE_KEY`, Google token/encryption keys, backup keys แยกชุด | checklist key names + ผลตรวจความต่างแบบ masked (ไม่เปิดค่า) | พี่ฆัง/ผู้ถือ secret + Dev |
| P-05 | [ ] แยก Google Drive/backup destination ใหม่ | บัญชี/โฟลเดอร์ backup คนละปลายทางกับ TH-Main (เช่น ไม่ใช้โฟลเดอร์เดิม) | ชื่อโฟลเดอร์/บัญชีปลายทางแบบ masked, screenshot metadata | พี่ฆัง/ผู้ดูแล Google account |
| P-06 | [ ] แยก license/admin/company ตั้งต้นใหม่ | company/admin ของลูกค้าใหม่เท่านั้น; ไม่ import users/data เก่า | user list แรกเริ่ม (masked), company name/id | Dev + พี่ฆัง |
| P-07 | [ ] ปิด/จำกัด integration ที่ไม่พร้อม | OAuth/Drive/Gemini/email/sync ถูกตั้งตาม scope ที่อนุมัติ; ไม่ชี้ไปบัญชีเดิม | config matrix (เปิด/ปิด) | ฌอน/อัล/พี่ฆัง |
| P-08 | [ ] มี runbook rollback/backup ก่อนเริ่ม | มีแผน backup/restore/rollback ของ INTL-New โดยเฉพาะ | ลิงก์รายงาน TASK-DEV-005 + sign-off | ฌอน/อัล |

## 2) Checklist ห้ามทำ (No dump restore / copy / no shared secret / no shared Drive)

| ID | รายการห้ามทำ (ต้องไม่เกิด) | วิธีตรวจ | ผล (Pass=ไม่เกิด / Fail=เกิด) | ผู้รับผิดชอบ |
|---|---|---|---|---|
| N-01 | ห้าม restore/copy dump จาก TH-Main ไป INTL-New | ตรวจคำสั่ง/บันทึกงาน restore; ตรวจ provenance ของ backup source | [ ] | Dev/ผู้ดูแล DB |
| N-02 | ห้ามใช้ `DATABASE_URL/POSTGRES_URL` ชุด TH-Main กับ INTL-New | เทียบชื่อ env key และปลายทางแบบ masked (host/db name ไม่เปิด credential) | [ ] | Dev/ผู้ดูแล deploy |
| N-03 | ห้าม reuse `SESSION_SECRET`, `LICENSE_SALT`, `MBS_LICENSE_KEY`, encryption keys ข้ามชุด | ตรวจ checklist การสร้าง key ใหม่ (evidence ว่าสร้างใหม่; ไม่เทียบค่าแบบเปิดเผย) | [ ] | พี่ฆัง/ผู้ถือ secret |
| N-04 | ห้าม reuse Google OAuth token/Drive folder/backup target ข้ามชุด | ตรวจ account ID/folder name ปลายทางแบบ masked | [ ] | พี่ฆัง/ผู้ดูแล Google |
| N-05 | ห้าม copy ไฟล์ `.env` จริงจาก TH-Main มาใช้ตรง ๆ | ตรวจประวัติการจัดเตรียม env (ไฟล์ใหม่/เทมเพลตใหม่) | [ ] | Dev |
| N-06 | ห้ามนำข้อมูลผู้ใช้/ลูกค้า/ใบเสร็จ/สินค้าเก่าจาก TH-Main เข้าระบบใหม่ | ตรวจ row counts ตารางธุรกิจ + sample masked | [ ] | Dev + QA/PM |
| N-07 | ห้ามเปิดค่า secret ในรายงาน/แชท/เอกสาร | review รายงานก่อนส่ง; scan คำที่เสี่ยง | [ ] | ทุกคน |
| N-08 | ห้ามแตะ TH-Main/prod DB ระหว่างเตรียมชุด INTL-New | ตรวจขอบเขตคำสั่ง/งานที่ทำ | [ ] | Dev/PM |

## 3) Checklist พิสูจน์ก่อนส่งมอบ (Query/ตรวจปลายทางแบบ masked, Evidence ที่ต้องเก็บ)

| ID | การพิสูจน์ (Pass/Fail) | วิธีตรวจ (masked/safe) | Evidence ที่ต้องเก็บ |
|---|---|---|---|
| V-01 | [ ] DB ปลายทางถูกชุด (INTL-New) | ตรวจชื่อ DB/host แบบ masked จาก config/runtime metadata; เทียบกับค่า TH-Main ว่า “คนละชุด” โดยไม่เปิด credential | screenshot/บันทึก masked endpoint identifier |
| V-02 | [ ] ตารางธุรกิจหลักว่าง/ไม่มีข้อมูลลูกค้าเดิม | รัน query นับแถวเฉพาะชุด INTL-New (เช่น users/customers/invoices/payments/quotations/expenses/products) และบันทึกผลเป็นตัวเลข | ผล row counts + เวลา query + ระบุ environment |
| V-03 | [ ] มีเฉพาะข้อมูลตั้งต้นที่ตั้งใจสร้าง | ตรวจรายชื่อ company/admin เริ่มต้น (masked email/name) ว่าเป็นของลูกค้าใหม่ | รายการ admin/company masked |
| V-04 | [ ] Backup ชี้ปลายทางใหม่ | ตรวจ config/ผลรัน backup ว่าโฟลเดอร์/บัญชีปลายทางเป็นชุดใหม่ (ไม่ใช่ TH-Main) | log แบบ masked + ชื่อโฟลเดอร์ปลายทาง |
| V-05 | [ ] ไฟล์ backup ไม่ปนข้อมูลชุดเดิม | ตรวจ metadata backup ล่าสุด (timestamp/ชื่อไฟล์/ปลายทาง) และทดสอบ restore ในสภาพแวดล้อมทดสอบแยก | backup manifest + ผล restore drill |
| V-06 | [ ] Google Drive/OAuth tokens ไม่ reuse | ตรวจว่า token/credential ถูกสร้างใหม่สำหรับชุดนี้ (หลักฐานเชิงกระบวนการ) | บันทึกวันที่สร้าง credential ใหม่ (masked) |
| V-07 | [ ] Sync/agent identity แยกสาขา/แยกชุด | ตรวจ branch/company identity และ endpoint config ไม่ชี้ TH-Main | config matrix masked |
| V-08 | [ ] ไม่มี secret รั่วใน artifacts | ตรวจรายงาน/runbook/log ที่แชร์ ไม่มีค่า secret/URL เต็มที่มี credential | checklist review + ผลค้นคำเสี่ยง |

## 4) Checklist หลังส่งมอบ (Monitoring, Backup Destination Verification, Access Review)

| ID | รายการหลังส่งมอบ (Pass/Fail) | เกณฑ์ผ่าน | Evidence |
|---|---|---|---|
| O-01 | [ ] ตรวจ backup job ทำงานสำเร็จตามรอบ | มี backup ล่าสุดในปลายทางที่ถูกต้องตามกำหนด | backup log + timestamp |
| O-02 | [ ] ตรวจปลายทาง backup ซ้ำอีกครั้งหลัง go-live | ยืนยันยังเป็นปลายทาง INTL-New ไม่เปลี่ยนกลับผิดชุด | ภาพ/บันทึก masked |
| O-03 | [ ] ทบทวนสิทธิ์เข้าถึง (access review) | เฉพาะผู้มีสิทธิ์เท่านั้นเข้าถึง DB/Drive/env/hosting ได้ | รายชื่อผู้มีสิทธิ์ (role-based) |
| O-04 | [ ] ตรวจ monitoring sync/health พื้นฐาน | เห็นสถานะ sync ล่าสุด, error ล่าสุด, outbox ค้าง (ถ้ามี) | dashboard/log snapshot |
| O-05 | [ ] ทำ restore drill ตามรอบ | กู้คืนได้ในสภาพแวดล้อมทดสอบแยก และบันทึกผล | รายงาน restore drill |
| O-06 | [ ] บันทึก incident/runbook updates | เหตุการณ์ผิดปกติถูกบันทึกและอัปเดต runbook | incident log |

## 5) RACI เล็ก ๆ (พี่ฆัง/ฌอน/อัล/Dev ใครทำอะไร)

| งาน | พี่ฆัง (Owner) | ฌอน (PM) | อัล (Arch/Review) | Dev (Iceman/Flint) |
|---|---|---|---|---|
| ตัดสินใจ go/no-go, data residency, SLA/ราคา | A/R | C | C | I |
| กำหนด scope/task card/DoD | C | A/R | C | I |
| ออกแบบสถาปัตยกรรม/รีวิว spec | C | C | A/R | C |
| เตรียม env/secret ใหม่ (ค่า) | A/R (ถือ secret) | C | C | C/I (ตามขอบเขต) |
| สร้าง DB ใหม่ว่าง/ติดตั้งตาม task ที่อนุมัติ | A (อนุมัติ) | C | C | R |
| ตรวจ data separation ก่อนส่งมอบ | C | A/R | R (review) | R (เตรียม evidence) |
| Backup/restore drill | C | A | C | R |
| Access review หลังส่งมอบ | A/R | C | C | I |

> R = Responsible, A = Accountable, C = Consulted, I = Informed

## 6) ช่องว่างข้อมูลที่ต้องยืนยัน

1. ไม่พบไฟล์ `05-SECRETS/ENV-INVENTORY.md` ในโฟลเดอร์ปัจจุบัน (task ระบุให้อ่าน) — ต้องยืนยันไฟล์อ้างอิงล่าสุด (`LOCATIONS.md`/MANIFEST ใน backup set หรือไฟล์อื่น)
2. รายการตารางธุรกิจที่ใช้ตรวจ row counts ขั้นสุดท้าย (Core + โมดูลที่ใช้จริงของลูกค้า INTL) ยังต้องล็อกตาม scope
3. ปลายทาง backup ที่อนุมัติสำหรับ INTL-New (local เท่านั้น / local+offsite / Google Drive บัญชีไหน) ยังไม่ยืนยัน
4. เกณฑ์ “ข้อมูลตั้งต้นที่อนุญาต” (company/admin/demo data) ยังไม่ยืนยัน
5. ผู้ถือ secret/ผู้อนุมัติ access review ของชุด INTL-New ยังไม่ระบุรายชื่อ
6. นโยบาย data residency และข้อจำกัดการเข้าถึงข้ามประเทศยังไม่ lock

## Risks / Unknowns
- ความเสี่ยงสูงสุด: reuse DB/env/backup ปลายทางเดิม ทำให้ข้อมูล TH-Main ปนไปชุด INTL-New
- `auto-backup.mjs` มีการ dump ตารางธุรกิจและอัปโหลด Drive; ถ้าผิด env จะกระทบความลับข้อมูลทันที
- เอกสาร inventory ใน `05-SECRETS` ไม่ครบตามที่ task อ้างถึง (`ENV-INVENTORY.md` หาย/ไม่อยู่ path นี้) อาจทำให้ทีมตรวจสอบคลาด

## Next Recommendation
- ใช้ checklist นี้ร่วมกับ TASK-DEV-005 (runbook) และ TASK-DEV-003 (sync spec) ก่อนอนุมัติ pilot
- ให้ PM สร้าง “evidence sheet” แยกสำหรับการส่งมอบแต่ละลูกค้า (masked) และให้ ฌอน+อัล รีวิวก่อน Go-live

*Checklist นี้เพื่อป้องกัน data leakage ระหว่าง TH-Main และ INTL-New เท่านั้น — ไม่ใช่การลงมือ deploy/แก้ระบบจริง*
