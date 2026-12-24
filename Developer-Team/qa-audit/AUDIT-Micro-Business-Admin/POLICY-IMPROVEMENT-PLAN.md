# แผนปรับปรุงเอกสาร + ระบบ ให้ตรงนโยบาย MBA v1.0 (2026-12-25)

> วัตถุประสงค์: ทำเอกสารให้ตรงกัน 100% ก่อน เพื่อวันพรุ่งนี้ทุกฝ่ายทำไปทางเดียวกัน
> สถานะ: **แผน — ห้ามเริ่มแก้ Production จนกว่าเจ้าของอนุมัติเป็นรายข้อ** (งานเอกสารข้อ 0 ทำเสร็จแล้ว)

## Phase 0 — เอกสาร (ทำแล้ว 2026-12-25)
- [x] บันทึกนโยบายแม่ v1.0 (`POLICY-MBA-OPS-SECURITY-v1.0.md`) + แก้หมายเหตุ 501 → 410 ตามโค้ดจริง
- [x] กำหนดลำดับเอกสาร: นโยบายแม่ > MBA-POLICY-CONTROL > Gap Report
- [x] อ้างอิงนโยบายแม่ + ประตูอนุมัติไว้ใน root `AGENTS.md` หมวดบทบาท MBA
- [x] ปักหมุดเอกสาร license เก่า (DESIGN/PLAN) เป็น historical/implemented ให้ตรงโค้ดปัจจุบัน

## Phase 1 — ความเสี่ยงต่ำ ทำก่อน (เอกสาร/env/ไฟล์สำรอง)
| # | งาน | วิธีตรวจปิดงาน | อนุมัติ |
|---|---|---|---|
| 1.1 | ตั้ง `sslmode=require` ใน DATABASE_URL ทุก repo | ✅ `.env.example` ทุก repo มี/เติมครบแล้ว (ตรวจ 2026-12-25) · ⏳ ค่า env จริงใน Vercel รอเจ้าของเติม `?sslmode=require` | เจ้าของตั้ง env ใน Vercel |
| 1.2 | Backup ถาวรต้อง redact (password_hash, totp_secret, bridge_key_enc, token) | ใช้กฎ redact ตอน dump เก็บถาวร; ไฟล์ sync ชั่วคราวลบหลังใช้ | MBA (TOTP สำหรับการตั้ง process) |
| 1.3 | ตาราง audit การซิงค์/แก้ DB (`mba_audit_log`) + ให้สคริปต์เขียน log ทุกรอบ sync | ✅ สร้างตารางบน Neon แล้ว + sync script เขียน log จริง (ตรวจแถว log แล้ว) | TOTP (ทำแล้ว 2026-12-25) |

## Phase 2 — วัดผลก่อนแก้ (หลักฐาน)
| # | งาน | วิธีตรวจปิดงาน | อนุมัติ |
|---|---|---|---|
| 2.1 | ติดตั้ง `pg_stat_statements` บน Neon เพื่อวัด latency จริง | ✅ ติดตั้งแล้ว (stats เริ่มfresh ยังไม่มี slow query; รอ traffic สะสม) | TOTP (ทำแล้ว 2026-12-25) |
| 2.2 | ทบทวน RLS/Views บน Neon branch (ไม่แตะ production) | ✅ POC บน branch: role อ่านอย่างเดียวเห็นเฉพาะร้านที่ link (RHABAAX) ผ่าน filtered view และถูกปฏิเสธจากตารางตรง ๆ; branch ลบแล้ว | MBA ทดสอบบน branch (ทำแล้ว) |

## Phase 3 — แยกสิทธิ์ CORE (เสี่ยงสูง ทำทีหลังสุด แบบมี rollback)
| # | งาน | วิธีตรวจปิดงาน | อนุมัติ |
|---|---|---|---|
| 3.1 | สร้าง role `mbs_core_app` read-only เฉพาะตาราง Core | Core ต่อ DB ด้วย role ใหม่: อ่านได้/เขียนไม่ได้, login+หน้า_core ผ่าน | เจ้าของอนุมัติ + TOTP + rollback plan |
| 3.2 | Views/RLS กรองร้านที่ผูกคีย์ใต้ CORE (module_links active) | ทดสอบว่าเห็นเฉพาะร้านที่ link ไม่เห็น standalone | เจ้าของอนุมัติ |

## Phase 4 — 2FA ในตัวแอป MBA + Dual Control
| # | งาน | วิธีตรวจปิดงาน | อนุมัติ |
|---|---|---|---|
| 4.1 | บังคับ TOTP step-up เฉพาะ action license (issue/renew/revoke) หลัง enroll + recovery codes | admin ไม่มี TOTP ใช้ action ไม่ได้; มี TOTP ใช้ได้ | เจ้าของอนุมัติ design ก่อนลงโค้ด |
| 4.2 | ออกแบบผู้อนุมัติคนที่ 2 (dual control) เป็นกระบวนการ | เอกสารขั้นตอน + ผู้ถือสิทธิ์คนที่ 2 | เจ้าของแต่งตั้ง |

## กติกาการทำงานตามแผนนี้
- ทำทีละข้อ ห้ามข้าม phase โดยไม่ตรวจปิดงานของข้อก่อน
- ทุกข้อที่แตะ Neon ต้องมี TOTP และตรวจหลังแก้ด้วย SELECT/API จริง + sync docker
- เอกสารที่แก้แล้วให้อัปเดต Gap Report ทุกครั้ง (ย้ายข้อจาก Gap → Compliant พร้อมหลักฐาน)
- เสร็จแต่ละข้อ: ลบ/ปิดรายการใน Gap Report ไม่ให้ค้างสับสน

## อัปเดตทิศทางการซิงค์ (2026-12-25)
- นโยบายหลักเปลี่ยนจาก Server Pull Sync → **Franchise Push Sync** แล้ว (ดู POLICY-MBA-OPS-SECURITY-v1.0.md ข้อ 2)
- Phase 1 ข้อ 1.3 (audit log) ให้ครอบคลุมเหตุการณ์ push จากสาขา + การแก้เคส error โดย MBA
- งาน implement ฝั่ง production sync (endpoint/monitor/alert) รอเจ้าของอนุมัติเป็นรายข้อตามประตูเดิม — เอกสารอย่างเดียวในรอบนี้
