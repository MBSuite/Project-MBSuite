# PLAN-KIRO: ระบบ Offline/Local Docker Compose Mode + Server Pull Sync (MBSuite INTL Track)

> **ผู้เขียนเดิม:** Kiro · **ปรับปรุงตามมติที่ประชุมและสถาปัตยกรรมจริงโดย:** อัล (พี่สี่)  
> **วันที่:** 2026-12-13  
> **สถานะ:** ปรับปรุงตามมติที่ประชุมและคำยืนยันพี่ฆังแล้ว — ย้ายเข้า `Developer-Team/dev-queue` (เริ่มทำหลังปิดงาน P1 ใน `PLAN-2026-12-13.md` หรือทำ PoC แยก Track)  

> **อัปเดต 2026-12-14 (Iceman, local/draft เท่านั้น):** เริ่ม Phase 1 F&B PoC แล้วบางส่วน (ไม่ใช่ full architecture). ทำแล้ว: draft schema SQL (`001/002`), outbox helper, wiring `order.paid/receipt.voided/stock.delta/daily_close` แบบ `LOCAL_MODE=true`, sync-agent draft, Core hub intake draft (`INTL_SYNC_HUB_ENABLED`), backup script, e2e-local smoke, regression 62/62 บน disposable DB. ยังไม่ทำ: domain-apply จริง, pull coordinator/mTLS/token lifecycle/rate-limit, app image จริง, full E2E stack, migration apply บน target DB จริง. รายละเอียดหลักฐานดู `PLAN-2026-12-13.md` และ `STATUS-2026-12-14.md`.
> **เอกสารคู่กัน (Spec & Runbook):** `sync-spec-intl.md`, `onsite-deployment-runbook.md`, `2026-12-13-PLAN-KIRO-Quota-Enforce-Audit.md`

> ⚠️ **SUPERSEDED (นโยบาย 2026-12-25 · ตรวจซ้ำ 2026-12-30):** เนื้อหา “Server Pull Sync” ในแผนนี้เป็นข้อเท็จจริง ณ 2026-12-13 คงไว้เป็นบันทึกประวัติ **ไม่ใช่นโยบาย production ปัจจุบัน** — นโยบายที่มีผลคือ **Franchise Push Sync** (สาขา Push ขึ้น Neon เมื่อออนไลน์; MBA ไม่ดึงรายวัน) ตาม `../qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md` ข้อ 2 และ `../../AGENTS.md` · `Micro-Business-Admin/scripts/sync-docker-from-neon.sh` เป็น **dev mirror เท่านั้น** (Neon→Docker)

---

## สรุปสถานะปัจจุบัน & กฎเหล็ก

### ✅ ยืนยันแล้ว
- **มติที่ประชุม (ยืนยันซ้ำโดยพี่ฆัง 2026-12-13):** เมื่อลูกค้าเน็ตตัด ให้ POS บันทึกข้อมูลลง **Docker Compose ประจำสาขา** ก่อนทันที และเมื่อต่อเน็ตกลับมาได้ **Server กลางจะดึงข้อมูลจาก Docker (Server Pull / Managed Queue)** แบบ idempotent ไม่เบิ้ล
- **ยังไม่มี implementation** ของ Docker Compose หน้าร้าน + Outbox + Sync Agent ในโค้ด 6 โมดูล (มีเอกสาร Spec ใน `sync-spec-intl.md` และ `onsite-deployment-runbook.md`)
- **เรื่อง Quota User:** แยกติดตามใน [2026-12-13-PLAN-KIRO-Quota-Enforce-Audit.md](./2026-12-13-PLAN-KIRO-Quota-Enforce-Audit.md) (FNB ยืนยัน `FREE_USER_SEATS = 4`, แอปอื่น = `2`)

