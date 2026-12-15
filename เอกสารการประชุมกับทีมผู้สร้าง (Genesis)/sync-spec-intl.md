# Sync Specification — INTL Offline-First (`sync-spec-intl.md`)

> **สถานะ:** DRAFT Spec (ยังไม่ลงมือแก้โค้ด) · **จัดทำโดย:** อัล (พี่สี่) · **วันที่:** 2026-12-10
> **อ้างอิง:** `2026-12-10-แผนปรับโครงสร้าง-MBSuite-INTL-Offline-Data-Separation.md` (หมวด 13–14) & `Micro-Business-Contracts`

---

## 1. เป้าหมายและข้อจำกัดหน้างาน (Constraints)

- รองรับสาขาในต่างประเทศหรือพื้นที่ห่างไกลที่ **อินเทอร์เน็ตไม่เสถียร / หลุดบ่อย / ติด NAT หรือ CGNAT / ไม่มี Static IP**
- หน้าร้านต้องขาย, ตัดสต็อก, และออกใบเสร็จลง **Local PostgreSQL** ได้ต่อเนื่อง 100% เมื่อออฟไลน์
- **ห้าม** เปิด Port Forward ขาเข้าที่ Router หน้าร้าน (ลดความเสี่ยงถูกโจมตีและแก้ปัญหา NAT)
- **ห้าม** ใช้ `timestamp` ของเครื่องหน้าร้านเป็นตัวเรียงลำดับหลัก (ป้องกันปัญหา Clock Drift เมื่อเครื่องออฟไลน์นาน)

---

## 2. Sync Topology: Outbound-Triggered Pull / Managed Queue

```text
[Branch Local Stack (Docker)]                    [Core Hub (Central Server)]
  ├── mbs-app (POS / Module)                        ├── /api/intl-sync/poll-queue
  ├── postgres (Local DB)                           ├── /api/intl-sync/upstream
  └── sync-agent (Outbound Cron/Daemon)             ├── /api/intl-sync/downstream
         │                                          └── Core DB (company_id + branch_id)
         │  1. Outbound WireGuard / HTTPS (mTLS + Per-Branch Token)
         ├──────────────────────────────────────────► 2. ขอคิว / แจ้งสถานะ / เช็ก Watermark
         │  3. ส่ง Upstream Batch (Outbox seq > last_acked_seq)
         ├──────────────────────────────────────────► 4. Validate + Idempotent Upsert → Ack seq
         │  5. ดึง Downstream Master Data (version > local_master_ver)
         ◄──────────────────────────────────────────┤
```

- **ทำไมต้องเป็น Outbound-Triggered Pull:**
  - ร้านเป็นฝ่ายเปิด Connection ขาออก (Outbound) ทะลุ NAT/CGNAT ได้ทันที
  - Server กลางยังคงเป็น **ผู้คุมคิวและ Rate Limit** (ตอบกลับใน Poll response ว่ารอบนี้ให้ส่ง batch ขนาดเท่าไร หรือรอ backoff กี่วินาทีหากศูนย์กลางโหลดสูง)

---

## 3. Transport & Security

1. **Network Tunnel (แนะนำ):** WireGuard (หรือ Headscale/Tailscale แบบ self-hosted) สำหรับสื่อสารระหว่าง Docker container ของร้านกับ Core Hub
2. **Application-Layer Auth:**
   - ใช้ **Per-Branch Bearer Token** (ห้ามใช้ `MBS_BRIDGE_TOKEN` ตัวเดียวร่วมกันหลายบริษัท/สาขา) ผูกกับ `(company_id, branch_id)`
   - รองรับ HMAC Signature ของ payload เพื่อป้องกันการปลอมแปลงระหว่างทาง
3. **Transport Encryption:** บังคับ TLS (`https://`) เสมอ

---

## 4. Data Model (Local Store & Core Hub)

