# UAT Path Mapping Correction — 2027-01-03

> เอกสารนี้เป็น **single source สำหรับแปลที่อยู่ไฟล์ในรายงาน UAT 2027-01-02** ให้ตรงกับโครงสร้างกลาง
> ใช้แทนส่วน path ที่เป็นเครื่อง UAT เฉพาะในใบส่งต่อ DEV 7 ไฟล์เดิม (ซึ่งเป็นไฟล์ historical แก้ไขไม่ได้ตามนโยบาย UAT ที่ห้ามแก้รายงานเดิม)
> อ้างอิง: `MANIFEST.md` (ปรับปรุงล่าสุด 2026-12-30) และ `2027-01-03-UAT-DOC-RECONCILIATION.md` ข้อ 4

## 1. ข้อเท็จจริงเรื่องเครื่อง/ที่อยู่

- งาน UAT รอบ 2027-01-02 รันบนเครื่องผู้ตรวจที่ user คือ `daruma` และ workspace root คือ
  `/home/daruma/Workspace/daruma/`
- ที่อยู่ `/home/daruma/Workspace/daruma/Micro-Business-*` และ
  `/home/daruma/Workspace/daruma/Project-MBSuite` ที่ปรากฏในใบส่งต่อ/รายงานคือ **path บนเครื่อง UAT เท่านั้น**
- โครงสร้างกลางของทีม DEV ตาม `MANIFEST.md` คือ product repos ใต้
  `00-PRODUCTS/<project>` (MANIFEST ระบุ path เต็ม ณ วันจัดทำว่า
  `/home/neon13/workspaces/employee1/MBSuite/00-PRODUCTS/<project>`;
  เอกสาร reconciliation ข้อ 4 อ้าง `/home/neon13/workspaces/daruma/MBSuite/...`
  ซึ่งเป็นคนละ prefix — **ยึด relative path `00-PRODUCTS/<project>` เป็นหลัก** ตามที่ MANIFEST กำหนด)
- รายงาน audit ไม่ได้อยู่ใน product repo แต่อยู่ใน **Project-MBSuite repo** ที่
  `Developer-Team/qa-audit/AUDIT-<APP>/REPORTS/` (ตำแหน่ง checkout ของ Project-MBSuite บนเครื่อง DEV ไม่ได้ระบุใน MANIFEST เพราะ MANIFEST ดูแลเฉพาะ 10 product repos)

## 2. ตารางแปล path ทุกแอป

| แอป | โค้ด (UAT machine, ใช้อ้างอิงเดิม) | โค้ดบนโครงสร้างกลาง (relative จาก MBSuite root) | รายงาน issue (relative จาก Project-MBSuite repo root) |
|---|---|---|---|
| MBSuite.Dev | `/home/daruma/Workspace/daruma/MBSuite.Dev` | `00-PRODUCTS/MBSuite.Dev` | `Developer-Team/qa-audit/AUDIT-MBSuite.Dev/REPORTS/` |
| Micro-Business-Admin | `…/Micro-Business-Admin` | `00-PRODUCTS/Micro-Business-Admin` | `…/AUDIT-Micro-Business-Admin/REPORTS/` |
| Micro-Business-FNB | `…/Micro-Business-FNB` | `00-PRODUCTS/Micro-Business-FNB` | `…/AUDIT-Micro-Business-FNB/REPORTS/` |
| Micro-Business-Hotel | `…/Micro-Business-Hotel` | `00-PRODUCTS/Micro-Business-Hotel` | `…/AUDIT-Micro-Business-Hotel/REPORTS/` |
| Micro-Business-Pharmacy | `…/Micro-Business-Pharmacy` | `00-PRODUCTS/Micro-Business-Pharmacy` | `…/AUDIT-Micro-Business-Pharmacy/REPORTS/` |
| Micro-Business-Rental | `…/Micro-Business-Rental` | `00-PRODUCTS/Micro-Business-Rental` | `…/AUDIT-Micro-Business-Rental/REPORTS/` |
| Micro-Business-Retail | `…/Micro-Business-Retail` | `00-PRODUCTS/Micro-Business-Retail` | `…/AUDIT-Micro-Business-Retail/REPORTS/` |
| Micro-Business-Service | `…/Micro-Business-Service` | `00-PRODUCTS/Micro-Business-Service` | `…/AUDIT-Micro-Business-Service/REPORTS/` |
| Micro-Business-Suite (Core) | `…/Micro-Business-Suite` | `00-PRODUCTS/Micro-Business-Suite` | `…/AUDIT-Micro-Business-Suite/REPORTS/` |

หมายเหตุ: `Micro-Business-Contracts` เป็นชุดสัญญา ไม่ใช่เว็บแอป จึงไม่มีรอบ UAT และไม่มี AUDIT folder
(สอดคล้องกับ reconciliation ส่วน "ตรง/ไม่ใช่ปัญหา")

## 3. กติกา path สำหรับใบส่งงานรอบถัดไปของ UAT

1. ใช้ path แบบสัมพัทธ์: โค้ด `00-PRODUCTS/<repo>` และรายงาน `Developer-Team/qa-audit/AUDIT-<APP>/REPORTS/...`
2. หากจำเป็นต้องอ้าง evidence ที่อยู่ใน UAT repo ให้ระบุว่า
   `MBSuite-UAT-TESTER/evidence/<date>/... (UAT-machine artifact; not part of product repos)`
3. ใบส่งต่อ 7 ไฟล์เดิมให้ถือตารางนี้เป็น errata แนบท้าย ไม่มีการแก้ไขเนื้อหาเดิม (นโยบาย UAT ห้ามแก้รายงานที่สร้างแล้ว)
