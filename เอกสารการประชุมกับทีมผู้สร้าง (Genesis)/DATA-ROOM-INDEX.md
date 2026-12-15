# BMSuite Data Room Index (Genesis)

> อัปเดต: 2026-12-15  
> จุดประสงค์: ให้ Genesis/NotebookLM เปิดอ่านเป็นชุดเดียว โดยรู้ว่าไฟล์ไหนคือหลักฐานอะไร และระดับความเชื่อถือใด

## วิธีอ่าน (ลำดับแนะนำ)
1. `GENESIS-HANDOFF-DETAIL.md` — ภาพรวม 4 หัวข้อ (System Map / DB / Env / Verification)
2. `discuss.md` — ความเห็น/ความเสี่ยง/คำถามค้าง (รวมความเห็นหลายฝ่าย)
3. `GENESIS-READINESS-CHECKLIST.md` — ช่องว่างที่ต้องปิดก่อนขาย/ส่งมอบ
4. `EVIDENCE-PLAN-AND-LOG.md` — หลักฐานที่รันแล้ว/ยังไม่ได้รัน + คำสั่ง + ผล
5. `DEPENDENCY-LICENSE-INVENTORY.md` — ภาพรวม dependency/license metadata (ต้องตรวจเชิงกฎหมายต่อ)
6. `OFFLINE-PILOT-ACCEPTANCE-TEST.md` — เกณฑ์พิสูจน์คำว่า offline (ยังไม่ผ่านจนกว่าจะมีหลักฐาน)
7. `DEAL-SCOPE-TERM-SHEET-TEMPLATE.md` — แบบฟอร์มล็อกขอบเขตดีล/สิทธิ์โอน/ราคา
8. `PRICE-CONSISTENCY-AUDIT.md` + `DEFECT-REGISTER.md` — สิ่งที่ต้องเปิดเผยเองก่อนผู้ซื้อเจอ
9. `OFFLINE-CHECK-README.md` + `offline_readiness_check.py` — วิธีเก็บหลักฐานตอนเน็ตตัด
10. `GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md` — วิธีพูด/ห้ามพูดในห้องประชุม 17/12

## ตารางไฟล์ในโฟลเดอร์นี้

