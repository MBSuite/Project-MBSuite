# Statement of Applicability (SoA) — ฉบับตั้งต้น 2026-12-21

> สรุปตามหัวข้อ Annex A ของ ISO/IEC 27001:2022 (ไม่ใช่รายการครบ 93 ข้อ) · ใช้เป็นแผนงาน ไม่ใช่การรับรอง

| หัวข้อ | ควบคุม | สถานะ | หมายเหตุ/หลักฐาน |
|---|---|---|---|
| A.5.1 | นโยบายความมั่นคง | บางส่วน | ISMS-SCOPE-AND-POLICY-2026-12-21 |
| A.5.7 | Threat intelligence | ยังไม่มี | — |
| A.5.10 | การใช้ข้อมูล/สินทรัพย์ที่ยอมรับได้ | ยังไม่มี | ต้องเขียน acceptable use |
| A.5.12 | การจำแนกข้อมูล | ยังไม่มี | เสนอ: public / customer business / personal / secret |
| A.5.15 | Access control | มี | RBAC ทุกโมดูล, admin เท่านั้นสำหรับ user management |
| A.5.17 | Authentication information | มี | password hash, JWT, คีย์ต่อร้านเข้ารหัส |
| A.5.19-5.22 | Supplier / cloud | บางส่วน | Vercel/Neon, ยังไม่มี DPA/vendor register |
| A.5.23 | Cloud security | บางส่วน | แยก tenant, secret ใน env/Vercel |
| A.5.33 | การเก็บรักษาข้อมูล | ยังไม่มี | ต้องกำหนด retention/PDPA |
| A.5.34 | ความเป็นส่วนตัว | บางส่วน | หน้า privacy ทุกแอป, consent ยังไม่เก็บ |
| A.6.3 | Awareness/training | ยังไม่มี | — |
| A.6.4 | Disciplinary / response | ยังไม่มี | — |
| A.7.4 | Physical (อุปกรณ์พนักงาน) | ยังไม่มี | ต้องมี disk encryption/ล็อก |
| A.8.2 | Privileged access | บางส่วน | superadmin, TOTP ก่อน production action |
| A.8.7 | Protection จาก malware | ยังไม่มี | — |
| A.8.8 | Vulnerability management | บางส่วน | audit/ad-hoc, ยังไม่มีรอบ scan |
| A.8.9 | Configuration management | บางส่วน | env ผ่าน Vercel, docs runbook |
| A.8.11 | Data masking | มี | คีย์แสดงครั้งเดียว, ไม่คืนค่า secret |
| A.8.12 | Data leakage prevention | บางส่วน | ไม่ log secret |
| A.8.13 | Backup | บางส่วน | backup ก่อน migration, ยังไม่มีตาราง/ทดสอบ restore |
| A.8.15 | Logging | บางส่วน | Vercel logs + เอกสาร evidence, ยังไม่ centralize/alert |
| A.8.16 | Monitoring | ยังไม่มี | เสนอ alert 401/403 spike, bridge dead |
| A.8.20 | Network security | มี (พื้นฐาน) | HTTPS ทั้งหมด |
| A.8.24 | Cryptography | มี | AES-GCM คีย์ต่อร้าน, sha256 ที่ Core, signed license |
| A.8.25 | Secure development | บางส่วน | code review โดย AI/เจ้าของ, tests, typecheck |
| A.8.28 | Secure coding | บางส่วน | tenant scope, validation, ไม่ใช้ float เงิน |
| A.8.31 | Separation of environments | มี | local disposable DB vs production Neon |
| A.8.32 | Change management | มี | TOTP + backup + ledger สำหรับ production DDL |
| A.8.34 | Protection during audit | บางส่วน | read-only audit roles |

## สิ่งที่ต้องทำต่อ (จากตาราง)
1. นโยบาย: acceptable use, data classification, access control, backup, supplier, retention
2. กระบวนการ: access review รายไตรมาส, vulnerability scan, monitoring/alert
3. เอกสาร: vendor register + DPA, incident playbook (มีโครงใน ISMS policy)
4. ทางเทคนิค: consent evidence, backup/restore ทดสอบ, central log
