# Handoff ถึง MBA — Core (Micro-Business-Suite) login ผ่านแต่ Dashboard พัง (สาเหตุฝั่ง DB mapping)

> วันที่: 2026-12-23  
> จาก: DEV/QA ตรวจ Micro-Business-Suite (deployed จริง + ตรวจโค้ด)  
> สถานะ: **หยุดแก้ฝั่ง DB แล้ว** — แจ้ง MBA ตามคำสั่งพี่ฆัง (ปัญหาเป็นฝั่ง DB/ข้อมูล)

## สรุปปัญหา
บัญชี master ของ Core (U01-U03 ตาม `TEST-DATA-MASTER.md`) **ล็อกอินผ่าน** แต่หลังล็อกอินหน้า `/` (dashboard) แสดง `This page couldn’t load` และหน้า `/settings` ก็พังแบบเดียวกัน (U01).  
สาเหตุคือ **company mapping ของผู้ใช้ใน DB ไม่ valid** (ไม่ใช่ปัญหา credential/รหัสผ่าน).

## หลักฐาน (ข้อเท็จจริงจากการคลิกจริงบน deployed)

| บัญชี | ล็อกอิน | ตัวตนบน `/help` | ผลหลัง login ไป `/` |
|---|---|---|---|
| U01 `superadmin@exa.example.test` / `Test@EX2601` | ✅ ผ่าน | `ฌอน ผู้ดูแลระบบ SUPERADMIN` | ❌ `This page couldn’t load` |
| U02 `admin.core@exa.example.test` / `Test@EX2602` | ✅ ผ่าน | `ผู้จัดการบริษัท EXA ADMIN` | ❌ `This page couldn’t load` |
| U03 `user.core@exa.example.test` / `Test@EX2603` | ✅ ผ่าน | `พนักงานทั่วไป EXA USER` | ❌ `This page couldn’t load` |

หลักฐานรูป (local): `Developer-Team/qa-audit/AUDIT-Micro-Business-Suite/screenshots/_evidence__login-U01-superadmin-dash-error.png`, `_evidence__login-U01-superadmin-help-identity.png`, `_evidence__login-U02-admin-dash-error.png`, `_evidence__login-U02-admin-help-identity.png`, `_evidence__login-U03-user-dash-error.png`, `_evidence__login-U03-user-help-identity.png`

**เปรียบเทียบ (control):** สมัครบัญชีใหม่ SG01 (`signup.happy@signup.example.test`) ผ่าน `/register` แล้วล็อกอินเข้า dashboard ได้ปกติ (แสดง `Example Signup Shop` / `ฌอน ทดสอบ ADMIN`) — แปลว่า flow สมัครใหม่ผูก company ได้ถูกต้อง แต่ข้อมูล master U01-U03 บน deployed ผูก company ไม่ถูกต้อง.

## สาเหตุเชิงโค้ด (ยืนยัน code path)
- `00-PRODUCTS/Micro-Business-Suite/app/page.tsx` เรียก `getUserCompanyId(user.id)` (นอก try/catch) ก่อน render dashboard
- `00-PRODUCTS/Micro-Business-Suite/app/settings/page.tsx` เรียก `getUserCompanyId()` เช่นกัน
- `00-PRODUCTS/Micro-Business-Suite/lib/auth.ts` (`getUserCompanyId`) โยน `CompanyMappingError` เมื่อ `users.company_id` เป็น null/ไม่ valid หรือไม่ตรงกับแถวใน `companies`
- `/help` ไม่เรียก `getUserCompanyId()` จึง render ได้ แม้ mapping จะเสีย

> ผมไม่ได้ตรวจค่า DB จริงของ U01-U03 (ไม่มี credential DB / ไม่แตะ prod DB) แต่พฤติกรรม + code path ชี้ว่าเป็น mapping company ของ user ใน DB

## สิ่งที่ MBA ต้องตรวจ/แก้ (ฝั่ง DB/ข้อมูล)
1. ตรวจ `users.company_id` ของ U01-U03 (`superadmin@exa.example.test`, `admin.core@exa.example.test`, `user.core@exa.example.test`) ว่ามีค่าและชี้ไป `companies.id` ที่มีอยู่จริงหรือไม่
2. ตรวจว่ามีแถว company ที่ถูกต้องสำหรับบัญชี master ชุดนี้หรือไม่ (และ `company_settings`/ข้อมูลที่ dashboard ใช้สอดคล้อง)
3. แก้ mapping/seed ให้ master U01-U03 (และชุด master อื่นถ้าจำเป็น) ผูก company ถูกต้อง เหมือน flow register ปกติ
4. ตรวจโมดูล/บัญชี master อื่นว่ามีอาการ mapping หลุดแบบเดียวกันหรือไม่

## สิ่งที่ทำแล้ว / ไม่ทำ
- ทำ: ตรวจ deployed จริง (คลิก/กรอก), ยืนยันสาเหตุจากโค้ด, ทำ defensive fix ให้ dashboard/settings ไม่ crash (แสดงข้อความชัดแทน) และ commit ใน repo product (`b54433f` ใน `00-PRODUCTS/Micro-Business-Suite`) — **ยังไม่ deploy**
- ไม่ทำ: แตะ DB/prod data, push, deploy, login Vercel

## หมายเหตุ
- Defensive code fix จะช่วยให้หน้าไม่ล่มหลัง deploy แต่ **ไม่แก้ root cause ข้อมูล**; ต้องแก้ mapping ใน DB ให้ถูกต้อง

---

## รีเทสต์หลังปรับปรุง DB — 2026-12-24 (deployed)

| บัญชี | ล็อกอิน | หน้า `/` หลัง login | หลักฐาน |
|---|---|---|---|
| U01 `superadmin@exa.example.test` | ✅ | ✅ **โหลดได้แล้ว** (แดชบอร์ดแสดงปกติ ไม่มี "This page couldn't load") | screenshot local (browser export `fc210511-...`) |
| U02 `admin.core@exa.example.test` | ✅ | ✅ **โหลดได้แล้ว** | screenshot local |
| U03 `user.core@exa.example.test` | — | ยังไม่ยืนยัน (browser ของ session หลุดกลางการทดสอบ) | — |

- ผล: หลังปรับปรุง DB ปัญหา `/` โหลดไม่ได้ของ U01/U02 **หายแล้ว** (ยืนยันด้วยการล็อกอินจริงบน deployed)
- ยังค้าง: ยืนยัน U03 และตรวจ `/settings` อีกครั้งเมื่อ browser กลับมาใช้งานได้
