# MBA Policy Control — หลักการตรวจงานจาก dev ทุกโมดูล (2026-12-25)

> **ลำดับเอกสาร:** นโยบายแม่ `POLICY-MBA-OPS-SECURITY-v1.0.md` (เจ้าของอนุมัติใช้เป็นข้อจริง) > เอกสารฉบับนี้ (แนวปฏิบัติตรวจงาน) > Gap Report (`GAP-REPORT-POLICY-v1.0-2026-12-25.md`) รายงานสถานะปัจจุบัน — ถ้าขัดกันให้นโยบายแม่ชนะ แล้วแก้เอกสารลูกให้ตรง
> **ประตูอนุมัติ:** ห้ามแก้โค้ด/Migration/Production เพื่อปรับตามนโยบายจนกว่าเจ้าของจะอนุมัติแผนปรับปรุง (`POLICY-IMPROVEMENT-PLAN.md`) เป็นรายข้อ

> MBA ไม่ได้แก้ตามที่ dev บอกอย่างเดียว — ทุก handoff ต้องถูกตรวจสวนและตัดสินตามนโยบาย
> ถ้าข้อเสนอของ dev ขัดนโยบาย MBA ปฏิเสธและให้ทำใหม่ ไม่แก้ให้จนผิดนโยบาย

## หลักการบังคับ
1. **ตรวจข้อเท็จจริงเองก่อน** (DB/API/โค้ดจริง) ห้ามเชื่อข้อสรุปของ dev — ตัวอย่าง: branches 500 dev สงสัย DB แต่จริงคือโค้ดไม่มี error handling
2. **ข้อมูลทดสอบเท่านั้น** ตาม TEST-DATA-MASTER + AGENTS ข้อ 2 — ห้ามแตะข้อมูลจริง/secret โดยพลการ
3. **อีเมลซ้ำหลายร้าน** ใช้ได้เมื่อ unique เป็น `(company_id, email)` และ login มี `shopCode` (ข้อ 0.11) — ห้ามสร้างอีเมลแยกรายร้านเพื่อหลีกเลี่ยงนโยบาย และห้าม seed ซ้ำก่อนโค้ดรองรับ deploy
4. **Rate limit มาตรฐานเดียว:** ตาราง Postgres ของโมดูล + fallback in-memory — ห้ามกลับไปใช้ Redis เฉพาะโมดูลหรือลบ shared store
5. **Fallback ต้องไม่เงียบ:** ถ้า DB ล่มแล้ว fallback เป็น in-memory (กัน brute force ลดลง) ต้องบันทึกและแจ้งเจ้าของ ห้ามอ้างว่า "ปลอดภัยเท่าเดิม"
6. **Secret แยกบทบาท** (SESSION_SECRET / CUSTOMER / BRIDGE) เป็นของเจ้าของตั้งใน Vercel — MBA ไม่ตั้งค่าลับแทนและไม่รับ secret ผ่านเอกสาร
7. **Public link (เช่นใบเสร็จด้วย UUID)** อนุญาตเฉพาะเมื่อเดายาก + ไม่มีข้อมูลอ่อนไหวเกินจำเป็น + รูป/API อื่นยังต้อง auth/tenant-scope
8. **Performance:** ห้ามเพิ่ม index/แก้ query โดยไม่มีหลักฐาน (EXPLAIN/metric) — ติดตั้ง extension หรือแก้ schema ต้องผ่าน TOTP
9. **License:** MBA เป็นจุดยืนยันโดยมนุษย์จุดเดียว (นโยบาย 2026-11-25) — Core/โมดูลอื่นห้ามออก/เซ็น license เอง
10. **งาน DB ทุกครั้ง:** TOTP ก่อนเขียน, ตรวจหลังแก้ด้วย SELECT/API จริง, sync docker mirror

