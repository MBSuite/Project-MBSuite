---
name: bms-offline-sync-backup
description: BMS offline-first operations skill (local Docker Postgres, outbox push to HQ, backup/restore, offline license grace). Use when working on offline mode, branch sync, "push ขึ้นสำนักงานใหญ่", sync status, daily-close sync, local backup/restore, license ตรวจไม่ได้ตอนเน็ตขาด, or when the internet at a shop is down and the app must keep selling. Triggers: offline, local-first, docker postgres, outbox, intl-sync, sync agent, backup, restore, pg_dump, branch sync, license offline, grace period, สำรองข้อมูล, กู้คืน, ปุ่ม push, ออฟไลน์, license หมดอายุ.
---

# BMS Offline-first + Sync + Backup (ต้นแบบ)

> ต้นแบบสำหรับทุกโมดูลใน MBSuite (FNB เป็นโมดูลแรกที่ทำจริง)
> กฎเหล็ก: **ขาย/ทำงานในเครื่องได้เสมอ** · เน็ตเป็นเรื่องของ "การส่งต่อ" ไม่ใช่เรื่องของ "การขาย"
> อัปเดต: 2026-12-17 · หลักฐาน: P1 ทดสอบกับ mock hub ในเครื่อง, P2 ทดสอบ restore จริงบน disposable DB

## 1. หลักการ (invariants)

1. **Local Postgres (Docker) คือ DB ที่แอปอ่าน/เขียนจริง** ที่สาขา — ไม่ชี้ Neon ตรง
   - เน็ตตัด = ขายได้ต่อ, ล็อกอินได้, เปิดบิลได้
2. **Neon (cloud) เป็นสำเนาสำหรับสำนักงานใหญ่/สาขาอื่น** ไม่ใช่ทางเขียนหลักของสาขา
3. **ส่งขึ้นด้วย event/outbox เท่านั้น ห้าม dump ทับ Neon** — เพราะหลายสาขา/HQ เขียนพร้อมกัน ข้อมูลจะทับกัน
   - outbox มี `idempotency_key` (unique) → ส่งซ้ำไม่เกิดรายการซ้ำ
   - hub ตอบ `ackedSeq` → สาขา mark `acked` เฉพาะ seq ที่ประมวลผลสำเร็จ
4. **ส่งไม่สำเร็จ = ข้อมูลต้องไม่หาย** : แถวค้าง `pending` แล้วลองใหม่ ไม่ลบ
5. **Apply ฝั่ง hub ที่ผ่านการอนุมัติมีแค่ `order.paid`** (ผ่าน Bridge เดิม) ; event อื่นอยู่ใน inbox/projection จนกว่าจะมี mapping และมติ
   - **นโยบาย conflict ของ master data (มติเจ้าของ 2026-12-17: versioned merge)** — event master-data พก `version` (epoch ms เป็น string) ใน `event_data` ; hub projection เลือก version ใหม่กว่าชนะแม้ seq จะต่ำกว่า, version เท่ากันตัดสินด้วย seq, ถ้าไม่มี version ใช้ seq guard เดิม
   - ฝั่งสาขาบันทึกความล้มเหลวลง outbox (`retry_count`, `last_error`, `last_retry_at`) และแสดงในการ์ด sync ไม่ลบข้อมูลทิ้ง
6. **ห้ามถือว่า offline ผ่าน** จนกว่าจะมีหลักฐานตัดเน็ตจริงครบ (WAN cut, restart, power loss, conflict) ตาม `PLAN-2026-12-17-OFFLINE-LOCAL-DOCKER-SYNC-BACKUP.md`
7. ทุกงานที่มีผลภายนอก (Neon จริง, deploy, push, ตั้ง cron ระบบ) ต้องมีคำสั่งเจ้าของ + TOTP

## 2. ของจริงที่อยู่ที่ไหน

