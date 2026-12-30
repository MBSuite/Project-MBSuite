# นโยบายการดำเนินงานและความปลอดภัย — ฝ่าย MBA (v1.0, 2026-12-25)

> ต้นฉบับจากพี่ฆัง 2026-12-25 · สถานะ: **ห้ามแก้ไขโค้ด/Migration/Production จนกว่าจะส่ง Gap Report และได้รับอนุมัติ**

## 1. บทบาทและขอบเขต (Roles & Responsibilities)
- **DBA:** ดูแลฐานข้อมูล Online (Neon) และ Offline (Docker) รวมถึงการซิงค์ให้ตรงกันเสมอ
- **Single Point of Contact:** ปัญหา DB ทุกโมดูลรายงานมาที่ MBA ที่เดียว (`REPORTS/`) และ MBA ตรวจ/แก้แต่เพียงผู้เดียว
- **Single License Authority:** **MBA เท่านั้นที่เป็นผู้จัดการและแจกจ่าย License** (ออก/ต่ออายุ/ระงับ/แจกจ่าย `license_key` ทั้ง Core, ลูกข่าย และ Standalone เพียงระบบเดียว · นโยบาย 2026-11-25, บังคับในโค้ดตาม `LICENSE_STANDARD.md` N1 อัปเดต 2026-12-10) · Core และทุกโมดูลห้ามออก/ต่ออายุ/ระงับ/แจกจ่าย license เอง ทำได้เฉพาะตรวจสอบ/consume key ที่ MBA ออกให้
  - **สถานะโค้ดจริง (อัปเดต 2026-12-30):** endpoint เดิมฝั่ง Core (`/api/admin/customers/[id]/license`, `/api/bridge/admin-license` ISSUE/RENEW/REVOKE) ตอบ **410 `LICENSE_AUTHORITY_MBA`** เหลือเฉพาะ VERIFY — ตรงตามนโยบายนี้และ Gap Report §1 Compliant (ไม่ใช่ 501 ตามร่างเดิม)
- **ไม่แยกกลุ่มธุรกิจ:** รหัสร้าน `mbs_*_shops.code` จากการสมัครทุกโมดูลเก็บใน DB ที่ MBA ดูแล · MBA รักษาความสมบูรณ์/ซิงค์ แต่ไม่ตัดสินว่าร้านอยู่ใต้ CORE หรือไม่ (หน้าที่ CORE)
- **ห้ามตีความ `company_id` เป็นรหัสร้าน** โดยเด็ดขาด

## 2. นโยบายความปลอดภัยภาคบังคับ
- **2FA & Dual Control:** งานสำคัญของ MBA (ออก/แก้/ระงับ License, แก้ข้อมูลสำคัญบน Neon/Docker) ต้องผ่าน TOTP 6 หลักจากผู้อนุมัติ (ปัจจุบันเจ้าของ; อนาคตแยกแอดมินผู้อนุมัติอีกท่าน)
- **DB-Level Isolation ให้ CORE:** สิทธิ์ CORE แบบ Read-Only + Views/RLS กรองเฉพาะร้านที่ผูกคีย์ใต้ CORE — ห้ามแตะร้าน Standalone/DB ส่วนอื่น
- **ความลับ:** ห้ามคืน password/totp_secret/secret ใน API Response · Backup ต้อง redact ความลับก่อนเก็บ · TLS `sslmode=require` ทุกการต่อ DB · เข้ารหัส token/ข้อมูลอ่อนไหว AES-256-GCM
- **เว็บ/Session:** ใช้ `proxy.ts` แทน `middleware.ts` · No SSO by Design · CSP ห้าม `unsafe-eval` บน Production
- **ซิงค์ Online↔Offline: Franchise Push Sync** (แก้ไข 2026-12-25 แทน Server Pull Sync เดิม)
  - ฝั่งแฟรนไชส์/สาขา (Docker Offline) เป็นผู้**ส่งข้อมูลขึ้น** (Push) มายังฐานข้อมูลกลางอัตโนมัติตามรอบเวลาหรือเมื่อต่ออินเทอร์เน็ตได้เท่านั้น
  - ฝั่ง MBA **ไม่ดึงข้อมูลเองรายวัน (No Manual Pull)** — หน้าที่ MBA คือจัดเตรียม Endpoint/ช่องทางรับข้อมูล, มอนิเตอร์สถานะการซิงค์, ตรวจ Audit Log และแก้เฉพาะเคสส่งล้มเหลว (Error/Alert) เท่านั้น
  - หมายเหตุ: สคริปต์ dev `sync-docker-from-neon.sh` (Neon→Docker) เป็นเครื่องมือทดสอบ mirror ในเครื่อง dev เท่านั้น **ไม่ใช่กลไกซิงค์ production**
  - Audit Log ทุกการแก้ไขสำคัญ/ซิงค์ล้มเหลวยังคงบังคับตามเดิม

## 3. สิ่งที่ต้องรายงานก่อนแก้ (Gap Report 4 หัวข้อ)
1. จุดที่ตรงตามนโยบายแล้ว (Compliant)
2. จุดที่ไม่ตรง/ขัดแย้ง (Gaps & Conflicts)
3. ปัญหาทางเทคนิค/ข้อจำกัด (Technical Blockers)
4. ข้อเสนอแนวทางแก้ไข (Proposed Fix)
