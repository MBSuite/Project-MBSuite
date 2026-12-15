# Onsite Deployment & Data Separation Runbook — INTL Track (`onsite-deployment-runbook.md`)

> **สถานะ:** DRAFT Runbook (ยังไม่ลงมือ deploy จริง) · **จัดทำโดย:** อัล (พี่สี่) · **วันที่:** 2026-12-10
> **เป้าหมาย:** คู่มือมาตรฐานสำหรับติดตั้ง Track B (`INTL-Offline`) ให้ลูกค้าต่างประเทศ โดยรับประกันว่า **ไม่มีข้อมูลลูกค้าเดิม (ชุด A / TH-Main) รั่วไหลไปเด็ดขาด**

---

## 1. กฎเหล็กก่อนเริ่มเตรียมชุดติดตั้ง (Data Separation Gate)

- **ห้าม** คัดลอก, clone, หรือ `pg_restore` ข้อมูลจากฐานข้อมูล `TH-Main` (Neon `ep-delicate-base-b31rx7ol`) มาใช้กับลูกค้าใหม่เด็ดขาด
- **ห้าม** ใช้ `.env` เดิม, `SESSION_SECRET` เดิม, `LICENSE_SALT` เดิม, `BACKUP_ENCRYPTION_KEY` เดิม, หรือ Google Drive/OAuth token เดิมของชุด A
- ชุด B (`INTL-Offline`) ต้องเริ่มจาก **Database ว่าง + Schema Migrations ล่าสุด + Seed เฉพาะ Admin/Company ของลูกค้าใหม่** เท่านั้น

---

## 2. ข้อกำหนดหน้างาน (Hardware & Infrastructure Prerequisites)

ลูกค้าต้องเตรียมให้พร้อมก่อนวันติดตั้ง (แยกจากราคาซอฟต์แวร์):
1. **เครื่อง Server ร้าน (On-site Host):** Mini PC / Server รัน Linux (Ubuntu LTS แนะนำ) + Docker + Docker Compose, RAM ≥ 8–16 GB, SSD (ควรมี RAID หรือสำรองไดรฟ์)
2. **UPS (สำคัญมาก):** สำรองไฟสำหรับทั้งเครื่อง Server ร้าน, Router/Switch, และเครื่อง POS หลัก (อย่างน้อย 15–30 นาที เพื่อปิดระบบ/บันทึกข้อมูลได้ปลอดภัยเมื่อไฟดับ)
3. **Local Network (LAN):** POS หลายเครื่องในร้านเดียวกันเชื่อมต่อผ่าน LAN/Wi-Fi ภายในไปยังเครื่อง Server ร้าน (ไม่ต้องพึ่งเน็ตนอกร้านก็ขายได้)
4. **อุปกรณ์สำรองข้อมูลภายนอก:** USB External Drive หรือ Local NAS สำหรับเก็บสำเนา `pg_dump` ออฟไลน์

---

## 3. โครงสร้าง Container หน้าร้าน (`docker-compose.intl.yml`)

```text
[On-site Host (Linux + Docker)]
  ├── mbs-app         (Next.js app — Versioned Image tag, เชื่อมต่อ Local DB)
  ├── mbs-postgres    (PostgreSQL — ใช้ Named Volume + local disk bind)
  ├── mbs-sync-agent  (Outbound Sync Worker — ส่ง/รับข้อมูลกับ Core Hub)
  ├── mbs-backup      (Cron pg_dump รายวัน + เข้ารหัส AES-256-GCM ลง Local/USB)
  └── wireguard       (Optional: VPN Tunnel ขาออกเชื่อม Core Hub)
```

### สิ่งที่ต้องตรวจใน `.env` ชุด B (สร้างใหม่ 100%)
- `DATABASE_URL` → ชี้ `postgres://...@mbs-postgres:5432/...` (ภายใน Docker network)
- `SESSION_SECRET` → สุ่มใหม่ความยาว ≥ 32 bytes (`openssl rand -base64 48`) *(ไม่ใช้ `NEXTAUTH_SECRET`)*
- `LICENSE_SALT` & `MBS_LICENSE_KEY` → ชุดใหม่ของลูกค้า + ตรวจ `PRODUCT_MODE` ให้ตรงกับสัญญา (`subscription` vs `perpetual`)
- `BACKUP_ENCRYPTION_KEY` → สุ่มใหม่เฉพาะลูกค้ารายนี้
- `INTL_BRANCH_TOKEN` & `INTL_CORE_SYNC_URL` → Token เฉพาะสาขา

---

## 4. ขั้นตอนการตรวจพิสูจน์ก่อนส่งมอบ (Handover Verification Checklist)

ต้องตรวจผ่านครบทุกข้อก่อนส่งมอบเครื่องให้ลูกค้า:

1. **Data Separation Check:**
   - Query ตรวจสอบ `companies`, `users`, และตารางธุรกิจทั้งหมดใน Local DB และ Core DB ชุด B → ต้องมี **เฉพาะ** ข้อมูลบริษัทและผู้ดูแลระบบของลูกค้าใหม่ (จำนวน record ข้อมูลเดิม = `0`)
   - ตรวจ `env` ว่าไม่มี Endpoint ของ Neon `TH-Main` หรือ Google Drive Folder ของชุด A
2. **Offline Resilience Test (ตัดเน็ตจริง):**
   - ถอดสายเน็ต/ปิด WAN ที่ Router ร้าน
   - เปิด POS 2 เครื่องพร้อมกัน ทดสอบขายสินค้าเดียวกัน (เช็ก Transaction `FOR UPDATE` กันสต็อกติดลบ/เลขใบเสร็จซ้ำ)
   - ทดสอบออกใบเสร็จ, พิมพ์ใบเสร็จภาษาท้องถิ่น, และตรวจสอบ License Gate ในโหมดออฟไลน์
3. **Power-Loss & Recovery Test (จำลองไฟดับ / Restore Drill):**
   - ตรวจสอบว่า UPS ทำงานเมื่อตัดไฟหลัก และ `postgres` กลับมาพร้อมข้อมูลครบหลังรีสตาร์ท
   - ทดสอบกู้คืนไฟล์ backup ล่าสุด (`pg_restore`) ลงฐานข้อมูลทดสอบเพื่อวัด **RTO จริง** (บันทึกเวลาจริงไว้เป็นหลักฐาน)
4. **Sync Recovery Test (ต่อเน็ตกลับ):**
   - ต่ออินเทอร์เน็ตกลับ → ตรวจสอบว่า `sync-agent` ส่ง Outbox ที่ค้างทั้งหมดขึ้น Core Hub ได้ครบถ้วน
   - ทดสอบบังคับส่งซ้ำ (Idempotency Check) → ยอดขายและสต็อกบน Core ต้องไม่เบิ้ล

---

## 5. แนวทางการอัปเดตซอฟต์แวร์ (Software Update Policy)

- **กรณีมีอินเทอร์เน็ต:** Pull Versioned Docker Image จาก Registry (`ghcr.io/...:vX.Y.Z` — ห้ามใช้ `:latest`)
- **กรณีเน็ตช้า/ออฟไลน์:** นำ Image `.tar` bundle (`docker save`) ใส่ USB ไปโหลดเข้าเครื่องร้าน (`docker load`)
- **Pre-Flight Rule (บังคับ):** ก่อนอัปเดตหรือรัน DB Migration ทุกครั้ง **ต้องสั่งรัน Backup 1 รอบและตรวจ integrity ก่อนเสมอ** หาก Migration ล้มเหลวให้หยุดและ rollback ทันที
