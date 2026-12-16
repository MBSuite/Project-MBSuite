# TEST DATA REGISTRY — QA 2026-12-16

> ข้อมูลทดสอบทั้งหมดในเอกสารนี้ เจ้าของ (พี่ฆัง) ยืนยันแล้วว่าเป็นข้อมูลทดสอบล้วน ไม่มีความเสี่ยง ลบทิ้งได้ทั้งหมดหลังทดสอบระบบเสร็จ
> ทุกอย่างที่ผมสร้างใหม่ใช้ชื่อนำหน้า `QA-TEST-2026-12-16`

## สร้างใหม่โดย SubQ (2026-12-16) — ลบได้
| ที่ | ข้อมูล | ตำแหน่ง/รหัส |
|---|---|---|
| Core | บริษัทลูกค้า `QA-TEST-2026-12-16` (Trial Active 30 วัน) | /admin/customers — companies id 19 |
| Core | คู่ค้า `QA-TEST Contact 2026-12-16` (qa-test-2026-12-16@example.com, 080-000-0000) | /contacts |
| Core | สมาชิก `QA-TEST Employee 2026-12-16` (qa-test-employee-2026-12-16@example.com, role user, Active) | /admin/members |
| Core | บัญชีธนาคารทดสอบ (company 1): `ธนาคารทดสอบ QA` / สาขาทดสอบ / `QA-TEST 2026-12-16` / `000-0-00000-0` | /settings → Bank |

## เขียนทดสอบแล้วกู้คืนค่าเดิมแล้ว (ไม่ต้องลบ)
- /admin/company (company 1): เขียนค่าทดสอบชั่วคราว → กู้คืนเป็น `Your Company` + ฟิลด์อื่นว่าง ตามค่าเดิม
- ปลักอิน Sales Analytics: ถอนติดตั้งแล้วติดตั้งคืน (สถานะเดิม)

## ข้อมูลทดสอบที่มีอยู่ก่อนแล้ว (ของอัล/รอบ QA เก่า) — เจ้าของยืนยันว่าลบได้
- บริษัท: `Genesis QA Test` (×2), `QA Quota Test 13DEC`, `QA Audit Test Co.`, `audit mbsuite main`, `ทดสอบ` (Revoked)
- ผู้ใช้ทดสอบ: `Genesis QA` (×2), `MCP Test User Updated`, `พนักงานทดสอบ 1`, `QA Quota Tester`, `QA Audit Tester` ฯลฯ

## วิธีลบภายหลัง
- ผ่าน UI ของแต่ละหน้า (ปุ่มลบ/ระงับ) โดยเจ้าของ หรือแจ้งให้ทำเป็นรอบ cleanup แยก
- ห้ามลบข้อมูล production อื่นนอกจากรายการข้างต้นโดยไม่ตรวจก่อน