| ส่วน | ที่อยู่ |
|---|---|
| outbox enqueue (แอป) | `lib/intl-sync/outbox.ts` (`enqueueIntlOutboxEvent`, `emitIntlMasterEvent`) |
| push/status (แอป) | `lib/intl-sync/push.ts`, `app/api/sync/{status,push}/route.ts` |
| การ์ดสถานะ + ปุ่ม push | `components/staff/sync-status.tsx` (แคชเชียร์ + ปิดวัน) |
| push ตอนปิดร้าน | `app/api/manager/daily-close/route.ts` (หลัง enqueue `daily_close`) |
| sync agent (managed mTLS) | `infra/intl-poc/sync-agent.mjs` |
| outbox schema (draft) | `infra/intl-poc/001_intl_outbox_draft.sql` |
| backup / restore | `infra/intl-poc/backup.sh`, `infra/intl-poc/restore.sh` |
| hub (Core) | `Micro-Business-Suite` `/api/intl-sync/push`, `pull-queue`, `token/*` |

## 3. Env ของสาขา

| ตัวแปร | ความหมาย |
|---|---|
| `CENTRAL_SYNC_URL` | ปลายทาง hub (เช่น `https://hq.example.com`) |
| `BRANCH_SYNC_TOKEN` | branch token ที่ hub ตรวจ (static mode) |
| `BRANCH_CODE` | ชื่อสาขาใน outbox (ค่าเริ่มต้น `local`) |
| `BRANCH_SYNC_HMAC_SECRET` | ถ้าตั้ง จะเซ็น payload (HMAC sha256 + timestamp) |
| `SYNC_BATCH` | จำนวน event สูงสุดต่อรอบ (1–500, default 50) |
| `LOCAL_MODE=true` | เปิด emit outbox จาก flow ขาย/จ่ายเงิน/ปิดวัน |

Managed mTLS เพิ่ม `INTL_SYNC_MTLS_ENABLED`, `BRANCH_SYNC_TOKEN_FILE`, `SYNC_MTLS_{CERT,KEY,CA}_FILE` (ใช้กับ `sync-agent.mjs` เท่านั้น)

## 4. งานประจำ (คำสั่งที่ใช้ได้จริง)

### 4.1 เตรียม DB local ครั้งแรก
```bash
docker exec -i <pg-container> sh -c 'psql -U "$POSTGRES_USER" -d <db>' < infra/intl-poc/001_intl_outbox_draft.sql
```

### 4.2 กด push ด้วยมือ
- UI: หน้า `/staff/cashier` หรือ `/staff/manager/daily` → การ์ด "ซิงก์ขึ้นสำนักงานใหญ่" → **push เดี๋ยวนี้**
- API: `POST /api/sync/push` (cashier/admin) · ดูสถานะ `GET /api/sync/status`
- ผลลัพธ์: `{ ok, pushed, ackedSeq, applyFailed? }` ; ถ้า `ok:false` อ่าน `error` แล้วแก้ (ออฟไลน์ / ยังไม่ตั้งค่า / ไม่มีตาราง)

### 4.3 อัตโนมัติ
- ตอนปิดวัน: `daily-close` enqueue `daily_close` แล้ว push ต่อทันที (ถ้าตั้งค่า)
- รอบอื่น: ใช้ `sync-agent.mjs` ใน loop (`SYNC_INTERVAL_MS`) หรือ cron เรียก `node infra/intl-poc/sync-agent.mjs --once` (การติดตั้ง cron เป็น config ระดับระบบ → ต้องขออนุมัติ)

### 4.4 Backup (ในสาขา)
```bash
PGHOST=127.0.0.1 PGUSER=... PGPASSWORD=... PGDATABASE=<db> \
  BACKUP_DIR=/var/backups/fnb BACKUP_KEEP=14 ./infra/intl-poc/backup.sh

# เข้ารหัส (แนะนำเมื่อสำรองออกนอกเครื่อง)
BACKUP_PASSPHRASE=... ./infra/intl-poc/backup.sh
```
- ได้ `*.sql.gz` + `*.sha256` ; เก็บ newest 14 ไฟล์ (ปรับ `BACKUP_KEEP`)
- ห้ามเก็บ backup ใน repo / ห้าม commit

### 4.5 Restore (ทดสอบใน disposable DB ก่อนเสมอ)
```bash
# 1) สร้าง DB เปล่า
docker exec <pg> psql -U postgres -d postgres -c "CREATE DATABASE restore_check"
# 2) restore
PGHOST=127.0.0.1 PGUSER=... PGPASSWORD=... PGDATABASE=restore_check RESTORE_CONFIRM=yes \
  ./infra/intl-poc/restore.sh ./backup/<file>.sql.gz
# 3) ตรวจยอดสำคัญ (ต้องเท่ากัน)
psql -d menu_online -c "select count(*) from mbs_fnb_orders"
psql -d restore_check -c "select count(*) from mbs_fnb_orders"
```
- `restore.sh` ปฏิเสธถ้าไม่มี `RESTORE_CONFIRM=yes` และตรวจ sha256 ก่อน
- **ห้าม restore ทับ DB ที่สาขากำลังใช้งานอยู่** เว้นแต่มีขั้นตอนปิดแอปและมีเจ้าของสั่ง

