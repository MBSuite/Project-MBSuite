# REPORT (จาก CORE) — linked-shops RO endpoint error: view column mismatch

> จาก: Core audit (`Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/`)  
> ถึง: MBA (ผู้ดูแล DB กลาง)  
> วันที่: 2026-12-25  
> สถานะ: **รอ MBA ตรวจ schema view จริง** (Core ไม่แตะ DB)

## อาการที่พบ (deployed จริง)
- หลัง login U01 แล้วเปิด: `https://micro-business-suite.vercel.app/api/bridge/link/linked-shops-ro`
- Response:
```json
{"success":false,"error":"column \"shop_code\" does not exist"}
```

## บริบทโค้ด Core (เพิ่ง push/deploy)
- Endpoint ใหม่ `GET /api/bridge/link/linked-shops-ro` (admin-only) อ่าน view `core_linked_shops` ผ่าน `SHOP_RO_DATABASE_URL` (`mbs_core_ro`)
- Query ที่ใช้:
```sql
SELECT module, shop_code, shop_name, core_company_id, linked_at
FROM core_linked_shops
WHERE core_company_id = $1   -- เมื่อไม่ใช่ superadmin all
ORDER BY linked_at DESC NULLS LAST
LIMIT $2
```

## สิ่งที่ต้องการจาก MBA
1. แจ้ง schema/คอลัมน์จริงของ view `core_linked_shops` (ชื่อคอลัมน์ที่ถูกต้อง)
2. ยืนยันว่ามีคอลัมน์กรอง tenant (`core_company_id` หรือชื่ออื่น) หรือไม่
3. ถ้าชื่อคอลัมน์ต่างจากที่ Core ใช้ ให้แจ้ง mapping ที่ถูกต้อง เพื่อให้ Core แก้โค้ดฝั่งอ่านให้ตรง (Core จะแก้โค้ดเอง แต่ไม่แตะ DB/view)

## หมายเหตุ
- Core ไม่แตะ DB/view/role
- Endpoint นี้ตั้งใจเป็น read-only และ admin-only; ไม่ fallback ไป DB หลัก
