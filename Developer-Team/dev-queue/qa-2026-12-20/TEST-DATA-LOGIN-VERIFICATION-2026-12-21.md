# ทดสอบล็อกอินทุก account ของ TEST-DATA-MASTER (2026-12-21)

สภาพแวดล้อม: disposable DB `mbs_master_test` (Docker mbs-integration-pg) + dev server ของแต่ละโมดูลชี้ DB นี้ · รหัสผ่านตาม master

| ระบบ | accounts | ผล |
|---|---|---|
| Core (U01-U03) | 3 | 200 ครบ (superadmin/admin/user) |
| FNB (U04-U07, U19) | 5 | 200 ครบ (admin/kitchen/cashier/waiter/admin) |
| Hotel (U08-U10) | 3 | 200 ครบ (admin/kitchen/cashier) |
| Rental (U11-U12) | 2 | 200 ครบ (admin/cashier) |
| Retail (U13-U14, U20) | 3 | 200 ครบ (admin/staff/admin) |
| Pharmacy (U15-U17) | 3 | 200 ครบ (admin/pharmacist/cashier · ต้องส่ง portal) |
| Service (U18) | 1 | 200 (admin) |
| **รวม** | **20** | **ผ่าน 20/20** |

## ข้อสรุปเรื่องรหัสร้าน
- รหัสใน master เดิม 6 ตัว → แอปบังคับ 7 ตัว (R+6) จึงล็อกอินไม่ได้
- แก้ master เป็น 7 ตัวแล้ว และทดสอบล็อกอินด้วยรหัส 7 ตัวผ่านทุกบัญชี
- ไม่พบกรณีที่รหัส 7 ตัวถูกต้องแล้วแต่ล็อกอินไม่ได้

## หมายเหตุ
- dev servers ของโมดูล (3104-3109) ถูกสลับมาชี้ `mbs_master_test` เพื่อทดสอบ
- ข้อมูลนี้อยู่ใน disposable DB ไม่ได้แตะ production