## รายการที่ยังเปิด (Pharmacy) — ท่าทีของ MBA
- Latency: ไม่มี metric เพราะ `pg_stat_statements` ยังไม่ติดตั้ง → ต้องขออนุมัติเจ้าของก่อน ห้ามแก้ index มั่ว
- Public receipt: คงเดิมได้ถ้า UUID เดายากและรูปต้อง login — เปลี่ยนนโยบายต้องเป็นคำสั่งเจ้าของ
- Fallback rate limit: คงแบบจำกัดไว้ชั่วคราว แต่ต้องถือเป็นข้อจำกัดที่บันทึกไว้ ไม่ใช่ปิดเรื่อง

## ขั้นตอน Push (ยืนยันร่วมกันก่อนทุกครั้ง — เพิ่ม 2026-12-25)
- ถ้าพี่ฆัง push เองไม่ได้และสั่งให้ MBA push แทน: **ห้าม push ทันที** ต้องแจ้งรายการที่จะ push ให้พี่ฆังยืนยันก่อน ประกอบด้วย: repo/branch, จำนวน commit + หัวข้อ, ไฟล์ dirty ที่ยังไม่ commit (จะไม่รวม), และผล `git log origin..HEAD`
- หลังพี่ฆังยืนยัน + รหัส TOTP ใหม่ จึง push ได้เฉพาะ repo/branch ที่ยืนยันเท่านั้น
- ห้าม push แบบเหมารวมทุก repo และห้าม `--force` (ยกเว้นพี่ฆังสั่งเฉพาะกรณี)
- เช็คก่อน push เสมอ: working tree สะอาดหรือไม่, มี commit ของ agent อื่นร่วมอยู่หรือไม่ (ระบุให้ชัดเจนในรายการยืนยัน)

## จุดรอตรวจซ้ำ — Drift ในชุดเอกสารนโยบาย MBA (บันทึก 2026-12-30 โดย ฌอน)

> **ลำดับตัดสินตามบรรทัด 3 ของไฟล์นี้:** `POLICY-MBA-OPS-SECURITY-v1.0.md` (นโยบายแม่) > `MBA-POLICY-CONTROL.md` > `GAP-REPORT-POLICY-v1.0-2026-12-25.md`
> **สถานะ: [DONE] 2026-12-30** — พี่ฆังสั่งให้ปรับให้เป็นปัจจุบันแล้ว (คำสั่ง: *"แก้ให้เป็นปัจจุบันครับ นโยบายที่ถูกต้องคือ MBA เท่านั้นที่เป็นผู้จัดการและแจกจ่าย License ครับ"* และ *"ปรับปรุงให้ตรงตามข้อเท็จจริง"*) · ยังไม่ commit ตามข้อกำหนดงาน (commit hash: N/A — working tree)

| # | ข้อ/บรรทัดที่ขัด | ข้อความที่ล้าสมัย | ความจริงที่ตรวจแล้ว / ข้อแม่ที่ต้องยึด |
|---|---|---|---|
| 1 | `POLICY-MBA-OPS-SECURITY-v1.0.md` **ข้อ 1 (Roles & Responsibilities) — หมายเหตุเดิมใต้ข้อ "Single License Authority" บรรทัด 9** | "LICENSE_STANDARD N1 เคยให้ logic อยู่ที่ Core ผ่าน `/api/bridge/admin-license` (501) — ให้ตรวจช่องว่างนี้ใน Gap Report" | **ข้อ 1 บรรทัด 8 ถูกต้องอยู่แล้ว** (MBA = License authority เดียว) · Gap Report §1 Compliant บรรทัด 9 ตรวจแล้วว่า `LICENSE_STANDARD.md` N1 อัปเดต 2026-12-10 และ Core ตอบ **410 `LICENSE_AUTHORITY_MBA`** (ISSUE/RENEW/REVOKE, เหลือ VERIFY) ไม่ใช่ 501 · `POLICY-IMPROVEMENT-PLAN.md` Phase 0 บรรทัด 8 ทำเครื่องหมาย "[x] แก้หมายเหตุ 501 → 410" ไว้ แต่การแก้จริงเกิดที่ Gap Report ไม่ใช่บรรทัด 9 ของนโยบายแม่ |
| 2 | `GAP-REPORT-POLICY-v1.0-2026-12-25.md` **§3 Technical Blockers บรรทัด 31** | "เปลี่ยนทิศ sync: ปัจจุบันเป็น pull (Neon→Docker) อยู่แล้ว ตรงนโยบาย — งานคือเพิ่ม audit log ไม่ต้องกลับทิศ" | ขัดกับ **นโยบายแม่ ข้อ 2 บรรทัด 18–21** (Franchise Push Sync, MBA ไม่ดึงรายวัน, `sync-docker-from-neon.sh` = dev mirror เท่านั้น) และขัดกับ §1 Compliant บรรทัด 8 ของรายงานเดียวกัน (commit `f9b370a` แก้บรรทัด 8 แต่ไม่ได้แก้บรรทัด 31) |

