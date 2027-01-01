# OWASP A09/A10 Evidence (starter, 2026-12-31)

สถานะ: **Partial evidence / เริ่มบันทึกแล้ว (ยังไม่ครบทุกโมดูล)**

## A09 — Logging & Alerting
### หลักฐานที่มี
- MBA `lib/audit-log.ts`: บันทึก audit ลง `mba_audit_log` (actor/action/target/status/details) มี `redactSecrets()` และตัดความยาว field
- Policy/โค้ดปัจจุบัน: **fail-closed เฉพาะ action วิกฤต** (`critical: true`) — license create/renew/revoke, admin user create/update/delete, security enroll/step-up, console alerts test (MBA commit `175fcd7`)
- DB check (read-only, MBA env): `mba_audit_log` มีอยู่จริง (7 columns, 77 rows)
- Alert path: มีโครง console/Telegram/alert code ใน MBA (ตาม OWARP handoff เดิม) แต่ยังไม่ยืนยัน “ส่งถึงจริง” รอบนี้

### ยังขาด
- ตัวอย่าง log redacted จาก runtime จริงต่อโมดูล
- หลักฐาน alert ส่งถึงจริง (Discord/LINE/Telegram/email ตามที่ใช้งาน)
- Audit coverage ต่อ action สำคัญของโมดูลอื่น (FNB/Retail/Service/Rental/Hotel/Pharmacy/Suite)

## A10 — Error handling / Exceptional conditions
### หลักฐานที่มี
- Suite integration harness: 20/20 PASS (local) รวม unauth 401, cross-company 404/not disclosed, TOTP replay/race handling
- 6 โมดูล unauth smoke: endpoint ที่ไม่มี session คืน 401/404/405 ตามกรณี; ไม่พบ response ที่คืนข้อมูลธุรกิจ
- Authenticated tenant-isolation smoke 6 โมดูล: cross-company delete คืน 404 ไม่ leak record
- FNB orders endpoint: ไม่มี tableId คืน 400 (ไม่ leak ข้อมูล) — ข้อสังเกต defense-in-depth

### ยังขาด
- Negative tests ครบทุกโมดูล: malformed JSON, oversized payload, invalid enum/id, SQLi/XSS payload samples
- ยืนยัน response error ไม่มี stack/SQL/secret ใน production/staging ทุกโมดูล
- Timeout/retry/idempotency boundary tests เต็มระบบ (นอกเหนือ bridge idempotency ที่ทดสอบแล้ว)

## Next actions
- เก็บตัวอย่าง response 400/401/403/404/429/500 แบบไม่ leak (local) ต่อโมดูล
- เก็บตัวอย่าง audit log rows (redacted) สำหรับ action วิกฤตหลัง deploy/ทดสอบ
- ทดสอบ alert ถึงจริง 1 ครั้ง (owner-controlled)
