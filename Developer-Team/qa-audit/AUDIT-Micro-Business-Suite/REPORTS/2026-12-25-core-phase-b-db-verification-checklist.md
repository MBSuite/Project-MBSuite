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
- [ ] Login Core (U01) ได้ปกติ
- [ ] หน้า dashboard/รายการหลักโหลดได้
- [ ] Flow ที่ Core ยังต้องเขียนข้อมูลตามเดิมยังทำงาน (ถ้า policy อนุญาต) — ระบุกรณีทดสอบ/ผล
- [ ] ไม่มี error จากการเชื่อมต่อ DB ในหน้าหลัก

### B. License (consume/verify only)
- [ ] `POST /api/bridge/admin-license` ยังตอบ `VERIFY` ได้ตามเดิม
- [ ] ไม่มี endpoint/UI ที่ออก/ต่อ/ระงับ license กลับมาใช้งานได้

### C. Link Code / Shop Affiliation (ไม่ใช่ license)
- [ ] ออก link code ได้ (flow เดิม) สำหรับ module+company ที่กำหนด
- [ ] claim/revoke/status/list ทำงานตามที่คาด
- [ ] เอกสาร/UI ไม่เรียก link code ว่า license

### D. ขอบเขตข้อมูลลูกข่าย (ต้องมีหลักฐานจาก MBA + เทสต์ฝั่ง Core)
- [ ] ร้านที่ผูกคีย์กับ CORE: Core เห็นข้อมูลเฉพาะที่ policy อนุญาต
- [ ] ร้านที่ไม่ผูกคีย์กับ CORE: Core ไม่เห็นข้อมูล
- [ ] ร้าน Standalone: Core ไม่เห็นข้อมูล
- [ ] ไม่มีการเข้าถึงข้ามบริษัท/ข้ามรหัสร้าน

### E. Legacy/Risk ที่ต้องจับตา
- [ ] `MBS_BRIDGE_ALLOW_LEGACY_SHARED_TOKEN` ไม่ถูกเปิดโดยไม่ตั้งใจ (พฤติกรรมระบบยัง fail closed ตามที่ออกแบบ)
- [ ] การใช้ `shop_code` numeric legacy ยังมีผลอย่างไร (ถ้า MBA/owner กำหนด)

## รูปแบบรายงานผลทดสอบ (เมื่อทดสอบแล้ว)
- วันที่/เวลา, environment, account ที่ใช้
- เคสที่ผ่าน/ไม่ผ่าน
- หลักฐาน: screenshot, API response สรุป, ข้อความ error
- ถ้าพบปัญหา DB -> ส่ง REPORT ไป `Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/REPORTS/` (ไม่แก้ DB เอง)
