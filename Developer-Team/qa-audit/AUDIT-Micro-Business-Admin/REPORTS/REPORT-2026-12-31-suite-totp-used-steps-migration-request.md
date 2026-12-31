# REPORT — Suite ขอ apply DB migration: `user_totp_used_steps` (TOTP one-time guard)

- วันที่: 2026-12-31
- จากโมดูล: Micro-Business-Suite
- ถึง: MBA (ผู้ดูแล DB/ข้อมูลกลาง)
- สถานะ: **รออนุมัติ + TOTP ก่อนแตะ DB**

## เหตุผล
- ปิด Blocker pentest: TOTP replay/race (same TOTP code/pending session ต้องสำเร็จได้ครั้งเดียว)
- โค้ด Suite แก้แล้วและ local harness retest PASS (`200:1/401:14`, replay 401) แต่ต้องมีตารางรองรับ one-time guard

## Migration ที่เสนอ (จากโค้ด Suite)
ไฟล์: `00-PRODUCTS/Micro-Business-Suite/migrations/add_user_totp_used_steps.sql`

```sql
CREATE TABLE IF NOT EXISTS user_totp_used_steps (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  step BIGINT NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, step)
);

CREATE INDEX IF NOT EXISTS idx_user_totp_used_steps_used_at
  ON user_totp_used_steps (used_at);
```

## ผลกระทบ
- เพิ่มตารางใหม่ + index (additive, ไม่แก้ตารางเดิม)
- โค้ด verify-login จะ fail-closed ถ้าตารางไม่มีใน env ที่รันโค้ดใหม่ (จึงต้อง apply migration ก่อน/พร้อม deploy โค้ด)
- ไม่แตะข้อมูลธุรกิจเดิม

## Env เป้าหมาย
- Local Docker/disposable test DB (`mbs-integration-pg` / `mbs_test` :54329): **apply แล้ว (idempotent) 2026-12-31** หลัง TOTP verify OK; harness retest 20/20 PASS
- DB ตาม `00-PRODUCTS/Micro-Business-Admin/.env` (พี่ฆังระบุเป้าหมาย Neon/Prod, 2026-12-31): **apply แล้ว (idempotent) หลัง TOTP verify OK** (`CREATE TABLE` / `CREATE INDEX`, RC=0) — ไม่เปิดเผย connection string

## Rollback (ถ้าจำเป็น)
- `DROP INDEX IF EXISTS idx_user_totp_used_steps_used_at; DROP TABLE IF EXISTS user_totp_used_steps;` (เฉพาะกรณีย้อนโค้ดกลับด้วย)
- ต้อง rollback โค้ด/DB ให้สอดคล้องกัน

## ข้อจำกัด/นโยบาย
- ห้ามแตะ Neon/Prod DB โดยไม่มีอนุมัติ+TOTP
- ห้าม UPDATE/DELETE `_prisma_migrations`
- ไม่ push/deploy โดย AI
