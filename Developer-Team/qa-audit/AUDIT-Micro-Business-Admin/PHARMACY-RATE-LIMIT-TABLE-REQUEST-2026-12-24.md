# Request ถึง MBA — Pharmacy ยังขาดตาราง rate limit (2026-12-24)

> ต่อจาก `PHARMACY-DB-REQUESTS-2026-12-24.md` · ตรวจ DB จริงแล้ว
> ฝั่งโค้ด Pharmacy: JWT revoke ทำเสร็จแล้ว (`22df0cc`) เพราะ `token_version` มีแล้ว

## สถานะ DB ที่ตรวจ (information_schema)
- ✅ `mbs_pharmacy_users.token_version integer NOT NULL DEFAULT 0`
- ❌ ไม่มีตาราง rate limit ของ Pharmacy
  - ที่มี: `login_rate_limits` (Core), `mbs_hotel_rate_limits`, `mbs_retail_rate_limits`, `mbs_rental_rate_limits`, `mbs_service_login_rate_limits`

## สิ่งที่ต้องการ
ตารางสำหรับ shared rate limit ของ Pharmacy (แทน `Map` ใน `lib/rate-limit.ts` ที่ไม่แชร์ข้าม serverless instance):

```sql
CREATE TABLE mbs_pharmacy_rate_limits (
  key          text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  count        integer NOT NULL DEFAULT 0
);
```

- ถ้า MBA จะใช้โครงเดียวกับโมดูลอื่น (คอลัมน์ `key/window_start/count`) ได้เลย
- ถ้าพี่ฆังเลือกซื้อ Redis/Upstash แทน บอกได้ จะไม่ต้องมีตารางนี้ (แต่ต้องเพิ่ม env)
- หลังมีตารางแล้ว ทีม Pharmacy จะ implement limiter + ทดสอบให้ทันที

## หมายเหตุ latency (ไม่ต้องทำอะไรเพิ่ม)
Index หลักมีครบ (`mbs_pharmacy_payments_paidat_idx`, `orders_status_idx`, `orders_company_idx`, `order_items_order_idx/company_idx`, `prescriptions_company_idx`) → 3–4s น่าจะมาจาก session/license check ต่อ request หรือ cold start มากกว่า index
