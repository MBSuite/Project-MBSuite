# TASK CARD — INTL Offline: Local Full-stack mTLS E2E + Control-plane (disposable only)

## Task ID
- ID: INTL-LOCAL-MTLS-E2E-2026-12-16
- Date: 2026-12-16
- Assigned by: พี่ฆัง (เจ้าของ) · ร่างโดย SubQ Savant
- Assignee: **ธาร (Tharn)** — read-only/security review โดยปกติ; รอบนี้พี่ฆังสั่งให้ทดสอบบน disposable เท่านั้น
- Priority: P1
- Status: CLOSED (local disposable mTLS E2E transport/control-plane) — 2026-12-16

## Closure (evidence)
- Evidence: `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs/intl-e2e-20261216-183408.md`
- Result: PASS cases 1-7 (no-client-cert reject, wrong-cert reject, push OK, poll-queue lease+ACK+last_acked_seq, rotate/confirm/old-token-rejected, revoke immediate reject, replay idempotent inserted=0)
- Scope closed: local disposable transport/control-plane only.
- **NOT CLOSED / NO EVIDENCE:** T-03 real pilot acceptance (WAN cut / restart / power-loss / real CA provisioning / conflict acceptance / on-site UX). ห้ามปิด T-03 pilot.

## Objective (ชัดเจน 1 เรื่อง)
พิสูจน์เส้นทาง HTTP เต็มเส้น **FNB sync-agent → mTLS gateway → Core intl-sync hub** บน environment disposable/local
ด้วย certificate จริง (self-signed CA) + branch credential จริงใน DB ทดสอบ + control-plane draft SQL
โดย **ไม่แตะ production / TH-Main / Neon**

## Scope (อนุญาต)
- โฟลเดอร์ที่อนุญาตให้อ่าน: ทั้ง BMSuite (Core, FNB, docs)
- โฟลเดอร์/ระบบที่อนุญาตให้เขียน:
  - Disposable DB เท่านั้น: container `mbs-integration-pg` `127.0.0.1:54329` (สร้าง DB ใหม่ เช่น `mbs_intl_e2e_20261216` ได้)
  - PKI local: `00-PRODUCTS/Micro-Business-Suite/infra/intl-sync-gateway/pki/` (ถูก `.gitignore` แล้ว)
  - Token file: นอก repo เช่น `/tmp/opencode/intl-poc/branch.token` สิทธิ์ `0600`
  - หลักฐาน: `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs/`
  - เอกสารสถานะ: `Developer-Team/dev-queue/STATUS-2026-12-14.md`, runbook INTL
- ไฟล์อ้างอิงหลัก:
  - Draft SQL: `00-PRODUCTS/Micro-Business-FNB/infra/intl-poc/003_intl_sync_control_plane_draft.sql`
  - Gateway: `00-PRODUCTS/Micro-Business-Suite/infra/intl-sync-gateway/{server.mjs,README.md,docker-compose.yml}`
  - Core routes: `00-PRODUCTS/Micro-Business-Suite/app/api/intl-sync/{push,poll-queue,health,token/{rotate,confirm,revoke}}/route.ts`
  - Core auth: `00-PRODUCTS/Micro-Business-Suite/lib/intl-sync/gateway-auth.ts`
  - FNB agent: `00-PRODUCTS/Micro-Business-FNB/infra/intl-poc/sync-agent.mjs` (+ `README.md`)

## Out of Scope (ห้ามทำ)
- ห้ามแตะ production / TH-Main / Neon prod (`ep-delicate-base-b31rx7ol`) / Vercel / env จริง / secret จริง
- ห้าม apply SQL กับ staging หรือ production (draft นี้ยังห้ามเด็ดขาด)
- ห้าม `git push` / deploy / login Vercel
- ห้าม commit certificate/private key/token ลง git (ตรวจ `pki/`, `*.token`, `.env*` ถูก ignore)
- ห้ามแก้ business logic ของ Core/FNB เพื่อให้ test ผ่าน — ถ้าพบ bug ให้รายงานพร้อมหลักฐานก่อน
- ห้ามเดา mapping ทางบัญชี/ภาษี

## ขั้นตอน (ระบุจุดทำตรง ๆ)
1. **Disposable DB**: `docker exec mbs-integration-pg createdb -U postgres mbs_intl_e2e_20261216`
2. **Apply draft SQL**: `psql -U postgres -d mbs_intl_e2e_20261216 < 00-PRODUCTS/Micro-Business-FNB/infra/intl-poc/003_intl_sync_control_plane_draft.sql`
   → ต้องได้ตาราง `intl_sync_branches`, `intl_sync_pull_queue` + index ตาม draft
