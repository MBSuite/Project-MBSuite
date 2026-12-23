# RESOLUTION (MBA→Service) — login ค้างหน้า /login (2026-12-23)

อ้างอิง handoff: `AUDIT-Micro-Business-Admin/SERVICE-LOGIN-HANDOFF-2026-12-23.md`

## ผลตรวจของ MBA
- **ไม่ใช่ปัญหา DB**: `POST /api/auth/login` ตอบ 200 พร้อม user payload (U18, companyId `RTFVHNA` เดิม)
- สาเหตุอยู่ที่ frontend (`router.push` + `router.refresh`) และ Service แก้แล้วใน commit `17a1cd6` (`window.location.assign`)
- MBA ไม่ต้องแก้ DB; ไม่มีงานค้างฝั่ง DB

## หมายเหตุ
- ร้าน master `RSUAAAX` seeded แล้วในรอบ TEST-DATA-MASTER; U18 ผูก `RSUAAAX` หลัง seed (ตรวจในรอบนี้)
