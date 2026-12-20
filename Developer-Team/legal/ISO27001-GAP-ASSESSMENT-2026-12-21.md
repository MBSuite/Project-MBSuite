# ISO/IEC 27001-aligned gap assessment (2026-12-21)

> เป็นการประเมินเบื้องต้นเพื่อวางแผน ไม่ใช่การรับรอง (certification) และไม่ใช่คำปรึกษากฎหมาย

## มีอยู่แล้ว (evidence ในโค้ด/งานจริง)
| หัวข้อ | สถานะ |
|---|---|
| แยกข้อมูลผู้เช่า (tenant isolation) | มี ทุกโมดูล (RLS/prefix/tenant scope + ทดสอบ) |
| Access control ตาม role | มี (admin/kitchen/cashier/waiter, requireRole ทุก API) |
| รหัสผ่าน hash + session JWT | มี |
| คีย์ต่อร้านเข้ารหัส at-rest | มี (AES-GCM, sha256 ที่ Core) |
| License enforcement (read-only เมื่อหมดอายุ) | มี |
| Serverless deploy บนผู้ให้บริการที่มี SLA | Vercel + Neon |
| Log ฝั่งแพลตฟอร์ม | มีผ่าน Vercel logs (ยังไม่ centralize) |

## ยังขาด (ลำดับความสำคัญ)
1. **เอกสาร ISMS**: scope, risk register, statement of applicability (SoA), policy set
2. **ข้อกำหนดบริการ/ความเป็นส่วนตัวที่กรอกจริง**: `COMPANY_INFO` ยังเป็น [placeholders] และต้องตรวจโดยทนาย/PDPA
3. **บันทึกความยินยอม**: checkbox ตอนสมัครยังไม่ถูกบันทึกฝั่ง server (ไม่มี timestamp/version ของเอกสารที่ยอมรับ)
4. **Backup & restore**: มี backup ก่อน migration แต่ยังไม่มีตาราง backup ประจำ + ทดสอบ restore
5. **Incident response**: ไม่มี playbook/ช่องทางแจ้งเหตุ
6. **Supplier management**: ยังไม่มีรายการ vendor + สัญญาประมวลผลข้อมูล (PDPA DPA)
7. **Access review**: ไม่มีรอบทบทวนสิทธิ์ admin/ผู้ใช้เป็นระยะ
8. **Monitoring/alerting**: ยังไม่มีแจ้งเตือนเหตุผิดปกติ (401/403 spike, bridge failures)
9. **Retention & deletion policy**: ยังไม่กำหนดระยะเก็บข้อมูล/การลบตาม PDPA
10. **Secure SDLC**: ยังไม่มี checklist code review/security test อย่างเป็นทางการ (มี تست/audit บ้างแล้ว)

## สิ่งที่เพิ่งทำเสร็จ
- หน้า `/terms`, `/privacy`, `/legal` ใน Core + 6 โมดูล (commit ฝั่งโมดูลแยกตาม repo; Core `cc2af85`, Service `fbcee09`)
- Checkbox ยอมรับข้อกำหนดตอนสมัคร (ทุกแอป)
