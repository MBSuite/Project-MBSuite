# INTL gateway + branch E2E (local gateway → production Core) — 2026-12-19

> เจ้าของสั่ง "พี่ฆังสั่ง" ให้ทำจบทั้งสองฝั่ง พร้อม TOTP (ยืนยัน `OK` ครั้งเดียวสำหรับงานนี้)

## ทำอะไร
- **PKI:** CA อยู่ `~/.config/mbs-pki/intl-sync-ca` (นอก repo, 0600) · gateway material `infra/intl-sync-gateway/pki/` (gitignored) · branch cert `~/.config/mbs-pki/intl-sync-branches/branch-demo2/` (key/token 0600)
- **Gateway deployed locally:** `docker compose --env-file .env up -d` (container `intl-sync-gateway-intl-sync-gateway-1`) ฟัง 8443 เชื่อม `CORE_UPSTREAM_URL=https://micro-business-suite.vercel.app`
  - `.env` มี `INTL_SYNC_GATEWAY_SECRET` (เดียวกับ Vercel env, 0600, gitignored)
- **Branch registered:** `intl_sync_branches` branch `branch-demo2` company `1`, fingerprint จาก cert จริง, serial `1003`, token hash (ไม่มี plaintext ใน DB), status active
- **Pull queue leased:** `ca22af47-dc35-46e7-974c-5bc84eb91b71` (10 นาที)

## ผลทดสอบ
| กรณี | ผล |
|---|---|
| ไม่มี client cert | `000` (ปฏิเสธ handshake) |
| cert สาขา (ยังไม่ register) | 401 `invalid_branch_token` (ผ่าน gateway ถึง Core แล้ว) |
| cert สาขา + token ที่ register | `{"ok":true,"ackedSeq":1,"received":1,"inserted":1,"applied":1,"projected":1,"applyEnabled":false,"bridgeApplied":0}` |
| หลัง push | branch `active` + `last_seen_at` ตั้งแล้ว · queue `completed` acked_seq=1 |

## ข้อจำกัดที่เหลือ
- Gateway รันบนเครื่องนี้ (local) ไม่ใช่ host ถาวรของสาขา; production ต้องย้ายไป host/Docker ที่มี network private ถึง Core
- `INTL_SYNC_APPLY_ENABLED=false` ยังไม่เปิดลงบัญชีอัตโนมัติ (เจตนา) · `INTL_SYNC_COMPANY_MAP` ยังไม่ได้ตั้ง
- ข้อมูลทดสอบที่ค้าง: branch row, queue row, inbox/projection event `intl.demo.ping` (ลบได้)

## คำสั่งที่ใช้ซ้ำได้
- เริ่ม gateway: `cd infra/intl-sync-gateway && docker compose --env-file .env up -d`
- หยุด: `docker compose down`
- ออก cert สาขาใหม่: `./issue-branch-cert.sh <branch_id>`
- เพิกถอน: `./revoke-branch-cert.sh <branch_id>`

## จำลอง WAN cut (Docker, 2026-12-19)
- `docker compose stop` (ตัดการเชื่อมต่อ) → push ด้วย cert สาขา = `000` (เชื่อมไม่ได้)
- `docker compose start` → คำขอเดิมถึง Core และได้ `409 queue_not_leased` (แปลว่า mTLS/auth ผ่านและระบบกลับมาทำงาน)
- ยืนยันว่า local Docker ใช้จำลอง offline/online ได้ตามที่เจ้าของอธิบาย ไม่ต้องรอ host จริง

## มติเจ้าของ (2026-12-19) — บันทึกตามคำสั่ง
- **พี่ฆังสั่งและอนุมัติเองแล้ว:** "สาขาจริง" หมายถึงเครื่องของลูกค้า ไม่ใช่ข้อจำกัดของงาน
- Docker บนเครื่องเดียวคือ **สภาพแวดล้อมจำลองที่ควบคุมได้** สำหรับทดสอบ offline/online (WAN cut, restart, sync)
- จึงให้ใช้วิธีนี้ทดสอบได้เลย ไม่ต้องรอติดตั้งเครื่องอื่น
