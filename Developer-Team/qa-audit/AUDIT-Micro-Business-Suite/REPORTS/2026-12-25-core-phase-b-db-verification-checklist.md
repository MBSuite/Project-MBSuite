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
- [ ] `POST /api/bridge/admin-license` ยังตอบ `VERIFY` ได้ตามเดิม (ไม่ได้ทดสอบด้วย API script ในรอบ UX-only นี้; code/guard เดิมยัง verify-only)
- [x] ไม่พบ UI ที่ออก/ต่อ/ระงับ license ในหน้าที่ตรวจ; เอกสาร Phase A ย้ำ MBA-only authority

### C. Link Code / Shop Affiliation (ไม่ใช่ license)
- [x] ออก link code ได้ (flow เดิม) ผ่าน UI `/admin/bridge-link-management` (Retail, สร้างสำเร็จ)
- [ ] claim/revoke/status/list ยังไม่ได้ทดสอบ end-to-end กับโมดูลจริงในรอบนี้ (Core UI ออกโค้ดผ่าน; ฝั่ง module claim ต้องทดสอบแยก)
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
- สรุป: A/C ผ่าน (รวม write flow สร้าง link code), D มีหลักฐาน DB จาก MBA ครบตามที่ร้องขอ, B/E ตรวจได้บางส่วน (UX-only/ข้อสังเกต). ไม่พบ regression บนหน้าที่ตรวจ.

## รูปแบบรายงานผลทดสอบ (เมื่อทดสอบแล้ว)
- วันที่/เวลา, environment, account ที่ใช้
- เคสที่ผ่าน/ไม่ผ่าน
- หลักฐาน: screenshot, API response สรุป, ข้อความ error
- ถ้าพบปัญหา DB -> ส่ง REPORT ไป `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS/` (ไม่แก้ DB เอง)
