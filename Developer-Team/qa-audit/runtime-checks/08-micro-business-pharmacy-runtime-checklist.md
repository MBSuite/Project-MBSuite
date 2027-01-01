# Runtime Checklist — Micro-Business-Pharmacy

- ลำดับ: 8/8
- Repo: `00-PRODUCTS/Micro-Business-Pharmacy`
- Production URL (ที่รู้จาก Vercel): https://micro-business-pharmacy.vercel.app
- สถานะ: ⏳ ยังไม่ตรวจ runtime จริงครบ

## A. สิ่งที่ตรวจได้จากโค้ด/CLI โดยไม่ใช้ secret
- [ ] Security headers (HTTPS/HSTS/CSP/XFO/nosniff/referrer/permissions)
- [ ] CORS ที่สังเกตได้
- [ ] Cookie flags ที่เห็นจาก response (ถ้าไม่มี login จริง ให้ระบุว่า "ยังไม่ยืนยัน")
- [ ] env names ที่มีใน Vercel (ชื่ออย่างเดียว ไม่เปิดค่า)
- [ ] หน้า public/auth ที่เข้าถึงได้และ redirect behavior

## B. สิ่งที่ต้องตรวจบน runtime จริง (ต้องมีสิทธิ์/การตัดสินใจ)
- [ ] Login จริงแล้ว cookie เป็น Secure/HttpOnly/SameSite/อายุเท่าไร
- [ ] OAuth redirect/callback เด้งกลับโดเมนที่ถูกต้องไหม
- [ ] Alert ส่งถึงจริงไหม (Discord/LINE/email ตามที่ระบบมี)
- [ ] Deployment protection/preview access ใครเข้าได้
- [ ] Error page ไม่ leak stack/SQL/secret

## C. ผลการตรวจ (บันทึกทีละรอบ)
- วันที่ตรวจ:
- ผู้ตรวจ:
- หลักฐาน:
- พบปัญหา:
- ความเสี่ยงที่ยอมรับชั่วคราว:
- ต้องตัดสินใจ:
