# คิวงาน Iceman (ทำถัดจาก Flint / ทำคู่ได้)

**บทบาท:** Dev (แก้โค้ดได้ในเครื่อง) — รับงาน API/state machine/transaction/atomic logic
**ห้าม:** push/deploy/login Vercel/แตะ prod DB/แตะ `.env*`/`05-SECRETS`

## เริ่มงาน (บังคับ)
```bash
cd /home/neon13/workspace/services/next/BMSuite
sed -n '1,220p' Developer-Team/dev-queue/README.md
# ดู diff ค้างจริงก่อนแตะ
git -C 00-PRODUCTS/Micro-Business-Pharmacy diff --stat
git -C 00-PRODUCTS/Micro-Business-Suite diff --stat
git -C 00-PRODUCTS/Micro-Business-Hotel diff --stat
```

## งาน Iceman (เรียงลำดับ)

### I-01 (P0) — รีวิว/ปิด QW1-2 Pharmacy POST completed bypass
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- ไฟล์: `app/api/prescriptions/route.ts`
- เป้าหมาย: POST ห้ามสร้าง completed/cancelled โดยข้าม FEFO+StockMovement
- ตรวจ: schema, response, UX message, type/build

### I-02 (P0, สำคัญ) — QW1-3 Prescription transition/atomic dispense
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- ไฟล์: `app/api/prescriptions/[id]/route.ts`
- เป้าหมาย:
  - transition ชัดเจน (`pending -> completed|cancelled` เท่านั้นถ้ายังไม่มี reversal policy)
  - กัน double-dispense (claim สถานะ atomic)
  - FEFO decrement atomic/pessimistic พอสมควร
  - ห้าม completed -> pending/cancelled เงียบ
  - ห้ามลบ completed ที่มี movement/audit implication
- ต้องส่งมอบเพิ่ม:
  - test case matrix (concurrent complete, complete ซ้ำ, cancel หลัง complete, POST completed)
  - ระบุว่า runtime concurrency ยังไม่ได้รันถ้าไม่มี disposable DB

### I-03 (P0) — QW1-4 Stock batch qty race / delete policy
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- ไฟล์: `app/api/stock-batches/[id]/route.ts` (และดู `route.ts`)
- เป้าหมาย: ลด stale delta; ทำ policy delete/reversal ให้สอดคล้อง ledger
- ถ้าเลือก policy "ห้ามลบเมื่อมี movement" ให้คงไว้และทำข้อความ/เอกสารชัดเจน

### I-04 (P0) — QW1-6 Core bridge SEC-02 (ต้องรอ G0-2 ก่อนเปลี่ยน behavior เพิ่ม)
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- ไฟล์: `app/api/bridge/sync/route.ts`
- สถานะปัจจุบันใน working tree: ปิด default legacy shared token แล้ว, อนุญาตเฉพาะ env `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN=true`
- งานที่ทำได้ทันที (ไม่ต้องรอ policy):
  - เพิ่ม regression tests ใน `tests/` ให้ครอบคลุม default deny + legacy env opt-in
  - ตรวจผลกระทบกับ caller เดิม (FNB/Retail/Hotel/Pharmacy/Rental/Service bridge callers)
- ห้ามเปลี่ยนเป็นเปิด default อีก

### I-05 (P0) — QW1-7 Core IDOR evidence-based
- Repo: `00-PRODUCTS/Micro-Business-Suite`
- ไฟล์: `app/api/invoices/delete/route.ts` (และค้นหา expense routes จริง)
- เป้าหมาย: ปิดเฉพาะจุดที่มีจริง
- หมายเหตุจากหลักฐาน: ไม่พบ `app/api/expenses/*` และไม่พบ expense actions ตามชื่อที่ค้น — ต้องรายงาน evidence ไม่สร้างไฟล์หลอก

### I-06 (P1) — Hotel booking state machine
- Repo: `00-PRODUCTS/Micro-Business-Hotel`
- ไฟล์: `app/api/bookings/[id]/route.ts` (ดู route.ts ด้วย)
- เป้าหมาย:
  - enforce transitions (`reserved->checked_in->checked_out`, `reserved->cancelled`, ฯลฯ ตาม policy)
  - checkout idempotent (ไม่สร้าง housekeeping ซ้ำ)
  - set `checkOut` เมื่อ checkout แล้ว null
  - เปลี่ยน roomId ต้องจัดการสถานะห้องเก่า/ใหม่ให้ไม่ค้าง
  - recheck overlap เมื่อ reschedule/ย้ายห้อง

### I-07 (P1) — Concurrency tests (เมื่อ G0-4 อนุมัติ disposable DB)
- ห้ามแตะ prod DB
- ทดสอบ: prescription complete พร้อมกัน, stock adjust พร้อมกัน, booking checkout ซ้ำ, promotion patch ชนกัน

## คำสั่งตรวจ repo ที่แตะ
```bash
cd 00-PRODUCTS/Micro-Business-Pharmacy && pnpm typecheck && pnpm lint && pnpm build
cd ../Micro-Business-Suite && pnpm typecheck && pnpm lint && pnpm build
cd ../Micro-Business-Hotel && pnpm typecheck && pnpm lint && pnpm build
```

## ส่งมอบ
- ระบุไฟล์/behavior ที่เปลี่ยน
- ระบุสิ่งที่ "ตั้งใจไม่ทำ" เพราะรอ policy (G0-2/G0-3/G0-4)
- ถ้าแก้ต่อจาก diff เดิม ให้บอกว่าเพิ่มจากฐานของใคร (Flint/งานก่อนหน้า) แต่ไม่เดาชื่อถ้าไม่รู้