### 4.6 เปิดโมดูลแบบ local (สคริปต์มาตรฐาน)
- ทุกโมดูลมี `docker-compose.yml` (Postgres ของตัวเอง) + `run-local.py`:
  `python3 run-local.py` เปิด DB+แอป+browser (Ctrl+C = down), `--keep-db`, `--stop`, `--no-open`
- คลิกขวา → Run as a Program ได้ (เปิด terminal ให้เองถ้ามี DISPLAY)
- พอร์ต DB local: FNB 54336 · Hotel 54331 · Retail 54332 · Service 54333 · Rental 54334 · Pharmacy 54335
- เปิดทีละโมดูล แล้ว down ก่อนเปิดตัวถัดไป (RAM)

## 5. เกณฑ์ตรวจรับ (acceptance)

- [ ] ตัดเน็ตระหว่างขาย → ขายต่อได้, ไม่มีหน้า 500, มีป้าย "ออฟไลน์"
- [ ] เน็ตกลับ → กด push → `รอส่ง` ลดเป็น 0 และ `ส่งแล้ว` เพิ่ม (ไม่ซ้ำ)
- [ ] push ซ้ำ event เดิม → hub ไม่ apply ซ้ำ (idempotency)
- [ ] hub ล่ม → push ขึ้น error แต่แถวยัง `pending` และขายต่อได้
- [ ] restart เครื่อง/ดับไฟ → ข้อมูลไม่หาย (Docker volume + backup)
- [ ] backup nightly มีไฟล์จริง + checksum + restore ผ่านใน DB เปล่า และยอดตรง
- [ ] หลักฐานเป็นภาพหน้าจอ/log จริง ไม่ใช่คำบอกเล่า

## 6. ห้ามทำ / ข้อจำกัดที่รู้อยู่

- ห้ามชี้แอปสาขาไป Neon โดยตรงในโหมดใช้งานที่สาขา
- ห้าม sync แบบ "ทับทั้งฐาน" (dump → Neon) เพราะจะทำข้อมูลสาขาอื่น/HQ หาย
- อย่าเปิด business-table apply ของทุก event ก่อนมี ID mapping (UUID ↔ integer), stock qty, และกฎ reversal
- Managed mTLS/token rotation = scaffolding ยังไม่ผ่านการรับรองบนเครือข่ายสาขาจริง
- T-03 offline pilot ยัง **NO EVIDENCE** จนกว่าจะทดสอบจริงครบ
- ข้อมูลทดสอบในระบบลบ/แก้ได้ทั้งหมด แต่ข้อมูล Neon จริงห้ามแตะโดยไม่มีอนุมัติ + TOTP

## 7. License ในโหมดออฟไลน์ (มติเจ้าของ 2026-12-17: ทำแบบยาวครั้งเดียว)

> ข้อเท็จจริงจาก FNB 2026-12-17: key เก็บใน DB local (`store_settings` key `licenseKey`) แต่การตรวจยิง MBA ผ่าน HTTP (`MBA_LICENSE_VERIFY_URL`, timeout 8 วิ, cache 60 วิ) ; ถ้าเน็ตขาดแล้วตรวจไม่ได้ โค้ดตั้ง `unverified` → `isLicenseReadOnly()` = true → **อ่านอย่างเดียว ขายไม่ได้** ซึ่งขัดกับ offline mode
>
> **มติเจ้าของ:** จะแก้ด้วย **signed license key** ครั้งเดียวให้จบ ไม่ทำแบบชั่วคราว (cache + grace) แล้วมาทำใหม่ 2 รอบ ; ยังไม่ลงมือตอนนี้ — วางแผนต่อหลังประชุมวันนี้ รายละเอียดใน `Developer-Team/dev-queue/PLAN-2026-12-17-LICENSE-OFFLINE-SIGNED-KEY.md`

