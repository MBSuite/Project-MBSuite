# Neon FNB ingredient cleanup — 2026-12-19

ที่มา: ต่อจาก FNB recipe/POS QA (ดู fnb-recipe-order-payment-pharmacy-2026-12-19.md)
คำสั่งเจ้าของ: ให้ล้างรายการวัตถุดิบซ้ำบน deployed DB · ยืนยัน TOTP แล้ว (verify.sh = OK)
ช่องทาง: Neon MCP → project mbsuite (ancient-hat-36029518) → branch main (br-wispy-cherry-b3x1ylxv) → database neondb

## ก่อนล้าง (read-only)

```
select name, count(*) rows, array_agg(id) ids, array_agg(stock_qty) stocks
from mbs_fnb_ingredients group by name having count(*) > 1;

 น้ำปลา    | 2 | c57b1997-c6f5-45b4-87c2-b00f23a83991, e59f1b4f-af5e-4b6a-a98a-19449986cd37 | 500, 0
 น้ำมันพืช | 2 | 4df118c0-363a-44c8-9202-0dc69e8a66ac, 7b3b4c22-f869-4cd1-9275-3a3c5101c74b | 0, 100
```

ตรวจการอ้างถึงของ 4 id: พบเฉพาะแถวที่สต็อกไม่ใช่ 0
- usages: c57b1997 (น้ำปลา) = 1 · 7b3b4c22 (น้ำมันพืช) = 1
- recipe_items: ไม่มี
- แถวสต็อก 0 ทั้งสอง (e59f1b4f, 4df118c0) ไม่ถูกอ้างถึงเลย → ลบได้ปลอดภัย

## คำสั่งที่รัน (หลัง TOTP OK)

```
delete from mbs_fnb_ingredients
where id in ('e59f1b4f-af5e-4b6a-a98a-19449986cd37','4df118c0-363a-44c8-9202-0dc69e8a66ac')
  and stock_qty = 0
returning id, name, stock_qty;
```

ผล: ลบ 2 แถว
- 4df118c0-363a-44c8-9202-0dc69e8a66ac | น้ำมันพืช | 0.00
- e59f1b4f-af5e-4b6a-a98a-19449986cd37 | น้ำปลา   | 0.00

## หลังล้าง (ยืนยัน)

```
select name, count(*) rows, array_agg(stock_qty) stocks from mbs_fnb_ingredients group by name order by name;

 ข้าว                  | 1 | 100
 ทดสอบหน่วยจาน 25112026 | 1 | 0
 น้ำปลา                 | 1 | 500
 น้ำมันพืช               | 1 | 100
 ไข่ไก่                  | 1 | 60
```

ไม่มีชื่อซ้ำเหลืออยู่ · สต็อกของแถวที่เก็บไว้ไม่เปลี่ยน
