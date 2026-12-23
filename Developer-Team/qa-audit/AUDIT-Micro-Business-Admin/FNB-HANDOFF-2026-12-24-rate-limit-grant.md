# HANDOFF (FNB → MBA) — ตาราง `mbs_fnb_rate_limits` ยังไม่มี grant ให้ app role (2026-12-24)

**จาก:** QA audit Micro-Business-FNB (`Developer-Team/qa-audit/AUDIT-Micro-Business-FNB`)
**เหตุผลส่งมา:** เป็นปัญหาสิทธิ์/โครงสร้าง DB ตามกฎเจ้าของ “ถ้าเป็นปัญหาที่ DB ให้หยุด แล้วให้ MBA แก้”

## อาการ (ทดสอบบน deployed หลัง deploy โค้ด `15737d1` แล้ว)
- ยิงล็อกอินผิดรหัสอีเมลเดิมซ้ำ: รอบแรก 12 ครั้งได้ `401` ทุกครั้ง (ไม่ถูกบล็อกที่ 10 ครั้งตามที่ควร)
- ยิงต่อ: เริ่มได้ `429` แบบไม่สม่ำเสมอ → บ่งชี้ว่าตัวนับยังเป็น in-memory ต่อ instance (fallback) ไม่ได้ใช้ตารางกลาง
- ตรวจ DB (Neon read-only):
  - `SELECT key, window_start, count FROM mbs_fnb_rate_limits ...` → **0 แถว** (แอปไม่ได้เขียนลงตาราง)
  - `information_schema.role_table_grants WHERE table_name='mbs_fnb_rate_limits'` → **ว่าง ไม่มี grant ใด ๆ**
  - owner ของตาราง = `mbs_fnb_migrator`

## สาเหตุที่น่าจะเป็น
- ตารางถูกสร้างแล้ว แต่ยังไม่ได้ `GRANT` ให้ role ที่แอปรัน (`mbs_fnb_app`) → `INSERT ... ON CONFLICT` ของแอป throws → โค้ด fallback ไป in-memory แทน (ตามมาตรฐานข้อ 3)

## สิ่งที่ขอให้ MBA ทำ (DB)
- `GRANT SELECT, INSERT, UPDATE, DELETE ON mbs_fnb_rate_limits TO mbs_fnb_app;`
- ตรวจหลังแก้:
  `SELECT grantee, privilege_type FROM information_schema.role_table_grants WHERE table_name='mbs_fnb_rate_limits';`
  ควรเห็น `mbs_fnb_app` ครบทั้ง 4 สิทธิ์
- ไม่ต้องแก้โค้ด FNB (โค้ด `15737d1` พร้อมใช้แล้ว)

## ฝั่ง FNB
- เอกสารรวม: `AUDIT-Micro-Business-FNB/RESOLUTION-2026-12-24-security-db-secrets.md` §9–§10
