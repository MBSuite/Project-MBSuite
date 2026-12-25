# Phase B Verification Checklist (หลัง MBA ปรับ DB เสร็จ)

> สถานะ: **รอ MBA แจ้งว่าเสร็จ** — Core ยังไม่แตะ DB  
> วันที่เตรียม: 2026-12-25  
> อ้างอิง: `00-PRODUCTS/Micro-Business-Suite/docs/CORE-POLICY-INVENTORY-2026-12-25.md`, `00-PRODUCTS/Micro-Business-Suite/docs/LICENSE_STANDARD.md` (CORE Policy v1.0)

## ขอบเขตการทดสอบของ Core (ทำได้)
- ทดสอบผ่าน UX/UI จริง + API response ที่ Core ใช้งานได้
- ตรวจหลักฐานหน้าจอ/network/พฤติกรรมระบบ
- ไม่รัน SQL โดยตรง, ไม่แก้ DB, ไม่เปลี่ยน connection/env, ไม่ migration

## สิ่งที่ต้องขอจาก MBA เมื่อ "เสร็จแล้ว" (ส่งกลับมาใน REPORT)
- สรุปสิ่งที่เปลี่ยน (role/view/RLS/grant/table ที่กระทบ) + ชื่อ role/สิทธิ์แบบไม่เปิด secret
- ยืนยันว่า Core ใช้ role/ทางเข้าข้อมูลใด (read-only หรือไม่)
- หลักฐานฝั่ง DB ที่ MBA ตรวจแล้ว (query ผลลัพธ์แบบไม่เปิดข้อมูลลับ): 
  - ร้านที่ผูกคีย์กับ CORE -> อ่านได้
  - ร้านไม่ผูกคีย์กับ CORE -> อ่านไม่ได้
  - ร้าน Standalone -> อ่านไม่ได้
- ระบุผลกระทบกับ connection เดิม/flow เขียนของ Core (ถ้ามี)

## Checklist ทดสอบ (Core ทำหลังได้รับข้อมูลจาก MBA)

### A. ไม่กระทบ Core เดิมที่ต้องใช้งานได้
- [x] Login Core (U01) ได้ปกติ (deployed, หลัง env switch+redeploy)
- [x] หน้า dashboard/รายการหลักโหลดได้ (`/`, `/admin/customers`, `/admin/bridge-link-management`, `/branches`, `/settings`)
- [x] Flow ที่ Core ยังต้องเขียนข้อมูลตามเดิมยังทำงาน — ทดสอบสร้าง link code ใหม่ผ่าน UI สำเร็จ (dialog แสดงรหัสใหม่ + copy/close) = เขียน DB ผ่าน app ได้
- [x] ไม่พบ Application/Internal Server Error ในหน้าหลักที่ทดสอบ

### B. License (consume/verify only)
- [x] Contract ฝั่งโค้ด/เทสต์ผ่าน: `node --test tests/admin-license-bridge.test.mjs` => 5/5 pass (fail closed เมื่อไม่มี token, ใช้ token เฉพาะงาน, ISSUE/RENEW/REVOKE = 410, VERIFY path เท่านั้น)
- [x] ไม่พบ UI ที่ออก/ต่อ/ระงับ license ในหน้าที่ตรวจ; เอกสาร Phase A ย้ำ MBA-only authority

### C. Link Code / Shop Affiliation (ไม่ใช่ license)
- [x] ออก link code ได้ (flow เดิม) ผ่าน UI `/admin/bridge-link-management` (Retail, สร้างสำเร็จ)
- [x] `GET /api/bridge/link/list` (admin session) ตอบ `success:true` บน deployed
- [x] `GET /api/bridge/link/status` ถูกป้องกันด้วย service token (browser session ได้ `UNAUTHORIZED` ตาม design) — ไม่ใช่ช่องโหว่
- [~] claim/revoke end-to-end กับโมดูลจริงยังไม่ทดสอบ (claim ต้อง service token จากโมดูล; revoke ไม่ทดสอบเพื่อไม่กระทบ linkage จริง)
- [x] UI ใช้คำว่า "รหัสลิงก์/คีย์เชื่อมต่อ" (ไม่ใช่ license)