3. **PKI local (ไม่เข้า git)**: สร้าง CA, server cert (CN=localhost), client cert ต่อ branch (CN=`<branch_id>`) ใน `infra/intl-sync-gateway/pki/`
4. **Seed branch credential** ใน `intl_sync_branches` ของ disposable DB:
   - `branch_id` = รหัสร้าน FNB ที่ใช้ทดสอบ · `company_id` = core company ที่ map
   - `certificate_fingerprint` = SHA-256 ของ client cert · `certificate_serial` = serial จริง
   - `token_current_hash` = `sha256(token)` (ห้ามเก็บ token plaintext ใน DB)
5. **Core dev** ชี้ disposable DB + env: `INTL_SYNC_HUB_ENABLED=true`, `INTL_SYNC_MTLS_GATEWAY_ENABLED=true`, gateway secret เดียวกัน (≥32 chars), (`INTL_SYNC_ALLOW_INSECURE_UPSTREAM=true` เฉพาะ local)
6. **Gateway**: รัน `node infra/intl-sync-gateway/server.mjs` ด้วย `TLS_CERT_FILE`, `TLS_KEY_FILE`, `CLIENT_CA_FILE`, `CLIENT_CRL_FILE`, `CORE_UPSTREAM_URL=http://127.0.0.1:<core-port>`, `INTL_SYNC_GATEWAY_SECRET`
7. **FNB agent** ชี้ disposable FNB DB (`fnb_test`): `INTL_SYNC_MTLS_ENABLED=true`, `CENTRAL_SYNC_URL=https://localhost:<gateway-port>`, `BRANCH_SYNC_TOKEN_FILE=/tmp/opencode/intl-poc/branch.token`, `SYNC_MTLS_{CERT,KEY,CA}_FILE`
8. **ทดสอบ HTTP เต็มเส้น** (เก็บ status จริงทุกเคส):
   - [ ] ไม่มี client cert → gateway ปฏิเสธ (เช่น 400/495)
   - [ ] client cert ที่ fingerprint ไม่ตรง DB → ปฏิเสธ
   - [ ] cert ถูก + token ถูก → `push` สำเร็จ (event เข้า inbox/projection)
   - [ ] `poll-queue` ได้ lease → ACK → `status=completed`, `last_acked_seq` ขยับ
   - [ ] `token/rotate` → ได้ token ใหม่ครั้งเดียว → `token/confirm` สำเร็จ → token เก่าใช้ไม่ได้ตามนโยบาย
   - [ ] `token/revoke` → branch ใช้ token ไม่ได้ทันที
   - [ ] replay event เดิม → ไม่สร้างซ้ำ (idempotent)

## Deliverables
- Evidence log: `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline-check-logs/intl-e2e-<timestamp>.md` (คำสั่ง + ผล + status code + query result; ไม่มี secret)
- อัปเดต `Developer-Team/dev-queue/STATUS-2026-12-14.md` (ผลจริง) + runbook INTL ถ้าคำสั่งเปลี่ยน
- รายงานสรุป: ผ่าน/ไม่ผ่าน/ข้อจำกัด

## Acceptance Criteria / DoD
- [ ] Draft SQL apply ได้บน disposable DB เท่านั้น (ยืนยันชื่อ DB ก่อนรันทุกครั้ง)
- [ ] mTLS เส้นเต็มทำงาน: cert ถูกผ่าน, cert ผิด/ไม่มีถูกปฏิเสธ
- [ ] pull-queue lease/ACK ทำงานตามจริง
- [ ] token rotate/confirm/revoke ทำงานตามจริง
- [ ] ไม่มี secret/cert/token ถูก commit
- [ ] ไม่มี production ถูกแตะ (ยืนยันด้วย env/URL ที่ใช้ทดสอบ)
- [ ] อัปเดตเอกสารที่เกี่ยวข้อง

## Risks / Notes
- `T-03` (offline pilot acceptance) **ยังคง NO EVIDENCE** หลังงานนี้ — งานนี้พิสูจน์แค่ transport/control-plane บน disposable ไม่ใช่ pilot หน้างาน (WAN cut/ไฟดับ/conflict/UX)
- Core บน Vercel ไม่สามารถ terminate mTLS เองได้ → gateway เป็นขอบเขต (มติ `gateway_mtls`)
- ถ้า gateway ต้องเปลี่ยนสถาปัตยกรรม (เช่น staging domain จริง) = ใหญ่และต้องอนุมัติ + อาจต้อง TOTP
- ข้อจำกัดจาก repo AGENTS: ธารปกติ read-only สำหรับโค้ด; รอบนี้ทำได้เฉพาะการรันทดสอบบน disposable ตามคำสั่งเจ้าของ ถ้าพบว่าต้องแก้โค้ดจริงให้รายงานกลับก่อน

## Review
- Reviewer: SubQ Savant (ตรวจหลักฐาน) + อัล (ถ้าเป็น security boundary ใหม่)
- Review result:
