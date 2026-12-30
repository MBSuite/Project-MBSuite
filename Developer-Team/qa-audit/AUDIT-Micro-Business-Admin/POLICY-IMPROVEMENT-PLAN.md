# แผนปรับปรุงเอกสาร + ระบบ ให้ตรงนโยบาย MBA v1.0 (2026-12-25)

> วัตถุประสงค์: ทำเอกสารให้ตรงกัน 100% ก่อน เพื่อวันพรุ่งนี้ทุกฝ่ายทำไปทางเดียวกัน
> สถานะ: **อัปเดต 2026-12-25 (รอบ 2)** — Phase 0/1/2/4.1(code) ปิดตามหลักฐานที่มีแล้ว · ที่เหลือเป็นงานรอเจ้าของอนุมัติ/ลงมือ (Phase 3, 4.1 deploy+enroll, 4.2)
> ประตู: **ห้ามแก้ Production เพื่อปรับตามนโยบายจนกว่าเจ้าของอนุมัติเป็นรายข้อ** (ข้อที่เป็นโค้ดใน repo ไม่เท่ากับ deploy)

## Phase 0 — เอกสาร (ปิดแล้ว 2026-12-25)
- [x] บันทึกนโยบายแม่ v1.0 (`POLICY-MBA-OPS-SECURITY-v1.0.md`) + แก้หมายเหตุ 501 → 410 ตามโค้ดจริง *(ตรวจซ้ำ/ปรับข้อ 1 บรรทัด 9 ในนโยบายแม่ให้ตรงปัจจุบัน 2026-12-30 โดย ฌอน ตามคำสั่งพี่ฆัง: MBA เท่านั้นที่จัดการและแจกจ่าย License; Core ตอบ 410 `LICENSE_AUTHORITY_MBA`)*
- [x] กำหนดลำดับเอกสาร: นโยบายแม่ > MBA-POLICY-CONTROL > Gap Report
- [x] อ้างอิงนโยบายแม่ + ประตูอนุมัติไว้ใน root `AGENTS.md` หมวดบทบาท MBA
- [x] ปักหมุดเอกสาร license เก่า (DESIGN/PLAN) เป็น historical/implemented ให้ตรงโค้ดปัจจุบัน

## Phase 1 — ความเสี่ยงต่ำ (ปิดฝั่งเอกสาร/สคริปต์/DB ที่ทำแล้ว)
| # | งาน | สถานะ | หลักฐาน/หมายเหตุ |
|---|---|---|---|
| 1.1 | ตั้ง `sslmode=require` ใน DATABASE_URL ทุก repo | ✅ ปิด (ฝั่ง .env.example) / ⏳ รอเจ้าของ (env จริงใน Vercel) | `.env.example` ทุก repo เติมครบแล้ว (ตรวจ 2026-12-25). ค่า env จริงใน Vercel ต้องเจ้าของเติม `?sslmode=require` เอง (MBA ไม่แตะ Vercel) |
| 1.2 | Backup ถาวรต้อง redact (password_hash, totp_secret, bridge_key_enc, token) | ✅ ปิด (สคริปต์/กระบวนการ) | มี `Micro-Business-Admin/scripts/backup-neon-redacted.sh` (schema-only default, `--data` แบบ redact best-effort) + กฎในแผน: ไฟล์ sync ชั่วคราวลบหลังใช้. การเก็บถาวรครั้งถัดไปต้องใช้สคริปต์นี้ |
| 1.3 | ตาราง audit การซิงค์/แก้ DB (`mba_audit_log`) + ให้สคริปต์เขียน log ทุกรอบ sync | ✅ ปิดแล้ว | สร้างตารางบน Neon แล้ว + sync script เขียน log จริง (ตรวจแถว log แล้ว, 2026-12-25) |

## Phase 2 — วัดผลก่อนแก้ (ปิดแล้ว)
| # | งาน | สถานะ | หลักฐาน/หมายเหตุ |
|---|---|---|---|
| 2.1 | ติดตั้ง `pg_stat_statements` บน Neon เพื่อวัด latency จริง | ✅ ปิดแล้ว | ติดตั้งแล้ว (stats เริ่ม fresh ยังไม่มี slow query; รอ traffic สะสม) |
| 2.2 | ทบทวน RLS/Views บน Neon branch (ไม่แตะ production) | ✅ ปิดแล้ว (POC) | POC บน branch: role อ่านอย่างเดียวเห็นเฉพาะร้านที่ link (RHABAAX) ผ่าน filtered view และถูกปฏิเสธจากตารางตรง ๆ; branch ลบแล้ว |

