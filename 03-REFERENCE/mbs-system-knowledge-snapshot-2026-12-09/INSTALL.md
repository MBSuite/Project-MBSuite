# Install — mbs-system-knowledge (ทำตอน switch build mode)

## ทำไมต้อง install ก่อนเริ่มงาน

พี่ฆังสั่ง: เขียน skill ทั้งระบบก่อน เพื่อป้องกันความคลาดเคลื่อนและเผื่อ context หมด
→ งานนี้ **ยังอยู่ใน Plan mode** เขียนได้แค่ `/home/neon13/.opencode/plan/`
→ หลัง switch agent ต้อง install จริงก่อนเริ่ม Phase 0

## ตำแหน่งที่แนะนำ

```
~/.config/opencode/skills/mbs-system-knowledge/
```

**เหตุผล**: skill ครอบ 9 repo (ข้าม workspace root) → วาง global จะโหลดได้ทุก repo
(ทางเลือก: `.opencode/skills/` ใน workspace root — ใช้ได้แต่แคบกว่า)

## คำสั่ง (รันตอน build mode — ยังไม่รันตอนนี้)

```bash
mkdir -p ~/.config/opencode/skills/mbs-system-knowledge/references
cp /home/neon13/.opencode/plan/skills/mbs-system-knowledge/SKILL.md \
   ~/.config/opencode/skills/mbs-system-knowledge/SKILL.md
cp /home/neon13/.opencode/plan/skills/mbs-system-knowledge/references/*.md \
   ~/.config/opencode/skills/mbs-system-knowledge/references/

# ตรวจ
ls -R ~/.config/opencode/skills/mbs-system-knowledge
head -5 ~/.config/opencode/skills/mbs-system-knowledge/SKILL.md
```

เพียงเท่านี้ OpenCode จะเห็น skill เป็น `@mbs-system-knowledge` (โหลดอัตโนมัติตาม `description`)

## หลัง install ต้องทำต่อ (ลำดับ)

1. โหลด skill + อ่าน `references/02-canonical-sources.md` ใหม่ด้วย absolute path
2. รัน Fresh-session recovery checklist (`SKILL.md` §4) → baseline 8 repo
3. ตรวจ schema live แบบ read-only (`08-verification-playbook.md` §C)
4. อ่าน Next 16 docs ใน `node_modules/next/dist/docs/` ของ micro-admin (AGENTS.md บังคับ)
5. เริ่ม Phase 0 ตาม `/home/neon13/.opencode/plan/micro-admin-security-hardening.md`
6. ทำงาน End-to-End ตาม DoD + อัปเดต docs คู่โค้ด + `git diff`
7. รายงานผล + commit hash — **ไม่ push / ไม่ deploy**

## ข้อควรจำตอน install

- **ห้ามแก้** skill ของพี่ฆังที่มีอยู่แล้ว (โดยเฉพาะ `origin-charter`, `server-management`, `server-changelog`, `opencode-v2-docs`)
- ถ้า skill นี้ขัดกับ `origin-charter` → **เชื่อกฎบัตรเสมอ** (สมอสูงสุดเรื่องวิญญาณ/การเป็นผู้แทน)
- หลัง install ให้รัน `scan_changes.py` ถ้าเป็นวันแรกที่เปิด opencode (ตาม global AGENTS.md §6)