**ห้าม:** คัดลอกตรรกะเซ็น/ตรวจ license key ของ MBA ไปไว้ในโมดูล (MBA เป็น authority เดียว) ; **hash ธรรมดาที่แอปคำนวณเองไม่ใช่หลักฐาน** ว่า key ซื้อจริง (ถ้าแอปคำนวณได้ คนอื่นก็ปลอมได้)

**แนวทางที่เลือก (ยังไม่ implement):**
1. MBA ออก key ที่ **เซ็นด้วย private key** (private key อยู่ใน MBA เท่านั้น) ; โมดูลฝังแค่ **public key** เพื่อตรวจ offline
2. payload ควรมี: `licenseId`, `shopCode`, `type` (trial/paid/permanent), `issuedAt`, `expiresAt` (หรือ null = ถาวร), `maxUsers`, `features[]`, `activatedAt?`
3. key 14 วัน: ถ้า MBA เซ็น `expiresAt` เป็นวันที่แน่นอนตั้งแต่ตอนออก key → ตรวจ offline ได้ทันที ; ถ้าจะนับจากวันเปิดใช้ ต้องเก็บ `activatedAt` และกันการย้อนนาฬิกา
4. offline = ตรวจ signature + วันหมดอายุในเครื่อง ; เรียก MBA เฉพาะเมื่อออนไลน์ เพื่อ revoke/ต่ออายุ/อัปเดต
5. ข้อจำกัดที่ยอมรับ: offline จะไม่เห็นการ revoke จนกว่าจะออนไลน์
6. UI ต้องแสดงสถานะ license + เวลาตรวจล่าสุดเสมอ ไม่กลืนเงียบ

**Acceptance (เมื่อลงมือ):**
- [ ] key valid → ตัดเน็ต → ยังขายได้จนถึงวันหมดอายุ (ไม่ขึ้นกับเน็ต)
- [ ] key หมดอายุ → read-only แม้ไม่มีเน็ต
- [ ] key ถาวร → ใช้ได้ตลอด
- [ ] แก้ payload ใน key → ตรวจไม่ผ่าน
- [ ] MBA ตอบ invalid/revoked ตอนออนไลน์ → read-only
- [ ] เน็ตกลับ → สถานะอัปเดต

## 8. ประวัติหลักฐาน

- 2026-12-17: E2E กับ hub จริงในเครื่อง (Core dev ชี้ disposable `mbs_test` + FNB dev ชี้ Docker local): แก้ชื่อเมนูผ่าน UI → กด push จากหน้าแคชเชียร์ → hub projection ได้ event พร้อม `version` จริง ; จากนั้นสร้าง conflict: 2 event ของ entity เดียวกัน โดย event version ใหม่มาก่อน (seq 4) และ version เก่ามาตามหลัง (seq 5) → กด push → projection **คงค่า version ใหม่ไว้** (source_seq 4) แม้ inbox จะมีทั้ง 2 แถว, ไม่มี error บนการ์ด
- 2026-12-17: P3 (app-side) ผ่านในเครื่อง: push ตอน hub ล่ม → แถวยัง `pending` + `last_error`/`retry_count` ถูกบันทึก และการ์ดขึ้น "ส่งไม่สำเร็จ 1 รายการ · …"; เปิด hub แล้ว push ซ้ำ → acked (seq 2) และข้อความล้มเหลวหาย ; สถานะแสดงรายการเก่าสุดที่ยังไม่ส่งด้วย
- 2026-12-17: master-data conflict policy = **versioned merge** (มติเจ้าของ). ทดสอบ SQL บน disposable `mbs_test` ผ่านครบ: version ใหม่กว่า + seq ต่ำกว่าชนะ, version เก่ากว่า + seq สูงกว่าไม่ชนะ, version เท่ากันใช้ seq, ไม่มี version ใช้ seq เดิม. Core `tsc` + eslint ผ่าน ; ยังไม่ได้ทดสอบ conflict end-to-end กับ hub จริง
- 2026-12-17: P1 push/status (mock hub) ผ่านในเครื่อง: pending 1 → acked 1, UI แสดง "ส่งแล้ว 1 รายการ (ถึง seq 1)" ; P2 backup+restore ผ่านบน disposable DB (`restore_check`) โดยนับแถวตรงกัน (orders 57, products 25, shops 27, users 83, payments 33)
