# 03-REFERENCE

- `mbs-system-knowledge-snapshot-2026-12-09/` — snapshot ความรู้ระบบ MBSuite (historical reference)

## หมายเหตุสำคัญ (2026-12-25)
snapshot นี้ถ่ายก่อนนโยบาย MBA v1.0 (2026-12-25). ถ้าเนื้อหาใน snapshot ขัดกับนโยบายแม่ ให้ยึดนโยบายแม่:
- `../Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/POLICY-MBA-OPS-SECURITY-v1.0.md`
- โดยเฉพาะเรื่องทิศทางซิงค์: **Franchise Push Sync** (production) และ `sync-docker-from-neon.sh` เป็น **dev mirror เท่านั้น**
- **License authority (เพิ่มหมายเหตุ 2026-12-30):** ข้อความใน snapshot ที่ระบุ “logic ออก license อยู่ที่ Core” (`references/04-license-standard.md` N1, `09-data-dictionary.md`, `07-micro-admin.md`, `SKILL.md`) เป็นข้อเท็จจริง ณ 2026-12-09 — ปัจจุบัน **MBA เป็น License authority เดียว** ตาม `../AGENTS.md` และนโยบายแม่; โค้ด Core ตอบ **410 `LICENSE_AUTHORITY_MBA`** สำหรับ ISSUE/RENEW/REVOKE (ดู `../Developer-Team/qa-audit/AUDIT-Micro-Business-Admin/GAP-REPORT-POLICY-v1.0-2026-12-25.md` §1 Compliant บรรทัด 9) · ทั้งนี้ “มีโค้ดอยู่ที่ Core” ไม่ได้แปลว่า “มีอำนาจตามนโยบาย”
- **Path (ตรวจ 2026-12-30):** snapshot ยังคง absolute path เก่า `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS` ใน 4 ไฟล์ → ให้ใช้ `00-PRODUCTS/` แบบ relative จาก root checkout นี้แทน; ไม่แก้ตัว snapshot (ประวัติ)