### D. ขอบเขตข้อมูลลูกข่าย (ต้องมีหลักฐานจาก MBA + เทสต์ฝั่ง Core)
- [x] หลักฐาน MBA: `mbs_core_ro` เห็นเฉพาะ `core_linked_shops` (ร้านผูก `RHABAAX` / company 77)
- [x] หลักฐาน MBA: ร้าน standalone/ไม่ผูกไม่โผล่ใน view
- [x] หลักฐาน MBA: อ่าน `mbs_hotel_shops` โดยตรง = permission denied; เขียน view denied; อ่าน `companies` ด้วย `mbs_core_ro` denied
- [~] Core UI ไม่ได้พิสูจน์ isolation โดยตรง (ไม่มีหน้าที่ query cross-tenant shop table ตรง) — ยึดหลักฐาน DB ของ MBA

### E. Legacy/Risk ที่ต้องจับตา
- [x] ไม่พบพฤติกรรม legacy shared-token เปิดเองจากการใช้งาน UI; code default fail-closed (`MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN`)
- [~] `shop_code` numeric legacy ยังรองรับใน code บาง path (inventory ระบุไว้) — ยังไม่ปิดในรอบนี้

## ผลทดสอบรอบหลังสลับ env (2026-12-25)
- ผู้ทดสอบ: Core audit (UX/UI จริง)
- Environment: deployed `https://micro-business-suite.vercel.app` (หลัง owner/MBA สลับ env + redeploy ตาม MBA reply)
- หลักฐาน UI: `screenshots/_evidence__phaseb-dashboard-after-env-2026-12-25.png`, `screenshots/_evidence__phaseb-bridge-link-management-2026-12-25.png`, `screenshots/_evidence__phaseb-link-code-created-2026-12-25.png`
- หลักฐาน DB (MBA): `../MBA-REPLY-2026-12-25-phase3-core-role.md`, `../MBA-REPLY-2026-12-25-phase-b-readonly-design.md`
- สรุป: A/C ผ่าน (รวม write flow สร้าง link code, list endpoint OK, status endpoint protected by design), D มีหลักฐาน DB จาก MBA ครบตามที่ร้องขอ, B/E ตรวจได้บางส่วน (API contract ไม่มี token ฝั่ง Core / ข้อสังเกต legacy numeric cleanup แล้วใน code). ไม่พบ regression บนหน้าที่ตรวจ.

## ปิดเพิ่ม (2026-12-25 รอบถัดไป)
- RO endpoint `GET /api/bridge/link/linked-shops-ro` แก้ column mismatch ตาม MBA response (`code/name/core_company_id`) แล้ว retest deployed ผ่าน (`all=false` => `[]` ตาม company scope, `all=1` => เห็น `RHABAAX` hotel) — ปิด
- `GET /api/bridge/link/list` deployed ตอบ `success:true` — ปิดการตรวจ endpoint ฝั่ง session
- `GET /api/bridge/link/status` ตอบ `UNAUTHORIZED` เมื่อไม่มี service token — ถูกต้องตาม design (service-token only)
- `tests/admin-license-bridge.test.mjs` => 5/5 pass (VERIFY-only contract, fail-closed, 410 retired actions) — ปิดหลักฐาน contract ฝั่ง Core

## รูปแบบรายงานผลทดสอบ (เมื่อทดสอบแล้ว)
- วันที่/เวลา, environment, account ที่ใช้
- เคสที่ผ่าน/ไม่ผ่าน
- หลักฐาน: screenshot, API response สรุป, ข้อความ error
- ถ้าพบปัญหา DB -> ส่ง REPORT ไป `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS/` (ไม่แก้ DB เอง)
