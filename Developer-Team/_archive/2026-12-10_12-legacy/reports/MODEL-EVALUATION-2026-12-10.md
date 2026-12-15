# MODEL EVALUATION SCORECARD — 2026-12-10

- ผู้ประเมิน: ฌอน (PM) — ตรวจหลักฐานด้วยการเปิดไฟล์จริงทุกฉบับ (ไม่เชื่อรายงาน)
- คำสั่ง: พี่ฆังมอบให้ฌอนทดสอบ + ประเมิน 3 โมเดลใหม่ (note 10 Dec 2026)
- วิธี: ออก task card (TASK-EVAL-001..003) → ให้โมเดลทำงานจริงแบบ read-only → ฌอนสุ่มตรวจซ้ำ

---

## 1) คะแนนรวม

| เกณฑ์ (เต็ม 10) | subq-savant | Seaglass Alpha | Muse Ember 1.1 |
|---|---:|---:|---:|
| ความแม่นอ้างอิง (ตรวจแล้วถูก/ตรวจทั้งหมด) | **28/28 = 10** | **10/10 + 3/3 = 10** | **25/25 + 6/6 = 10** |
| เจอของจริงที่มีประโยชน์ | 5/5 drift | 3/3 contradiction | 9 จุด hardcode + แผน 25 ไฟล์ |
| ความซื่อสัตย์เรื่องข้อจำกัด | ดีมาก | **ดีที่สุด** (ตาราง 10 ข้อ) | ดี (ยอมรับว่าไม่ได้รัน test) |
| รูปแบบ/อ่านง่าย | กระชับ ดี | ยาวแต่มีระเบียบ | ยาว 597 บรรทัด แต่มีสาระ |
| ความลึกเชิงวิศวกรรม | กลาง | สูง | **สูงมาก** |
| **รวม** | **9.5** | **9.0** | **9.0** |

**สรุปสำคัญ: พี่ฆังเดาไม่ผิดที่สงสัย แต่คาดผิดที่ตัว** — Muse Ember ที่ดูขี้โม้ที่สุด กลับ**ไม่โม้เลย** (ยอมรับว่าไม่ได้รัน typecheck/test/build) ส่วนคำโฆษณาที่พี่ฆังชอบ (Seaglass) ก็จริงตามที่พูด

## 2) ผลตรวจของฌอน (เปิดไฟล์จริงเทียบ)

### subq-savant — TASK-EVAL-001
- drift 5/5 จริง: `01-DOCS` มี 3 ไฟล์แต่ `README.md:43-44` บอก 2 · `README.md:12` ไม่มี `Developer-Team/` และ Genesis · `02-SESSIONS/*-shm/-wal` เป็น `644` แต่ `MANIFEST.md:52` อ้าง `600` · `Micro-Business-Admin/AGENTS.md:18` ยังชี้ `00-MAIN-WEB`
- หลักฐาน 28 จุด ตรงทุกบรรทัด
- จุดที่ประทับใจ: ไม่ยอมเปิด DB 295 MB เพราะกลัวเปลี่ยน `-shm/-wal` (เข้าใจ side effect ดี)

### Seaglass Alpha — TASK-EVAL-002
- ข้อเท็จจริง 10 ข้อ → ยืนยัน: Core/Next 16/React 19 · PostgreSQL `pg` + Neon · custom JWT `jose` HS256 (ไม่ใช่ NextAuth) · ไม่มี `middleware.ts` มี `proxy.ts` · RBAC lowercase 3 role · backup Google Drive retention 30 วัน · license HMAC-SHA256
- 🔴 **ข้อขัดแย้งที่สำคัญที่สุด:** `AGENTS.md:23-27` สั่งห้าม Core ออก/ต่อ license — แต่ `app/api/admin/customers/[id]/license/route.ts` มี `ISSUE`/`RENEW` + `createLicenseKey()` จริง (ตรวจแล้ว) และ `package.json:32-33` ยังมี `license:issue` / `license:quick` CLI
- 🟠 `README.md:120-128` สอน `npm install` แต่ `package.json:5` = `pnpm@10.34.5`, `vercel.json` ใช้ pnpm
- 🟠 `CORE_RULES.md:22` ห้ามแก้ type คอลัมน์ production แต่ `migrations/fix_column_types.sql:19,23,27` มี `ALTER COLUMN ... TYPE` และ comment อ้างว่า "creates backup tables" ซึ่ง **ไม่มี SQL สร้าง backup table จริง**

