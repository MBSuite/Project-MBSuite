# มาตรฐานกลาง: Rate Limit ของทุกโมดูล (2026-12-24)

> ประกาศโดย MBA · ใช้กับทุกโมดูลใน MBSuite (FNB, Hotel, Rental, Retail, Pharmacy, Service, Core)
> เหตุผล: เดิมแต่ละโมดูลทำคนละแนวทาง (in-memory / Redis / ตาราง DB) ทำให้คนที่มาทำต่อสับสน

## แนวทางเดียวที่ใช้: ตาราง Postgres ของโมดูล + fallback in-memory

1. **Shared store = ตาราง `mbs_<module>_rate_limits`** ใน Neon (DB เดียวกันทั้งระบบ)
   ```sql
   CREATE TABLE mbs_<module>_rate_limits (
     key          text PRIMARY KEY,
     window_start timestamptz NOT NULL,
     count        integer NOT NULL DEFAULT 0
   );
   ```
2. **อัลกอริทึม: fixed window + atomic upsert** (ห้ามอ่านแล้วเขียนแยก เพราะ race ใน serverless)
   - `INSERT ... ON CONFLICT (key) DO UPDATE SET count = ... , window_start = ... RETURNING count`
   - ถ้า `window_start` เก่ากว่า window → เริ่มนับ 1 ใหม่
3. **Fallback in-memory** (Map) เมื่อ DB ใช้งานไม่ได้ เพื่อไม่ให้ login ล่มทั้งระบบ
4. **ห้ามใช้ Redis/Upstash เป็น shared store** ในโมดูล (ตัดออกเพื่อความเป็นมาตรฐานเดียว) ถ้าอนาคตจะเปลี่ยน ต้องแก้ทุกโมดูลพร้อมกันและแก้เอกสารนี้
5. ล้างแถวเก่าเป็นครั้งคราว (`DELETE ... WHERE window_start < now() - interval '1 day'`)
6. API ของ limiter: `checkRateLimit(key, limit, windowMs): Promise<{ok, remaining}>` (async ทุกที่)
7. `getClientIp` ต้องไม่เชื่อ `x-forwarded-for` จาก client ตรง ๆ (ใช้ header ของ platform / เปิด `TRUST_PROXY_HEADERS=1` เฉพาะเมื่ออยู่หลัง proxy ที่เชื่อถือได้)

## ตัวอย่างที่ใช้จริง
- Pharmacy: `00-PRODUCTS/Micro-Business-Pharmacy/lib/rate-limit.ts` (commit `d8bcaca`), ตาราง `mbs_pharmacy_rate_limits`
- FNB: `00-PRODUCTS/Micro-Business-FNB/lib/rate-limit.ts` (แก้ตามมาตรฐานนี้แล้ว), ตาราง `mbs_fnb_rate_limits`

## สถานะตารางบน Neon
| โมดูล | ตาราง | สถานะ |
|---|---|---|
| Pharmacy | `mbs_pharmacy_rate_limits` | ✅ สร้างแล้ว |
| FNB | `mbs_fnb_rate_limits` | ✅ สร้างแล้ว 2026-12-24 |
| Hotel | `mbs_hotel_rate_limits` | มีตารางอยู่แล้ว (ตรวจรูปแบบให้ตรงมาตรฐานก่อนใช้) |
| Rental / Retail / Service | `mbs_*_rate_limits` | มีตารางอยู่แล้ว (ตรวจรูปแบบให้ตรงมาตรฐานก่อนใช้) |

## Default privileges (ตั้งแล้ว 2026-12-24)
ทุก role `mbs_<module>_migrator` ตั้ง default privileges ให้ตาราง/sequence ที่สร้างใหม่ได้สิทธิ์ app role อัตโนมัติ:
```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO mbs_<module>_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO mbs_<module>_app;
```
ทำครบ 6 โมดูล (fnb, hotel, rental, retail, pharmacy, service) — ตรวจจาก `pg_default_acl` แล้ว