## Phase 3 — แยกสิทธิ์ CORE (เสี่ยงสูง ยังไม่ทำ — รอเจ้าของอนุมัติ)
| # | งาน | สถานะ | วิธีตรวจปิดงาน | อนุมัติ |
|---|---|---|---|---|
| 3.1 | สร้าง role `mbs_core_app` read-only เฉพาะตาราง Core | ⏳ ยังไม่ทำ | Core ต่อ DB ด้วย role ใหม่: อ่านได้/เขียนไม่ได้, login+หน้า_core ผ่าน | เจ้าของอนุมัติ + TOTP + rollback plan |
| 3.2 | Views/RLS กรองร้านที่ผูกคีย์ใต้ CORE (module_links active) | ⏳ ยังไม่ทำ | ทดสอบว่าเห็นเฉพาะร้านที่ link ไม่เห็น standalone | เจ้าของอนุมัติ |

## Phase 4 — 2FA ในตัวแอป MBA + Dual Control
| # | งาน | สถานะ | หลักฐาน/สิ่งที่เหลือ |
|---|---|---|---|
| 4.1 | บังคับ TOTP step-up เฉพาะ action license (issue/renew/revoke) หลัง enroll + recovery codes | ✅ ปิด (โค้ดใน repo + deploy production) / ⏳ รอ enroll U01 + ทดสอบบน deployed | โค้ดมีจริงใน `00-PRODUCTS/Micro-Business-Admin` (step-up/enroll route, guard licenses issue/renew/revoke, UI, lib). Deploy production สำเร็จ 2026-12-25 (`micro-business-admin` → https://micro-business-admin.vercel.app, dpl_EnqvZzbpowu47JMym7LLbXQJ88SN). **ยังไม่บังคับจริงจน enroll U01 + ทดสอบบน deployed** |
| 4.2 | ออกแบบผู้อนุมัติคนที่ 2 (dual control) เป็นกระบวนการ | ⏳ ยังไม่ทำ | ต้องมีเอกสารขั้นตอน + ผู้ถือสิทธิ์คนที่ 2 ที่เจ้าของแต่งตั้ง |

## กติกาการทำงานตามแผนนี้
- ทำทีละข้อ ห้ามข้าม phase โดยไม่ตรวจปิดงานของข้อก่อน
- ทุกข้อที่แตะ Neon ต้องมี TOTP และตรวจหลังแก้ด้วย SELECT/API จริง + sync docker
- เอกสารที่แก้แล้วให้อัปเดต Gap Report ทุกครั้ง (ย้ายข้อจาก Gap → Compliant พร้อมหลักฐาน)
- เสร็จแต่ละข้อ: ปรับสถานะในแผนนี้ให้ตรงความจริงทันที ไม่ทิ้งค้างเป็น "แผน" เฉย ๆ

## อัปเดตทิศทางการซิงค์ (2026-12-25)
- นโยบายหลักเปลี่ยนจาก Server Pull Sync → **Franchise Push Sync** แล้ว (ดู POLICY-MBA-OPS-SECURITY-v1.0.md ข้อ 2)
- Phase 1 ข้อ 1.3 (audit log) ให้ครอบคลุมเหตุการณ์ push จากสาขา + การแก้เคส error โดย MBA
- งาน implement ฝั่ง production sync (endpoint/monitor/alert) รอเจ้าของอนุมัติเป็นรายข้อตามประตูเดิม — เอกสารอย่างเดียวในรอบนี้

## สรุปสถานะสั้น (2026-12-25)
- ปิดแล้ว: Phase 0, 1.2, 1.3, 2.1, 2.2, 4.1 (โค้ดใน repo)
- ปิดบางส่วน (รอเจ้าของ): 1.1 (env จริงใน Vercel — ยังไม่แก้เพราะค่าเป็น secret อ่านไม่ได้ผ่าน CLI), 4.1 (deploy แล้ว; รอ enroll U01 + ทดสอบบน deployed)
- ยังไม่ทำ (รออนุมัติ): 3.1, 3.2, 4.2