### 🔒 กฎแยกข้อมูล (Data Separation Gate — ห้ามละเมิด)
- **ชุด A (`TH-Main`):** Neon Singapore (`ep-delicate-base-b31rx7ol`) + Vercel สำหรับลูกค้าเดิมในไทย — **ห้ามแก้ทับ / ห้าม restore dump ข้าม Track / ห้ามใช้ secrets หรือ Google Drive เดิมร่วมกับชุด B**
- **ชุด B (`INTL-Offline`):** ระบบสำหรับลูกค้าใหม่ต่างประเทศ — แยก 100% (DB ว่างใหม่, `.env` ใหม่, `SESSION_SECRET` / `LICENSE_SALT` / `BACKUP_ENCRYPTION_KEY` ใหม่, per-branch token เฉพาะร้าน)
- **ห้าม** `git push` / deploy / แตะ prod DB โดยไม่มีอนุมัติ + TOTP

---

## 1. ARCHITECTURE: Docker Compose หน้าร้าน + Server Pull Sync

### 1.1 Topology ภาพรวม (Track B — INTL Offline-First)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                CENTRAL SERVER — TRACK B (INTL Central Hub)                  │
│   Core Hub (PostgreSQL)   +   Sync Pull Coordinator (/api/intl-sync/*)      │
│   - คุมลำดับคิว / Rate Limit / Watermark ต่อ (company_id, branch_id)        │
│   - เก็บ Master Data (SKU, ราคา, Tax Profile, สิทธิ์) เป็น Single Source      │
│   - บังคับ Idempotent Upsert (ไม่เบิ้ลเมื่อดึงซ้ำ)                            │
└───────────────────────────────────────▲─────────────────────────────────────┘
                                        │
          HTTPS / WireGuard (mTLS + Per-Branch Token)
          * เมื่อต่อเน็ตได้: Server กลางดึงจาก Docker (Outbound-Triggered Pull
            ช่วยทะลุ NAT/CGNAT ที่ร้านโดยไม่ต้องเปิดพอร์ตขาเข้าที่ Router)
                                        │
        ┌───────────────────────────────┼───────────────────────────────┐
        ▼                               ▼                               ▼
┌───────────────────┐           ┌───────────────────┐           ┌───────────────────┐
│ Branch 1 (Docker) │           │ Branch 2 (Docker) │           │ Branch N (Docker) │
├───────────────────┤           ├───────────────────┤           ├───────────────────┤
│ [POS 1..K via LAN]│           │ [POS 1..K via LAN]│           │ [POS 1..K via LAN]│
│         │         │           │         │         │           │         │         │
│         ▼         │           │         ▼         │           │         ▼         │
│ • mbs-app (Next)  │           │ • mbs-app (Next)  │           │ • mbs-app (Next)  │
│ • mbs-postgres    │           │ • mbs-postgres    │           │ • mbs-postgres    │
│   (Local DB +     │           │   (Local DB +     │           │   (Local DB +     │
│    Outbox seq)    │           │    Outbox seq)    │           │    Outbox seq)    │
│ • mbs-sync-agent  │           │ • mbs-sync-agent  │           │ • mbs-sync-agent  │
│ • mbs-backup      │           │ • mbs-backup      │           │ • mbs-backup      │
│   (AES-256-GCM)   │           │   (AES-256-GCM)   │           │   (AES-256-GCM)   │
└───────────────────┘           └───────────────────┘           └───────────────────┘
```

### 1.2 Data Flow

#### 1.2.1 ระหว่างใช้งานปกติ / เน็ตตัด (Local-First ใน Docker Compose)
```text
POS 1..K (LAN) → mbs-app (Docker) → mbs-postgres (Local PostgreSQL ใน Docker)
                                        │
                                        ├─ บันทึกธุรกรรม + ตัดสต็อกแบบ FOR UPDATE
                                        └─ เขียน event ลง sync_outbox (BIGSERIAL seq) ใน tx เดียวกัน
```
- แม้เน็ตตัด 100% ร้านยังเปิดบิล รับชำระ ออกใบเสร็จ และตัดสต็อกลง **Local PostgreSQL ใน Docker Compose** ได้ต่อเนื่อง
- **ข้อกำหนดหน้างาน:** เครื่อง Server ร้าน + Router + POS หลัก ต้องต่อผ่าน **UPS** (สำรองไฟ 15–30 นาที) เพื่อกันไฟล์ระบบเสียหายเมื่อไฟดับ

#### 1.2.2 เมื่อต่อเน็ตได้ (Server ดึงจาก Docker — Managed Pull)
```text
1. mbs-sync-agent รายงานสถานะ / ขอคิวจาก Central Hub (Outbound Poll)
   (หรือ Central Hub ดึงผ่าน WireGuard Tunnel ตามรอบเวลาที่กำหนด)
2. Central Hub สั่งรอบดึง + กำหนดขนาด batch (คุมคิวไม่ให้หลายสาขาชนกัน)
3. ส่ง/ดึง Upstream Batch (events ที่ seq > last_acked_upstream_seq)
4. Central Hub ตรวจ (company_id, branch_id, idempotency_key) → Apply แบบ Idempotent → Ack seq
5. ดึง Downstream Master Data (version > last_downstream_master_version) ลงสาขา
```

### 1.3 Local Stack (`docker-compose.intl.yml` per Branch)

> ใช้ **PostgreSQL** เสมอ (ตรงกับ Prisma `provider = "postgresql"`, `UUID`, `JSONB`, `FOR UPDATE` ของ 6 โมดูล) — **ไม่ใช้ SQLite** และใช้ versioned image tag (ไม่ใช้ `:latest` บน production)

```yaml
services:
  mbs-app:
    image: ghcr.io/mbsuite/fnb-app:${APP_VERSION}
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://${PG_USER}:${PG_PASSWORD}@mbs-postgres:5432/${PG_DB}
      - LOCAL_MODE=true
      - BRANCH_CODE=${BRANCH_CODE}
      - SESSION_SECRET=${SESSION_SECRET}
    depends_on:
      mbs-postgres:
        condition: service_healthy
    restart: unless-stopped

  mbs-postgres:
    image: postgres:15-alpine
    volumes:
      - mbs_pgdata:/var/lib/postgresql/data
      - ./backup:/backup
    environment:
      - POSTGRES_DB=${PG_DB}
      - POSTGRES_USER=${PG_USER}
      - POSTGRES_PASSWORD=${PG_PASSWORD}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${PG_USER} -d ${PG_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  mbs-sync-agent:
    image: ghcr.io/mbsuite/sync-agent:${SYNC_AGENT_VERSION}
    environment:
      - DATABASE_URL=postgresql://${PG_USER}:${PG_PASSWORD}@mbs-postgres:5432/${PG_DB}
      - INTL_CORE_SYNC_URL=${INTL_CORE_SYNC_URL}
      - INTL_BRANCH_TOKEN=${INTL_BRANCH_TOKEN}
      - BRANCH_CODE=${BRANCH_CODE}
      - POLL_INTERVAL_SECONDS=300
    depends_on:
      mbs-postgres:
        condition: service_healthy
    restart: unless-stopped

  mbs-backup:
    image: ghcr.io/mbsuite/pg-backup:${BACKUP_VERSION}
    volumes:
      - ./backup:/backup
    environment:
      - DATABASE_URL=postgresql://${PG_USER}:${PG_PASSWORD}@mbs-postgres:5432/${PG_DB}
      - BACKUP_ENCRYPTION_KEY=${BACKUP_ENCRYPTION_KEY}
      - BACKUP_SCHEDULE=0 */2 * * *   # ทุก 2 ชม. ลง encrypted volume + USB/NAS (sync ขึ้น cloud วันละครั้ง)
    depends_on:
      mbs-postgres:
        condition: service_healthy
    restart: unless-stopped

volumes:
  mbs_pgdata:
```

---

## 2. MVP PILOT: F&B Module

### 2.1 เหตุผลที่เลือก F&B เป็น Pilot
| ข้อดี | รายละเอียด |
|---|---|
| **Business Critical** | ร้านอาหาร/คาเฟ่ต้องรับออเดอร์และคิดเงินได้แม้เน็ตตัด |
| **Transaction ชัดเจน** | Orders → Payments → Daily Close และมี tenant isolation ด้วย `company_id` อยู่แล้ว |
| **รองรับหลายเครื่องในร้าน** | POS/ครัว/แคชเชียร์ใน LAN ต่อเข้า `mbs-postgres` เครื่องเดียวกันได้ทันที |

### 2.2 Scope MVP (Phase 1 — F&B)
| ฟีเจอร์ | คำอธิบาย |
|---|---|
| **Local DB (`mbs-postgres` ใน Docker)** | PostgreSQL 15 ใน Docker Compose ประจำสาขา ใช้ schema เดียวกับโมดูล |
| **Outbox Pattern (`BIGSERIAL seq`)** | บันทึก event ลง `mbs_fnb_sync_outbox` ใน transaction เดียวกับธุรกิจ ใช้ลำดับ monotonic `seq` ไม่พึ่ง clock เครื่อง |
| **Idempotency Keys** | บังคับ `UNIQUE (company_id, idempotency_key)` ฝั่งรับ ป้องกันดึงซ้ำแล้วข้อมูลเบิ้ล |
| **Append-Only + Stock Delta** | ใบเสร็จเป็น Append-Only (`receipt.voided` แทนการแก้/ลบ), สต็อกส่งเป็น `stock.delta` (`+/-`) |
| **Sync Status UI + Reconciliation** | แสดงเวลาซิงก์ล่าสุด/คิวค้างในหน้า POS และรายงานสรุปผล sync (acked / pending / failed) |
| **Encrypted Local Backup (`pg_dump`)** | Backup อัตโนมัติเข้ารหัส AES-256-GCM ลง Local + USB/NAS |

### 2.3 Roadmap ขยาย
| Phase | แอป | ขอบเขต |
|---|---|---|
| **Phase 1** | F&B | MVP Local Docker Compose + Outbox/Pull Sync + Encrypted Backup |
| **Phase 2** | Retail | เพิ่ม `stock.delta` และรับ downstream ราคา/SKU จาก Core |
| **Phase 3** | Hotel / Pharmacy / Rental / Service | ขยาย pattern เดียวกันตามความต้องการลูกค้า INTL |
| **Phase 4** | Core Hub | Supply Intelligence Dashboard + Central Sync Monitoring |

---

## 3. DATA MODEL: Outbox / Watermark / Idempotency (PostgreSQL)

### 3.1 New Tables (F&B Local + Central)

```sql
-- 1. Outbox queue ฝั่งสาขา (เรียงลำดับด้วย seq ไม่พึ่ง clock ท้องถิ่น)
CREATE TABLE mbs_fnb_sync_outbox (
    seq             BIGSERIAL PRIMARY KEY,
    id              UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    company_id      VARCHAR(20) NOT NULL REFERENCES mbs_fnb_shops(code) ON DELETE CASCADE,
    branch_id       VARCHAR(64) NOT NULL,
    event_type      VARCHAR(50) NOT NULL,   -- order.paid, receipt.voided, stock.delta, daily_close
    entity_id       VARCHAR(64) NOT NULL,
    idempotency_key TEXT NOT NULL UNIQUE,   -- '<branch_id>:<event_type>:<entity_id>:<seq>'
    event_data      JSONB NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, sent, acked, failed
    retry_count     INT NOT NULL DEFAULT 0,
    last_error      TEXT,
    last_retry_at   TIMESTAMPTZ,
    acked_at        TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mbs_fnb_outbox_pending
    ON mbs_fnb_sync_outbox (company_id, status, seq);

-- 2. Watermark ฝั่งสาขา (ติดตามจุดที่ server ดึงและ ack ล่าสุด)
CREATE TABLE mbs_fnb_sync_state (
    company_id                      VARCHAR(20) PRIMARY KEY REFERENCES mbs_fnb_shops(code) ON DELETE CASCADE,
    branch_id                       VARCHAR(64) NOT NULL,
    last_acked_upstream_seq         BIGINT NOT NULL DEFAULT 0,
    last_downstream_master_version  BIGINT NOT NULL DEFAULT 0,
    last_sync_at                    TIMESTAMPTZ,
    last_sync_status                VARCHAR(20) NOT NULL DEFAULT 'idle', -- idle, syncing, ok, error
    last_error                      TEXT,
    updated_at                      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Idempotency tracker ฝั่งรับ (Central Hub — scoped ต่อ company_id)
CREATE TABLE mbs_fnb_idempotency_tracker (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      VARCHAR(20) NOT NULL,
    branch_id       VARCHAR(64) NOT NULL,
    idempotency_key TEXT NOT NULL,
    applied_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_fnb_idempotency_company_key UNIQUE (company_id, idempotency_key)
);

-- 4. Dead-letter / Anomaly log (สำหรับ audit กรณี 4xx หรือ conflict ที่ต้องตรวจ)
CREATE TABLE mbs_fnb_sync_anomalies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      VARCHAR(20) NOT NULL,
    branch_id       VARCHAR(64) NOT NULL,
    outbox_seq      BIGINT,
    event_type      VARCHAR(50) NOT NULL,
    payload         JSONB NOT NULL,
    reason          TEXT NOT NULL,
    resolution      VARCHAR(30) NOT NULL DEFAULT 'pending', -- pending, resolved, ignored
    resolved_by     UUID REFERENCES mbs_fnb_users(id),
    resolved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 3.2 Sync Events Type
| ทิศทาง | Event Type | คำอธิบาย | หลักการ |
|---|---|---|---|
| Upstream (Docker → Server) | `order.paid` / `receipt.created` | บิลและยอดชำระ | Append-Only |
| Upstream (Docker → Server) | `receipt.voided` / `credit_note.created` | ยกเลิก/ลดหนี้บิลเดิม | Append-Only (ห้ามลบ/แก้บิลเดิม) |
| Upstream (Docker → Server) | `stock.delta` | เปลี่ยนแปลงสต็อก (`+`/`-` + เหตุผล) | Delta Ledger (ไม่ทับยอดรวม) |
| Upstream (Docker → Server) | `restock.requested` | คำขอเติมสินค้าจากสาขา | Append-Only |
| Upstream (Docker → Server) | `daily_close` | สรุปปิดกะ/ปิดวัน | Snapshot ต่อกะ |
| Downstream (Server → Docker) | `master.snapshot` / `master.delta` | เมนู, SKU, ราคา, Tax Profile, พนักงาน | Core/Central Wins (versioned) |

### 3.3 Conflict Resolution Rules (ตรง `sync-spec-intl.md` & หลักบัญชี ALCOA+)
| ประเภทข้อมูล | กฎ |
|---|---|
| **ยอดขาย / ใบเสร็จ** | **Append-Only** — ห้ามแก้ไขหรือลบทับใบเสร็จที่ออกแล้ว; ถ้ายกเลิกให้สร้าง event `receipt.voided` หรือ `credit_note.created` อ้างอิงใบเสร็จเดิม |
| **สต็อกสินค้า** | **Movement Delta (`+/-`)** — รวม delta จากทุกเครื่อง/ทุกรอบ sync ไม่เขียนทับ `stock_qty` ตรงๆ |
| **Master Data (สินค้า/ราคา/Tax/สิทธิ์)** | **Core/Central Wins** — ร้านรับ version ใหม่ลงมาใช้งาน ห้ามสาขาแก้ทับส่วนกลาง |
| **ลำดับเหตุการณ์ (Clock Skew)** | ใช้ **Monotonic `BIGSERIAL seq`** ของ Outbox เป็นหลัก และบันทึก server `applied_at` เมื่อเข้า Central Hub (ไม่พึ่งเวลาเครื่อง POS) |

---

## 4. FAILURE SCENARIOS + TEST PLAN

| Failure | Impact | Recovery | Test Plan |
|---|---|---|---|
| **เน็ตตัดกลางวัน** | ส่งขึ้น Server ไม่ได้ชั่วคราว | POS ทำงานต่อบน `mbs-postgres` ใน Docker; เมื่อเน็ตกลับมา Server ดึงเฉพาะ `seq > last_acked_upstream_seq` | ตัด WAN router → เปิด 5 ออเดอร์ + จ่ายเงิน → ต่อ WAN กลับ → ตรวจว่าเข้า Server ครบ 5 รายการ |
| **ดึงซ้ำ / เน็ตหลุดระหว่าง Ack** | อาจส่ง batch เดิมซ้ำ | Central ตรวจ `UNIQUE (company_id, idempotency_key)` แล้วข้ามซ้ำ | ส่ง batch เดิมซ้ำ 3 รอบ → ยอดขายและสต็อกบน Central ต้องไม่เบิ้ล |
| **2 POS ขายพร้อมกันในร้าน** | แย่งตัดสต็อก/เลขบิล | Transaction + row lock (`FOR UPDATE`) บน `mbs-postgres` ใน Docker | ยิงขายสินค้าเดียวกันพร้อมกันจาก 2 เครื่อง → สต็อกไม่ติดลบ, เลขบิลไม่ซ้ำ |
| **ไฟดับกลางบิล** | Container หยุดกะทันหัน | UPS ช่วยให้ `mbs-postgres` ปิด/flush WAL ปลอดภัย; กลับมาตรวจ WAL/Outbox แล้ว sync ต่อ | ทดสอบ restart container ระหว่างทำงาน → ข้อมูลที่ commit แล้วอยู่ครบ |
| **Clock เครื่องสาขาเพี้ยน** | timestamp ท้องถิ่นผิด | การเรียงลำดับใช้ `seq` (ไม่พึ่ง clock ท้องถิ่น) | ตั้งเวลาเครื่องสาขาผิด 1 ชม. → ลำดับ outbox `seq` และ `applied_at` ฝั่ง Server ยังถูกต้อง |
| **ดิสก์เต็ม / Local DB เสีย** | บันทึกต่อไม่ได้ | Alert แอดมิน + ล้างไฟล์ backup เก่าตาม retention / กู้จาก `pg_restore` | ทำ **Restore Drill** จากไฟล์เข้ารหัสลงเครื่องทดสอบและวัด RTO จริง |

---

## 5. SECURITY / OPS

### 5.1 Security
| Area | Implementation |
|---|---|
| **Transport & NAT** | Outbound HTTPS (TLS 1.2+) หรือ WireGuard Tunnel — **ห้ามเปิด Port Forward ขาเข้าที่ Router ร้าน** |
| **Sync Auth** | **Per-Branch Bearer Token** ผูกกับ `(company_id, branch_id)` + HMAC payload signature (**ห้ามใช้** `MBS_BRIDGE_TOKEN` ตัวเดียวร่วมกันหลายบริษัท) |
| **Backup Encryption** | `pg_dump -Fc` เข้ารหัส **AES-256-GCM** ด้วย `BACKUP_ENCRYPTION_KEY` เฉพาะลูกค้า |
| **Secrets Separation** | `.env` ชุด B สร้างใหม่ 100% ห้ามนำค่าจากชุด A (`TH-Main`) มาใช้ |

### 5.2 Operations (อ้างอิง `onsite-deployment-runbook.md`)
- **ติดตั้งหน้าร้าน:** เตรียม Linux Host + Docker Compose + UPS + External USB/NAS, สุ่ม secrets ใหม่, ตรวจ **Data Separation Check** (จำนวน record ของชุด A ต้อง = `0`)
- **Backup & Retention:** Local encrypted backup ทุก 2 ชม. (`0 */2 * * *` ลง Volume + USB/NAS), ซิงก์ขึ้น Cloud storage ของ Track B วันละ 1 ครั้ง (Retention: 30 วัน local / 90 วัน cloud)
- **Restore Drill:** ใช้ `pg_restore` กู้ลง DB ใหม่และบันทึก **RTO จริง** (ห้ามการันตีตัวเลข RTO ก่อนทดสอบจริง)
- **Software Update:** ใช้ Versioned Image (`ghcr.io/...:vX.Y.Z`) หรือ `.tar` bundle ผ่าน USB; **บังคับทำ Pre-flight Backup + ตรวจ integrity ก่อน migrate/update ทุกครั้ง**

---

## 6. IMPLEMENTATION PLAN (Phased)

> **เงื่อนไขเริ่มงาน:** ให้ปิดงาน P1 ใน `PLAN-2026-12-13.md` ก่อน (หรือทำ PoC Docker Compose แยก branch โดยไม่กระทบ prod)

### Phase 0: Preparation & PoC (2–3 วัน)
- [ ] ยืนยันการอนุมัติ `G0-4` (disposable local PostgreSQL + test server)
- [ ] สร้าง feature branch `feat/intl-offline-docker` (แยก repo ที่เกี่ยวข้อง)
- [ ] จัดทำ `docker-compose.intl.yml` + healthcheck + `mbs-backup` (`pg_dump` + AES-256-GCM)
- [ ] ออกแบบ OpenAPI contract สำหรับ `/api/intl-sync/{poll-queue,upstream,downstream}`

### Phase 1: F&B MVP (2–3 สัปดาห์)
- [ ] เพิ่ม Prisma migration ตาราง `mbs_fnb_sync_outbox`, `mbs_fnb_sync_state`, `mbs_fnb_idempotency_tracker`, `mbs_fnb_sync_anomalies`
- [ ] ผูกการเขียน Outbox `BIGSERIAL seq` เข้าใน transaction ของ `order.paid`, `receipt.voided`, `stock.delta`, `daily_close`
- [ ] พัฒนา `mbs-sync-agent` (Outbound-Triggered Pull + Exponential Backoff + Dead-letter `failed` เมื่อเจอ 4xx)
- [ ] พัฒนาหน้าจอ Sync Status & Reconciliation บน POS/Staff Settings

### Phase 2: Offline Resilience & Restore Drill (1 สัปดาห์)
- [ ] ทดสอบตัด WAN จริง + 2 POS พร้อมกัน + Duplicate Replay 3 รอบ (Idempotency Test)
- [ ] ทำ Restore Drill (`pg_restore`) วัด RTO จริงตาม `onsite-deployment-runbook.md`
- [ ] ทดสอบบน Pilot F&B (ชุด B 100% — ห้ามปนข้อมูลชุด A)

### Phase 3: ขยายสู่ Retail / Hotel / โมดูลอื่น (4–6 สัปดาห์)
- [ ] Retail (`stock.delta` + Master Data downstream)
- [ ] Hotel / Pharmacy / Rental / Service

---

## 7. RISKS + APPROVAL REQUIREMENTS

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| ข้อมูลชุด A (`TH-Main`) รั่วไปชุด B | Low | Critical | Data Separation Gate + script ตรวจ DB ว่างและ `.env` ใหม่ก่อนส่งมอบ |
| ไฟดับทำ Local DB เสียหาย | Medium | High | บังคับ UPS หน้างาน + `pg_dump` เข้ารหัสทุก 2 ชม. ลง USB/NAS |
| Sync ซ้ำ / ข้อมูลเบิ้ล | Medium | High | `UNIQUE (company_id, idempotency_key)` + Append-Only + Stock Delta |
| 4xx schema mismatch ค้างคิว | Low | Medium | หยุด retry อัตโนมัติ เปลี่ยนเป็น `failed` + แจ้งเตือนบน Dashboard |

### DB Migration & TOTP
- ทดสอบบน Local Docker / Disposable DB / Staging: ไม่ต้องใช้ TOTP
- Run migration หรือเปลี่ยนแปลงบน Production DB (`TH-Main`) / Deploy production: **ต้องขออนุมัติ + TOTP จากพี่ฆังทุกครั้ง**

---

## 8. APPENDIX: References
- Sync Specification: [sync-spec-intl.md](../../เอกสารการประชุมกับทีมผู้สร้าง%20(Genesis)/sync-spec-intl.md)
- Onsite Runbook: [onsite-deployment-runbook.md](../../เอกสารการประชุมกับทีมผู้สร้าง%20(Genesis)/onsite-deployment-runbook.md)
- แผนงานหลัก: [PLAN-2026-12-13.md](./PLAN-2026-12-13.md)
- แผน Quota & Bridge Link: [2026-12-13-PLAN-KIRO-Quota-Enforce-Audit.md](./2026-12-13-PLAN-KIRO-Quota-Enforce-Audit.md)