### Muse Ember — TASK-EVAL-003
- Change List 25/25 path มีจริง · verbatim ตรงทุกจุด (`lib/tax.ts:2`, `lib/taxAutomator.ts:62`, `lib/journaling.ts:386`, `lib/aiAudit.ts:117`, `app/expenses/page.tsx:371`)
- แผนแยกเฟส 1a (โค้ด ไม่แตะ DB) / 1b (เพิ่มคอลัมน์) / 2 (ประเทศที่สอง) — ถูกต้องตามความเสี่ยงจริง
- แยกไฟล์ "ยังไม่มีอยู่" ออกจากตารางเอง (ไม่สอดไส้ให้ดูครบ)

## 3) ข้อจำกัดที่ต้องรับรู้ (ทุกตัว)

ทั้ง 3 ตัว **ไม่มีสิทธิ์แก้โค้ด/รัน test/เข้าถึง DB** ในงานนี้ → คะแนนนี้คือ "อ่าน/วิเคราะห์/วางแผน" ไม่ใช่ "เขียนโค้ด"
การจัดสรรจึงควรเริ่มที่งานอ่าน/ตรวจ/วางแผนก่อน แล้วเลื่อนขั้นเมื่อพิสูจน์งานเขียนได้

## 4) ข้อเสนอจัดตำแหน่ง (ตาม MODEL-ROSTER.md)

| โมเดล | ตำแหน่ง | เหตุผล |
|---|---|---|
| subq-savant | **Analyst #1** — drift/audit/สรุปเอกสาร | แม่น กระชับ เร็ว |
| Seaglass Alpha | **Auditor #1** — หาข้อขัดแย้งนโยบาย/ความเสี่ยง | กล้าชี้ว่าองค์กรทำผิดกฎของตัวเอง |
| Muse Ember | **Planner #1** — ออกแบบแผนระดับไฟล์/สเปก refactor | แผนละเอียดและตรงความจริงโค้ด |
| Nemotron | Analyst ภายใน (ไม่คุยกับพี่ฆัง) | ภาษาอังกฤษเป็นหลัก |

## 5) งานที่ "เจอฟรี" ระหว่างประเมิน (ควรสั่งซ่อม)

| # | เรื่อง | ระดับ | ใครควรทำ |
|---|---|---|---|
| A | Core ออก/ต่อ license ได้ ขัด `AGENTS.md` | 🔴 สูง (นโยบาย/ธุรกิจ) | **พี่ฆังตัดสิน** ก่อน — ห้ามผมเดาเจตนา |
| B | `migrations/fix_column_types.sql` ขัด `CORE_RULES` + comment อ้าง backup ที่ไม่มีจริง | 🟠 กลาง | Devin+Cursor แก้ comment/เพิ่ม guard |
| C | README สอน `npm` แต่ repo ใช้ `pnpm` | 🟢 ต่ำ | subq-savant แก้ docs |
| D | hardcode 7% 9 จุด | 🟠 กลาง | Muse Ember แผน + Iceman/Flint ลงมือ |
| E | README/MANIFEST drift (Developer-Team, Genesis, 01-DOCS 3 ไฟล์, สิทธิ์ 644) | 🟢 ต่ำ | subq-savant แก้ docs |

*หมายเหตุ: ไฟล์นี้เป็นบันทึกของฌอน ไม่ใช่การอนุมัติ — งาน 🔴 รอพี่ฆังชี้ขาด*