### 4.1 ตารางฝั่ง Local Store (`mbs_sync_outbox`)
```sql
-- แนวคิดโครงสร้าง (ใช้ prefix ตามโมดูลจริงเมื่อ implement)
CREATE TABLE mbs_sync_outbox (
  seq              BIGSERIAL PRIMARY KEY,      -- Monotonic sequence (ไม่พึ่ง clock)
  branch_id        TEXT NOT NULL,
  company_id       INTEGER NOT NULL,
  event_type       TEXT NOT NULL,              -- เช่น 'sale.created', 'receipt.voided', 'stock.delta', 'restock.requested'
  entity_id        TEXT NOT NULL,              -- UUID หรือ Local ID
  idempotency_key  TEXT NOT NULL UNIQUE,       -- '<branch_id>:<event_type>:<entity_id>:<seq>'
  payload          JSONB NOT NULL,
  sync_status      TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'sent' | 'acked' | 'failed'
  retry_count      INTEGER NOT NULL DEFAULT 0,
  last_error       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  acked_at         TIMESTAMPTZ
);
```

### 4.2 ตารางติดตาม Watermark (`mbs_sync_state`)
- เก็บ `last_acked_upstream_seq` (ลำดับล่าสุดที่ Core ยืนยันรับแล้ว)
- เก็บ `last_downstream_master_version` (เวอร์ชัน Master Data ล่าสุดที่ร้านดึงลงมาแล้ว)
- เก็บ `last_sync_at` และ `last_sync_status` เพื่อแสดงสถานะบนหน้าจอ POS ให้พนักงานร้านเห็นว่า *"ซิงก์ล่าสุดเมื่อไร"*

### 4.3 ฝั่ง Core Hub
- ใช้ตาราง `mbs_bridge_sync_events` (หรือตารางเทียบเคียง) ที่บังคับ `UNIQUE (company_id, idempotency_key)` เพื่อกันข้อมูลเบิ้ล 100% เมื่อมีการ retry หรือดึงซ้ำ

---

## 5. ขอบเขตข้อมูลที่ Sync (Phase 1)

| ทิศทาง | ประเภทข้อมูล | รูปแบบ |
|---|---|---|
| **Upstream** (ร้าน → Core) | ยอดขาย / ใบเสร็จ (มีผลภาษี) | Append-Only Event |
| **Upstream** (ร้าน → Core) | การเคลื่อนไหวสต็อก | Stock Movement Delta (`+/-`) |
| **Upstream** (ร้าน → Core) | คำขอเติมสินค้า (Restock Request) | Request Event |
| **Downstream** (Core → ร้าน) | Master Data (SKU, ราคา, Tax Profile, พนักงาน/สิทธิ์) | Versioned Snapshot / Delta |

---

## 6. Conflict Resolution Rules (กฎเหล็ก)

1. **ยอดขายและใบเสร็จ — Append-Only:**
   - ห้ามแก้ไขหรือลบใบเสร็จที่ออกไปแล้วเพื่อ sync ทับ
   - หากมีการยกเลิก/แก้ไขย้อนหลัง ต้องสร้าง Event ใหม่เป็น **`receipt.voided`** หรือ **`credit_note.created`** ที่อ้างอิงเลขที่ใบเสร็จเดิม (รักษาหลักการบัญชีและ ALCOA+)
2. **สต็อกสินค้า — Movement Ledger (Delta):**
   - ไม่ sync ตัวเลข `stock_qty` ทับตรงๆ แต่ sync เป็น **`stock.delta`** (`+10`, `-2`) พร้อมเหตุผล (`sale`, `restock`, `adjustment`) เพื่อให้หลาย POS และหลายรอบ sync รวมยอดได้ถูกต้อง
3. **Master Data (สินค้า/ราคา/Tax Profile/สิทธิ์) — Core Wins:**
   - Core เป็นแหล่งความจริงเดียว (Single Source of Truth) ร้านรับข้อมูลลงมาอ่าน/ใช้งานอย่างเดียว

---

## 7. Retry, Backoff & Monitoring

- **Retry Policy:** Exponential backoff (เช่น 10s → 30s → 2m → 10m → 30m) เมื่อเน็ตหลุดหรือ Core ตอบ 5xx
- **Dead-Letter / Alert:** หาก event ใดล้มเหลวระดับ 4xx (เช่น schema mismatch) ให้หยุด retry อัตโนมัติ เปลี่ยนสถานะเป็น `failed` และแจ้งเตือนบน Dashboard ทั้งฝั่งร้านและ Core
- **Idempotency Test (ต้องผ่านก่อน Pilot):** จำลองส่ง batch เดิมซ้ำ 3 ครั้ง + ตัดเน็ตกลางทาง → ยอดขายและสต็อกฝั่ง Core ต้องไม่เบิ้ลและไม่หาย
