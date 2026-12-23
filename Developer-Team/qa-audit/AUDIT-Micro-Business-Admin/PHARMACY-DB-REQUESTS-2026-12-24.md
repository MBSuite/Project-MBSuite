# Request ถึง MBA — Pharmacy: สิ่งที่ต้องมีใน DB (2026-12-24)

> ตอบกลับ `MBA-RESPONSE-2026-12-24-open-items.md` · ฝั่งโค้ด/UI Pharmacy ทีม Pharmacy ทำเอง ตามที่พี่ฆังสั่ง
> 2 รายการนี้ทำในโค้ดให้จบไม่ได้ถ้าไม่มี schema ใน DB

## 1. JWT revoke → คอลัมน์ `token_version`
- ตาราง: `mbs_pharmacy_users`
- ต้องการ: `token_version integer NOT NULL DEFAULT 0`
- ใช้ทำ: ฝัง `token_version` ใน JWT ตอน login; ตรวจกับ DB ทุก request; เมื่อ logout-all/เปลี่ยนรหัสผ่าน → `token_version = token_version + 1` ทำให้ token เก่าใช้ไม่ได้ทันที
- หมายเหตุ: ค่า default 0 ทำให้ token เดิมที่ไม่มี field ถูกปฏิเสธหลัง deploy (ยอมรับได้) หรือจะผ่อนด้วยการยอมรับ token ที่ไม่มี field ในช่วงเปลี่ยนผ่านก็ได้

## 2. Rate limit shared store (ไม่มี Redis ในระบบ)
- ไม่มี Redis/Upstash ตั้งไว้ใน env ของ Pharmacy
- ทางเลือกที่ทำได้ทันที: ตารางใน Postgres เดียวกัน
- ต้องการตาราง เช่น:
  ```sql
  CREATE TABLE mbs_pharmacy_rate_limits (
    key        text PRIMARY KEY,
    window_start timestamptz NOT NULL,
    count      integer NOT NULL DEFAULT 0
  );
  ```
- ใช้ทำ: sliding/fixed window ต่อ instance ที่แชร์กันใน serverless (แทน `Map` ใน `lib/rate-limit.ts`)
- ถ้าพี่ฆังเลือกซื้อ Redis/Upstash แทน ก็ไม่ต้องมีตารางนี้ (ต้องตั้ง env เพิ่ม)

## 3. Index (ถ้า MBA เห็นสมควร) สำหรับ latency
- `/staff/reports` และ `/staff/prescriptions` โหลด ~3–4s · query หลักใช้ `payment(company_id, paid_at)`, `order(company_id, status, paid_at)`, `order_item(order_id, company_id)`, `prescription(company_id, created_at)`
- ถ้ายังไม่มี index ตามคอลัมน์เหล่านี้ อาจช่วยได้ (ฝั่งโค้ด Pharmacy จะ tuning ต่อเอง)

## สถานะฝั่งโค้ดที่ทีม Pharmacy ทำแล้ววันนี้
- `/api/images/*`: บังคับ session + ตรวจว่า tenant ใน path ตรงกับร้านของ session
- License key: เข้ารหัส at-rest (AES-256-GCM, คีย์จาก SESSION_SECRET) รองรับค่าที่เคยเป็น plaintext


## อัปเดต 2026-12-24 (หลังตรวจ DB จริง)
- ✅ `token_version integer NOT NULL DEFAULT 0` มีใน `mbs_pharmacy_users` แล้ว → ทีม Pharmacy ทำ JWT revoke เสร็จ (commit `22df0cc`, ทดสอบจริง: token เก่าได้ 401 ทันทีหลังเปลี่ยนรหัสผ่าน)
- ❌ ยังไม่พบตาราง rate limit ของ Pharmacy (`mbs_pharmacy_rate_limits` ไม่มี; มีแต่ `login_rate_limits` ของ Core และตารางของ Hotel/Retail/Rental/Service) → ยังต้องมีตารางนี้ก่อนทำ shared rate limit (หรือพี่ฆังเลือก Redis)
- ℹ️ Index ที่มีอยู่แล้ว: `mbs_pharmacy_payments_paidat_idx`, `orders_status_idx`, `orders_company_idx`, `order_items_order_idx/company_idx`, `prescriptions_company_idx` → เพียงพอสำหรับ query หลัก; latency 3–4s น่าจะมาจาก session/license check ต่อ request หรือ cold start มากกว่า index