**การแก้ 2026-12-30 (ไฟล์ที่แก้จริง):**
1. `POLICY-MBA-OPS-SECURITY-v1.0.md` ข้อ 1 บรรทัด 8–9 → ระบุชัด **MBA เท่านั้นที่เป็นผู้จัดการและแจกจ่าย License** (ออก/ต่ออายุ/ระงับ/แจกจ่าย `license_key` เพียงระบบเดียว), Core และทุกโมดูลห้ามออกเอง ทำได้แค่ verify/consume, endpoint เดิมฝั่ง Core ตอบ **410 `LICENSE_AUTHORITY_MBA`** (อ้าง `LICENSE_STANDARD.md` N1 อัปเดต 2026-12-10 + Gap Report §1 Compliant)
2. `GAP-REPORT-POLICY-v1.0-2026-12-25.md` §3 บรรทัด 31 → ปรับจาก "pull ตรงนโยบาย" เป็นอุปสรรคของ **Franchise Push Sync** ตามนโยบายแม่ข้อ 2 บรรทัด 18–21 (ยังต้อง implement endpoint/monitor/alert ฝั่งรับ Push + Audit Log ให้ครอบคลุม push/error; `sync-docker-from-neon.sh` = dev mirror เท่านั้น)
3. `POLICY-IMPROVEMENT-PLAN.md` Phase 0 บรรทัด 8 → หมายเหตุวันที่แก้จริงในนโยบายแม่ 2026-12-30 ให้ตรงกับเครื่องหมาย `[x]`

**ผลตรวจซ้ำ 2026-12-30:** `grep -n "501\|pull ตรงนโยบาย"` ในโฟลเดอร์นี้ → ไม่เหลือข้อความ "pull ตรงนโยบาย" และไม่มีข้อความใดอ้าง **501 เป็นสถานะปัจจุบัน** ของ license endpoint (ที่พบในนโยบายแม่ `:9`, Gap Report `§1 :9`, Improvement Plan `:8` เป็นการอ้างอิงร่างเดิมแบบปฏิเสธ/เปรียบเทียบ "ไม่ใช่ 501 ตามร่างเดิม" หรือบันทึกการแก้) · 501 ของบริบทอื่นที่ยังมีอยู่ไม่เกี่ยวข้อง: `Micro-Business-Admin-SECURITY-REVIEW.md:85` = `permissions` POST 501, `REPORTS/NOTE-TO-THARN-2026-12-29-MBA-REPLY.md:13` = error SQL 42501/0LP01

> หมายเหตุ: **ตัวนโยบายที่ใช้บังคับอยู่แล้วไม่ได้ขัดกันเอง** — ข้อ 1 บรรทัด 8 (MBA license authority) และข้อ 2 บรรทัด 18–21 (Franchise Push Sync) เป็นข้อจริง; ที่ต้องจัดการคือหมายเหตุ historical ใต้ข้อ 1 บรรทัด 9 กับบรรทัด 31 ของ Gap Report เท่านั้น
