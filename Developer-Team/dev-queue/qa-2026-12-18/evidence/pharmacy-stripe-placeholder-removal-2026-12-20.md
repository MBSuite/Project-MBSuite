# ลบ Stripe placeholder ออกจาก Pharmacy (2026-12-20)

- ธารตรวจพบ `# STRIPE_SECRET_KEY` / `# STRIPE_WEBHOOK_SECRET` ใน `Micro-Business-Pharmacy/.env.example` (และ `.env`) แต่ไม่มี implementation/คีย์จริง
- คำสั่งเจ้าของ: เอาออก (payment gateway จะทำที่ MBA เท่านั้น และเป็นข้อสุดท้ายหลังทุกโมดูลเสร็จ + ธาร/อัลตรวจผ่าน)
- แก้: ลบคอมเมนต์ทั้งสองจาก `.env.example` และ `.env` · commit Pharmacy `2fe5236`
- ไม่มีคีย์จริงถูกแตะ/แสดง
