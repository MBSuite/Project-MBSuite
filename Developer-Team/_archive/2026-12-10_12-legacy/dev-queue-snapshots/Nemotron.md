# คิวงาน Nemotron (อ่าน/วิเคราะห์เป็นหลัก)

**บทบาทปกติ (global):** อ่านอย่างเดียว — ห้ามแก้โค้ด/Config/DB
**สถานะพิเศษรอบนี้:** พี่ฆังสั่ง "ปลดล็อก Nemotron..." ในแชท 2026-12-12 เพื่อให้ช่วยงาน QW1 ได้ แต่ถ้าไม่ได้อยู่ใน session ที่รับคำสั่งตรง ให้ถือว่า **อ่านอย่างเดียว** และทำเฉพาะรายงาน

## งาน Nemotron

### N-01 — ตรวจ diff ค้างให้ครบ (ไม่มีการเดา)
อ่านและสรุปว่า diff ปัจจุบันตรงกับคิวไหน:
```bash
cd /home/neon13/workspace/services/next/BMSuite
for r in 00-PRODUCTS/Micro-Business-Rental 00-PRODUCTS/Micro-Business-Pharmacy 00-PRODUCTS/Micro-Business-Suite; do
  echo "=== $r"; git -C $r status --short; git -C $r diff --stat; done
```
ผลลัพธ์ที่ต้องส่ง: ตาราง `repo | ไฟล์ | คิวที่เกี่ยวข้อง | เสี่ยง`

### N-02 — Evidence check สำหรับ T1.4/T1.5 (Kiro)
ยืนยันว่าไฟล์ที่ Kiro อ้างมีจริงไหม:
- `00-PRODUCTS/Micro-Business-Suite/app/api/invoices/route.ts` มีไหม
- `00-PRODUCTS/Micro-Business-Suite/app/api/invoices/[id]/route.ts` มีไหม
- `00-PRODUCTS/Micro-Business-Suite/app/api/expenses/*` มีไหม
- expense actions มีจริงที่ไหน
ส่งเป็น evidence เท่านั้น

### N-03 — Review SEC-01 / SEC-02
อ่าน:
- `00-PRODUCTS/Micro-Business-Suite/app/recurring/page.tsx`
- `00-PRODUCTS/Micro-Business-Suite/app/api/bridge/sync/route.ts`
ตรวจว่า patch ใน working tree ปิดช่องว่างจริงไหม และมี regression อะไร

### N-04 — Review Pharmacy transition
อ่าน:
- `00-PRODUCTS/Micro-Business-Pharmacy/app/api/prescriptions/route.ts`
- `00-PRODUCTS/Micro-Business-Pharmacy/app/api/prescriptions/[id]/route.ts`
- `00-PRODUCTS/Micro-Business-Pharmacy/app/api/stock-batches/[id]/route.ts`
เช็ก case: POST completed, complete ซ้ำ, cancel หลัง complete, ลบ completed, ปรับ qty ชนกัน

### N-05 — สรุปคิวส่งพี่ฆัง
อัปเดตรายงานสั้นในแชท/ไฟล์รายงาน (ถ้าได้รับอนุญาตให้เขียนไฟล์รายงาน) โดยไม่แตะโค้ด production

## รูปแบบรายงาน
- Facts (จากคำสั่ง/ไฟล์จริง)
- Risks
- Missing evidence
- Recommended next action
