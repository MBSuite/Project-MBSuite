# Mobile navbar ทับเนื้อหา — แก้ที่ tablet width (2026-12-20)

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
อาการ: พี่ฆังเห็นแถบบนทับเนื้อหาตอนย่อหน้าต่าง desktop ลงครึ่งจอ (ยังไม่ถึง mobile)

## ต้นเหตุ (ยืนยันจากโค้ด + วัดจริง)

ใน `components/staff/shell.tsx` ของทั้ง 6 โมดูล:
```
<main className="min-w-0 flex-1 overflow-auto p-4 pt-20 md:p-6 lg:pt-6">
```
- แถบบนเป็น `fixed` สูง **56px** และซ่อนเฉพาะ `lg` (≥1024px)
- ที่ความกว้าง **768–1023px** คลาส `md:p-6` ชนะ `pt-20` → padding บนเหลือ **24px** → เนื้อหาอยู่ใต้แถบบนจริง

## การแก้

เปลี่ยนเป็น:
```
p-4 pt-20 md:px-6 md:pb-6 md:pt-20 lg:p-6
```
ทำทั้ง 6 โมดูล: FNB `6d97489` · Hotel `cc443f0` · Pharmacy `06a5824` · Rental `a7e8dca` · Retail `ce3b892` · Service `06e2614`

## หลักฐานวัดจริง (Retail /staff/settings ที่ 900×800)

หลังแก้:
```
padTop: 80px · headerBottom: 56px · firstContentTop: 80px   → ไม่ทับ
```
(ก่อนแก้ ค่า padTop จาก `md:p-6` = 24px ซึ่งน้อยกว่า header 56px)

## ยังต้องทำ

- พี่ฆังจะทดสอบซ้ำเองที่ขนาดหน้าต่างจริง
- ยังไม่ได้แก้ที่ Core/MBA ในรอบนี้ (Core ใช้ `pt-16 lg:pt-0` ของ LayoutWrapper ซึ่งไม่โดนผลจาก md)
