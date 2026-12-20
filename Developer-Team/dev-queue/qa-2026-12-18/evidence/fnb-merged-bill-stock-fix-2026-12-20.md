# FNB — รวมบิลแล้วชำระเงิน + แก้บั๊กตัดสต็อกซ้ำ (2026-12-20)

ผู้ทำ: SubQ Savant (opencode, headless) · เจ้าของ: พี่ฆัง · DB local `micro_fnb` (54336)

## อาการที่พบ (ของจริง ไม่ใช่ automation)

- สร้างบิล A2 และ A3 (อย่างละ 1 ไข่เจียว ฿40) → รวมบิลเป็นบิลเดียว A2 ฿80 (ผ่าน)
- กด **ส่งมอบ** ที่แคชเชียร์ → `PATCH /api/orders/7885c8a6…` ตอบ **500**
- log: `PrismaClientKnownRequestError … tx.ingredientUsage.create() … UniqueConstraintViolation`
- สาเหตุ: หลังรวมบิล ออเดอร์มี order item ของสินค้าเดียวกัน 2 แถว → `deductStockForOrder()` เขียน ledger `ingredient_usages` ทีละแถว แต่ตารางมี UNIQUE `(order_id, ingredient_id, type)`

## การแก้ (FNB commit `b2df457`)

`lib/stock.ts`:
- `deductStockForOrder()` รวมปริมาณต่อ `ingredientId` ใน Map ก่อน แล้วค่อยอัปเดตสต็อก + เขียน usage 1 แถวต่อวัตถุดิบ
- `restoreStockForOrder()` ทำแบบเดียวกันกับ type `restore`

## ตรวจซ้ำหลังแก้ (คลิกจริง)

```
ส่งมอบ → เก็บเงิน → เงินสด รับ 100 → ยืนยัน → "ชำระเงินสำเร็จ"

order 7885c8a6: paid | ฿80.00 | ใบเสร็จ INV-20261220-0002 | stock_deducted=t
ingredient_usages: ไข่ไก่ 4.00 · น้ำมันพืช 20.00 · น้ำปลา 10.00 (type deduct, อย่างละ 1 แถว)
payment: ฿80.00 cash
stock: ไข่ไก่ 52 · น้ำมันพืช 60 · น้ำปลา 480  (ตรงกับการตัดสะสมทุกออเดอร์)
```

หมายเหตุ: 409 ที่เห็นก่อนหน้านั้นถูกต้อง (ออเดอร์ยังไม่ส่งมอบ) แต่ 500 เป็นบั๊กจริงและแก้แล้ว
`npx tsc --noEmit` ผ่าน
