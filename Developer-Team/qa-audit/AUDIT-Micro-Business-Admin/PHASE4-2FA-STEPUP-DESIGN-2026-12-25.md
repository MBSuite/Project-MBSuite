# Phase 4 Design — 2FA Step-up สำหรับ License Actions ใน MBA (2026-12-25)

> สถานะ: **ปิด (design + โค้ดใน repo + deploy production) — 2026-12-25** / ⏳ คงค้าง: enroll U01 + ทดสอบบน deployed
> - เจ้าของอนุมัติให้ทำต่อ 2026-12-25 · เลือกแบบ A (step-up verify ใน MBA) อายุ 5 นาที เฉพาะ license actions
> - บังคับเฉพาะบัญชีที่ enroll TOTP แล้ว (transition เพื่อไม่ล็อกตัวเอง) — หลัง enroll superadmin ครบค่อยขยาย
> - **โค้ดมีจริงใน repo และ deploy production แล้ว** (2026-12-25, `micro-business-admin` dpl_EnqvZzbpowu47JMym7LLbXQJ88SN) แต่ยังไม่ถือว่าบังคับจริงจน enroll U01 + ทดสอบบน deployed
> อ้างอิง: `POLICY-MBA-OPS-SECURITY-v1.0.md` ข้อ 2 · `GAP-REPORT-POLICY-v1.0-2026-12-25.md` ข้อ 4.1 · แผน `POLICY-IMPROVEMENT-PLAN.md` ข้อ 4.1

## สถานะปัจจุบัน (ตรวจโค้ดจริง ณ 2026-12-25)
- คอลัมน์ `users.totp_enabled / totp_secret / totp_verified_at` มีอยู่แล้ว แต่ **ยังไม่มีบัญชีใดเปิดใช้ (0/55 ตอนตรวจรอบก่อน)**
- โค้ดเดิมเคยปฏิเสธบัญชีที่เปิด TOTP ให้ไป login ผ่าน Core — แบบ A เปลี่ยนเป็น step-up ใน MBA เองตามที่อนุมัติ
- การออก license ปัจจุบันป้องกันด้วย permission (`licenses.issue` ฯลฯ) + `confirmed_by_human` + (เมื่อ enroll แล้ว) step-up TOTP

## หลักฐานโค้ดที่ implement แล้ว (repo `00-PRODUCTS/Micro-Business-Admin`)
- `app/api/admin/security/step-up/route.ts` — verify TOTP step-up
- `app/api/admin/security/enroll/route.ts` — enroll TOTP
- Guard step-up ใน: `app/api/admin/licenses/route.ts`, `app/api/admin/licenses/[id]/renew/route.ts`, `app/api/admin/licenses/[id]/revoke/route.ts`
- UI step-up: `app/admin/licenses/issue/page.tsx`
- Auth/JWT support: `lib/api-auth.ts`, `lib/jwt.ts`

## เป้าหมาย (ที่ design กำหนด)
บังคับยืนยันตัวตนชั้นที่ 2 (TOTP 6 หลัก) **เฉพาะ action สำคัญ**: ออก / ต่ออายุ / ระงับ license (POST licenses, renew, revoke) — ไม่บังคับทุกหน้า เพื่อไม่ขัด flow งานประจำ

## แบบที่เลือก (อนุมัติแล้ว) — แบบ A: Step-up verify ใน MBA เอง
- เพิ่ม endpoint `POST /api/admin/security/step-up`: ตรวจรหัส TOTP-6 หลักเทียบ `totp_secret` ของผู้ใช้ปัจจุบัน (RFC 6238, ±1 window, กัน replay/rate limit)
- สำเร็จ → ฝัง claim `stepup_expires_at` ใน session (อายุ 5 นาที) และเขียน audit
- Guard ของ license mutations: ถ้าไม่มี step-up ที่ยังไม่หมดอายุ → 403 `STEPUP_REQUIRED` (UI เด้งช่องกรอก 6 หลักก่อนกดยืนยัน)
- จุดแข็ง: ไม่ต้องเชื่อ session ของระบบอื่น, ใช้ตาราง users เดิมร่วมกับ Core ได้เลย
- จุดระวัง: ห้ามคืน `totp_secret` ใน API response เด็ดขาด; audit ทุกครั้งที่ใช้

## แผน enroll (ตามที่ออกแบบ)
1. เปิดใช้เฉพาะ superadmin ก่อน (U01) — บังคับ enroll ภายในเวลาที่กำหนด ไม่งั้น action license ใช้ไม่ได้ (สำหรับบัญชีที่เข้าเงื่อนไขบังคับ)
2. มี recovery codes (ใช้ครั้งเดียว, เก็บแบบ hash) สำหรับมือถือหาย
3. Break-glass: เจ้าของใช้ TOTP ส่วนกลางของ agent/DB (`verify.sh`) เป็นช่องทางฉุกเฉินนอกแอป — ห้ามมี backdoor ในโค้ด
4. Dual control คนที่ 2: เป็นกระบวนการอนุมัติก่อน (ยังไม่ใช่ฟีเจอร์โค้ด) → ติดตามต่อในแผนข้อ 4.2

## เกณฑ์ปิดงาน (สถานะ)
- [x] Design อนุมัติ (แบบ A, อายุ 5 นาที, บังคับเฉพาะบัญชีที่ enroll) — 2026-12-25
- [x] โค้ด step-up/enroll/guard/UI มีใน repo แล้ว — 2026-12-25 (หลักฐาน: ไฟล์ route/lib ข้างต้น)
- [x] Deploy ขึ้น Vercel แล้ว — 2026-12-25 ผ่าน Vercel CLI (พี่ฆังสั่ง+TOTP) โปรเจกต์ `micro-business-admin` production READY: https://micro-business-admin.vercel.app (dpl_EnqvZzbpowu47JMym7LLbXQJ88SN)
- [ ] Enroll U01 บน deployed จริง (เจ้าของสแกน secret เข้า authenticator)
- [ ] ทดสอบบน deployed: ไม่มี step-up → 403; มี step-up ถูกต้อง → ทำได้ + มี audit; รหัสผิด/หมดอายุ/replay → ถูกปฏิเสธ + rate limit
- [ ] ยืนยันไม่กระทบการอ่าน/หน้า dashboard และ flow license verify เดิมของ Core

## คำถามที่ตัดสินแล้ว (2026-12-25)
1. เลือกแบบ A (step-up verify ใน MBA) ✅
2. อายุ step-up session: 5 นาที ✅
3. เริ่มกับบัญชีที่ enroll แล้วก่อน (superadmin เป็นกลุ่มแรก) ✅