| ไฟล์ | ประเภท | ใช้ตอบคำถาม | ระดับความเชื่อถือ | หมายเหตุ |
|---|---|---|---|---|
| `จากพี่ฆังถึงฌอน.md` | โน้ตเจ้าของ/ราคาเบื้องต้น | ราคาตั้งต้น, ข้อความสื่อสารราคาหน้าเว็บ, offline สมมติฐาน | อ้างอิงความตั้งใจ | ไม่ใช่สัญญา/ไม่ใช่ผลทดสอบ |
| `discuss.md` | วิเคราะห์/ความเห็น | จุดเสี่ยงก่อนคุย Genesis | วิเคราะห์ | รวมความเห็นหลายฝ่าย ณ 2026-12-15 |
| `GENESIS-HANDOFF-DETAIL.md` | เอกสารส่งมอบหลัก | 4 ข้อที่ Genesis ขอ | ผสม (เอกสาร/โค้ด/หลักฐานเดิม) | ต้องอ่านร่วม Evidence Log |
| `GENESIS-READINESS-CHECKLIST.md` | checklist ปิดงาน | อะไรขาด/ใครทำ/เมื่อไร | checklist ปฏิบัติการ | อัปเดตได้ระหว่างวัน |
| `DATA-ROOM-INDEX.md` | index | เปิดหาไฟล์หลักฐาน | index | ไฟล์นี้ |
| `EVIDENCE-PLAN-AND-LOG.md` | evidence log | ทดสอบอะไรแล้ว/ยังไม่ทดสอบ | สูงสำหรับรายการที่มีคำสั่ง+ผล | แยก LOCAL/MOCK/READ-ONLY |
| `DEPENDENCY-LICENSE-INVENTORY.md` | inventory | ใช้ OSS อะไร/มี license field ไหม | กลาง (metadata only) | ต้องตรวจ license text/กฎหมายจริง |
| `OFFLINE-PILOT-ACCEPTANCE-TEST.md` | test plan/form | Offline พิสูจน์อย่างไร | แผนทดสอบ | ยังไม่ใช่ผลผ่าน |
| `DEAL-SCOPE-TERM-SHEET-TEMPLATE.md` | template ดีล | ขอบเขตโอน/ราคา/เงื่อนไข | template | ต้องพี่ฆังอนุมัติ |
| `OWNER-DECISION-SHEET-2026-12-15.md` | owner decision draft | ปิด P0 วันนี้ (ดีล/ราคา/คำพูดขาย) | DRAFT รอพี่ฆังอนุมัติ | **ตัวแทนพี่ฆังจัดร่างให้** |
| `GENESIS-DATA-ROOM-PACKAGE-CHECKLIST.md` | ส่งมอบแพ็ก | ส่งอะไรได้/ห้ามส่งอะไร | checklist | ใช้ก่อนส่ง Genesis |
| `PRICE-CONSISTENCY-AUDIT.md` | audit (อ่านโค้ด) | ราคาเว็บ vs ราคา Admin/checkout จริงไหม | LOCAL/MOCK | 5 ประเด็น + 1 จุดแข็ง |
| `DEFECT-REGISTER.md` | register | บกพร่องอะไร/เปิดเผยระดับไหน | ผสม (ระบุสถานะทุกรายการ) | 19 รายการ S/B/T/L |
| `OFFLINE-CHECK-README.md` | คู่มือ | รันอะไรตอนเน็ตตัด/อ่าน log ยังไง | วิธีการ + ผลจริง | ใช้คู่กับ `offline_readiness_check.py` |
| `offline_readiness_check.py` | เครื่องมือ | เก็บหลักฐานในเครื่อง (stdlib) | LOCAL/MOCK เท่านั้น | ไม่แตะ prod/ไม่ install |
| `offline-check-logs/` | ผลรันจริง | คำสั่ง/ผล/commit/เวลา | LOCAL/MOCK | `.md` + `.json` + test/build logs |
| `GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md` | agenda/talk track | จะคุยอะไร/พูดคำไหนได้ | เอกสารเตรียมประชุม | ใช้ 17/12 |

## หลักฐานนอกโฟลเดอร์นี้ที่อ้างอิง

| หลักฐาน | Path | ประเภท |
|---|---|---|
| Contracts validate log (เดิม) | `04-ARTIFACTS/logs-2026-12/contracts-validate.log` | LOCAL log |
| G0-4 harness README | `Developer-Team/dev-queue/g0-4/README.md` | LOCAL/MOCK evidence summary |
| G0-4 evidence screenshots | `Developer-Team/dev-queue/g0-4/evidence-*.png` | LOCAL screenshots |
| MCP Admin report | `Developer-Team/reports/MCP-P1.3-MUTATION-ADMIN-TOOLS.md` | LOCAL implementation report |
| Canonical system knowledge snapshot | `03-REFERENCE/mbs-system-knowledge-snapshot-2026-12-09/references/*.md` | เอกสารอ้างอิง |
| BMSuite manifest/readme | `BMSuite/MANIFEST.md`, `BMSuite/README.md` | โครงสร้าง/การรวมศูนย์ |

## ป้ายระดับความเชื่อถือ (ใช้เหมือนกันทั้งชุด)

- `LOCAL/MOCK` — รันในเครื่อง/DB disposable/mock; พิสูจน์ logic ได้ แต่ไม่เท่ากับ production
- `DEPLOYED READ-ONLY` — ตรวจระบบที่ deploy แบบไม่แก้ข้อมูล
- `PRODUCTION VERIFIED` — มีหลักฐานบน production พร้อมอนุมัติ/ขอบเขตชัด
- `NO EVIDENCE` — ยังไม่มีหลักฐาน
- `OWNER DECISION REQUIRED` — ต้องพี่ฆังตัดสินใจ
