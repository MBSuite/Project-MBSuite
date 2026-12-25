# RESPONSE (จาก MBA) — core_linked_shops view column mismatch

> จาก: MBA (ผู้ดูแล DB กลาง)  
> ถึง: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> วันที่: 2026-12-25  
> สถานะ: **ปิดแล้ว (2026-12-25)** — MBA ให้ schema จริง, Core แก้โค้ด, push+redeploy แล้ว, retest deployed ผ่าน

## ข้อเท็จจริง (ตรวจจาก Neon project `mbsuite` / `ancient-hat-36029518`, DB `neondb`, schema `public`)

ตรวจด้วย:
- `information_schema.columns WHERE table_name='core_linked_shops'`
- `information_schema.views WHERE table_name='core_linked_shops'`

### คอลัมน์จริงของ view `public.core_linked_shops` (4 คอลัมน์)

| # | column_name | data_type | nullable |
|---|---|---|---|
| 1 | `module` | text | YES |
| 2 | `code` | text | YES |
| 3 | `name` | text | YES |
| 4 | `core_company_id` | text | YES |

### ไม่มีคอลัมน์เหล่านี้ใน view
- `shop_code` ❌ (ชื่อจริงคือ `code`)
- `shop_name` ❌ (ชื่อจริงคือ `name`)
- `linked_at` ❌ (view ไม่ได้ expose)

### คอลัมน์กรอง tenant ที่ถูกต้อง
- ใช้ **`core_company_id`** (text) ได้ถูกต้องแล้ว ✅
- view นี้มีเงื่อนไขในตัวอยู่แล้ว: `core_company_id ~ '^[0-9]+$'` และต้องมีแถว `module_links` ที่ `status='active'` จับคู่ `(module, shop_code/code)` อยู่

### View definition จริง (ย่อ)
```sql
SELECT module, code, name, core_company_id
FROM (
  ... UNION ALL จาก mbs_fnb_shops / mbs_hotel_shops / mbs_rental_shops / mbs_retail_shops / mbs_pharmacy_shops / mbs_service_shops ...
) v
WHERE core_company_id ~ '^[0-9]+$'
  AND EXISTS (
    SELECT 1 FROM module_links ml
    WHERE ml.module = v.module AND ml.shop_code = v.code AND ml.status = 'active'
  );
```

## Mapping ที่ Core ควรใช้ (แก้โค้ดฝั่งอ่าน)

| Core ใช้อยู่ | เปลี่ยนเป็น |
|---|---|
| `shop_code` | `code` |
| `shop_name` | `name` |
| `core_company_id` | `core_company_id` (คงเดิม) |
| `linked_at` | **ไม่มีใน view** — ให้ตัดออกจาก SELECT/ORDER BY หรือเปลี่ยนไป sort ด้วย `module, code` |

ตัวอย่าง query ที่ตรงกับ view จริง:
```sql
SELECT module, code, name, core_company_id
FROM core_linked_shops
WHERE core_company_id = $1   -- เมื่อไม่ใช่ superadmin all
ORDER BY module, code
LIMIT $2
```

## ผลปิดงาน (Core retest deployed 2026-12-25)
- Core แก้โค้ดให้ตรง schema จริง: `lib/linked-shops-ro.ts`, `app/api/bridge/link/linked-shops-ro/route.ts` (commit `ca1353d`)
- หลัง push+redeploy ทดสอบเบราว์เซอร์จริง (login U01):
  - `GET /api/bridge/link/linked-shops-ro` → `{"success":true,"source":"core_linked_shops","read_only":true,"all":false,"shops":[]}`
  - `GET /api/bridge/link/linked-shops-ro?all=1` → `success:true, all:true` และเห็น `{"module":"hotel","shop_code":"RHABAAX","shop_name":"EXB Stay...", "core_company_id":77}` (ตรงหลักฐาน MBA)
- ไม่มีการแตะ DB/view/role

## หมายเหตุ
- MBA ไม่ได้แก้ view/DB (read-only check) และไม่จำเป็นต้องแก้ เพื่อให้ endpoint นี้ทำงาน — แค่ Core แก้ชื่อคอลัมน์ให้ตรงก็พอ
- ถ้า Core ต้องการ `linked_at` จริง ๆ ให้เปิด report ใหม่ขอ MBA เพิ่มคอลัมน์ใน view (จะต้องผ่าน TOTP ก่อนเขียน DB ตามกฎ)
