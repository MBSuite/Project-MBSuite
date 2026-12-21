# Vendor Register & Data Processing (PDPA / ISO A.5.19-5.22) — 2026-12-21

> บันทึกผู้ให้บริการภายนอกที่ประมวลผลข้อมูลแทน MBSuite · ต้องมีสัญญาประมวลผลข้อมูล (DPA) กับทุกราย

| Vendor | บริการ | ข้อมูลที่ผ่าน | DPA / เอกสาร | สถานะ |
|---|---|---|---|---|
| Vercel | Hosting/serverless | ข้อมูลแอป, log, env (secret) | Vercel DPA (มีเอกสารมาตรฐานของ Vercel) | ต้องดาวน์โหลด/เก็บสำเนาใน `Developer-Team/legal/vendor/` |
| Neon | PostgreSQL database | ข้อมูลธุรกิจทั้งหมด, backup | Neon DPA (เอกสารมาตรฐาน) | ต้องเก็บสำเนา |
| GitHub | Source code | โค้ด (ไม่มี secret ในไฟล์) | GitHub DPA | ต้องเก็บสำเนา |
| Stripe (planned) | Payments/subscription | ข้อมูลบัตร (Stripe ถือ), ยอดเงิน | Stripe DPA | ก่อนเริ่มใช้ Stripe |

## กติกา
- ห้ามส่งข้อมูลส่วนบุคคลให้ vendor ที่ไม่มี DPA
- secret/คีย์ของลูกค้าอยู่ใน DB ที่เข้ารหัส หรือ env ของแพลตฟอร์ม ไม่ส่งผ่านช่องทางอื่น
- ทบทวนรายการนี้ทุกปี และเมื่อเพิ่ม vendor ใหม่ (เช่น Stripe)
- เก็บสำเนา DPA ที่ลงนาม/ยอมรับได้ไว้ใน `Developer-Team/legal/vendor/` (ห้ามใส่ secret ในเอกสาร)
