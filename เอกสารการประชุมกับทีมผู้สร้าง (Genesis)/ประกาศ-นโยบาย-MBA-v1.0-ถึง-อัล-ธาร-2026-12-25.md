# ประกาศนโยบายใหม่ (ถึง อัล และ ธาร)

วันที่: 2026-12-25 · จาก: ฌอน (ตามคำสั่งพี่ฆัง)

**อัล / ธาร / ทีม Dev — โปรดรับทราบและยึดนโยบายนี้เหมือนกันทุกคน**

## นโยบายแม่ (ข้อจริง)
`../Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md`

## สรุปที่ต้องทำเหมือนกัน
- **Production sync = Franchise Push Sync**: สาขา/แฟรนไชส์ Push ข้อมูลขึ้น Neon เมื่อออนไลน์ได้ · **MBA ไม่ดึงข้อมูลเองรายวัน (No Manual Pull)**
- `sync-docker-from-neon.sh` = **dev mirror/test เท่านั้น** (Neon→Docker) ไม่ใช่ production sync
- **MBA เป็น License authority เดียว** (ออก/ต่ออายุ/ระงับ โดยมนุษย์ยืนยัน) · Core/โมดูลอื่นห้ามออก/เซ็นเอง
- **Core DB isolation**: Core อ่านได้แบบ Read-Only + Views/RLS เฉพาะร้านที่ผูกคีย์ใต้ Core · ห้ามแตะ standalone/DB ส่วนอื่น
- งานสำคัญต้อง **TOTP 6 หลัก + audit log**; secret ห้ามคืนใน API; backup redact; TLS `sslmode=require`
- **ห้ามแก้ Production เพื่อปรับตามนโยบายจนกว่าจะได้รับอนุมัติเป็นรายข้อ** (ดู `POLICY-IMPROVEMENT-PLAN.md`)

รายละเอียดเต็ม/รายการเอกสารที่อัปเดต/ช่องว่างที่เหลือ: `REPORTS/2026-12-25-ประกาศนโยบาย-MBA-v1.0-ถึง-อัล-ธาร.md`
