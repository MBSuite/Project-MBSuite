# Phase 4 Design — 2FA Step-up สำหรับ License Actions ใน MBA (2026-12-25)

> สถานะ: **IMPLEMENTED (แบบ A) — โค้ดใน MBA repo รอ deploy + enroll**
> - เจ้าของอนุมัติให้ทำต่อ 2026-12-25 · เลือกแบบ A (step-up verify ใน MBA) อายุ 5 นาที เฉพาะ license actions
> - บัญชีที่ enroll แล้วเท่านั้นที่ถูกบังคับ step-up (บัญชีอื่นใช้ flow เดิมระหว่าง transition เพื่อไม่ล็อกตัวเอง)
> - ขั้นถัดไป: deploy แล้ว enroll U01 (เจ้าของสแกน secret เข้าแอป authenticator) จึงจะมีผลบังคับจริง
> อ้างอิง: `POLICY-MBA-OPS-SECURITY-v1.0.md` ข้อ 2 · `GAP-REPORT-POLICY-v1.0-2026-12-25.md` ข้อ 4.1

## สถานะปัจจุบัน (ตรวจโค้ดจริง)
- คอลัมน์ `users.totp_enabled / totp_secret / totp_verified_at` มีอยู่แล้ว แต่ **ไม่มีบัญชีใดเปิดใช้ (0/55)**
- โค้ดปัจจุบันกลับกัน: ถ้าบัญชีเปิด TOTP ไว้ MBA จะ**ปฏิเสธ**และบอกให้ไปล็อกอินผ่าน Core แทน (`lib/api-auth.ts` → `TOTP_REQUIRES_CORE_LOGIN`, `app/api/auth/login/route.ts` ก็เช็คแบบเดียวกัน)
- การออก license ปัจจุบันป้องกันด้วย permission (`licenses.issue` ฯลฯ) + checkbox `confirmed_by_human` เท่านั้น — ไม่มี TOTP step-up

## เป้าหมาย
บังคับยืนยันตัวตนชั้นที่ 2 (TOTP 6 หลัก) **เฉพาะ action สำคัญ**: ออก / ต่ออายุ / ระงับ license (POST licenses, renew, revoke) — ไม่บังคับทุกหน้า เพื่อไม่ขัด flow งานประจำ

## แบบที่เสนอ (ให้เจ้าของเลือก)
### แบบ A — Step-up verify ใน MBA เอง (แนะนำ)
- เพิ่ม endpoint `POST /api/admin/security/step-up`: ตรวจรหัส TOTP-6 หลักเทียบ `totp_secret` ของผู้ใช้ปัจจุบัน (RFC 6238, ±1 window, กัน replay ด้วยการเก็บเวลาใช้ล่าสุด/rate limit)
- สำเร็จ → ฝัง claim `stepup_expires_at` ใน session (อายุ 5 นาที) และเขียน audit ลง `mba_audit_log` + `subscription_events` notes เดิม
- Guard ของ license mutations: ถ้าไม่มี step-up ที่ยังไม่หมดอายุ → 403 `STEPUP_REQUIRED` (UI เด้งช่องกรอก 6 หลักก่อนกดยืนยัน)
- จุดแข็ง: ไม่ต้องเชื่อ session ของระบบอื่น, ใช้ตาราง users เดิมร่วมกับ Core ได้เลย
- จุดที่ต้องระวัง: MBA อ่าน `totp_secret` จาก DB — ต้องไม่คืนค่าใน API response เด็ดขาด (user-view ปัจจุบันกรองอยู่แล้ว) และ audit ทุกครั้งที่อ่าน/ใช้

### แบบ B — เชื่อม assurance จาก Core login
- คงพฤติกรรมปัจจุบัน (TOTP เปิดแล้วต้องล็อกอินผ่าน Core) และเพิ่มกลไกให้ MBA ตรวจได้ว่า session มาจากการยืนยัน 2FA ของ Core
- จุดแข็ง: ไม่แตะ secret ใน MBA
- จุดอ่อน: ต้องออกแบบ trust ระหว่างสองระบบ (signed flag/cookie) ซับซ้อนกว่า และยังต้องมี enroll ที่ Core ก่อน

## แผน enroll (ทั้งสองแบบ)
1. เปิดใช้เฉพาะ superadmin ก่อน (ปัจจุบันมี U01) — บังคับ enroll ภายในเวลาที่กำหนด ไม่งั้น action license ใช้ไม่ได้
2. มี recovery codes (ใช้ครั้งเดียว, เก็บแบบ hash) สำหรับมือถือหาย
3. Break-glass: เจ้าของใช้ TOTP ส่วนกลางของ agent/DB (verify.sh) เป็นช่องทางฉุกเฉินนอกแอป — ห้ามมี backdoor ในโค้ด
4. Dual control คนที่ 2: เป็นกระบวนการอนุมัติก่อน (ใครถือ TOTP สำรอง/ใครกดยืนยันคู่) ไม่ใช่ฟีเจอร์โค้ดในเฟสแรก

## เกณฑ์ปิดงาน (เมื่ออนุมัติให้ลงโค้ด)
- [ ] license action โดยไม่มี step-up → 403 ทุกทาง (UI + API ตรง)
- [ ] มี step-up ถูกต้อง → ทำได้ + มี audit ใน `subscription_events` และ `mba_audit_log`
- [ ] รหัสผิด/หมดอายุ/replay → ถูกปฏิเสธ + rate limit
- [ ] ไม่กระทบการอ่าน/หน้า dashboard และ flow license verify เดิมของ Core

## คำถามที่ตัดสินแล้ว (2026-12-25)
1. เลือกแบบ A (step-up verify ใน MBA)
2. อายุ step-up session: 5 นาที
3. เริ่มกับบัญชีที่ enroll แล้วก่อน (superadmin เป็นกลุ่มแรก) — guard จะบังคับเฉพาะบัญชีที่เปิด TOTP ไว้
