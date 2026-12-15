# INCIDENT 2026-12-10 — bootstrap migration รันบน Production DB

**สถานะ:** ✅ **ปิดได้ — ไม่พบข้อมูลสูญหาย** (ยืนยันด้วย Point-in-Time branch เทียบก่อน/หลัง)
**ระดับ:** 🟠 Near-miss (เกือบเป็น 🔴) — เขียนบน Production โดยไม่ได้รับอนุมัติ แต่ผลกระทบจริงเกือบเป็นศูนย์
**ผู้รายงาน:** ฌอน · **ตรวจซ้ำ:** 2026-12-10 ~17:00 (+07)
**วันเวลาเหตุ:** 2026-12-10 15:55:12 (+07) / 08:55:12Z

> **แก้คำรายงานรอบแรก:** ฉบับแรกเขียนว่า "ค่า Google Drive/OAuth ถูก wipe" — **ไม่ถูกต้อง** การตรวจ PITR ภายหลังพิสูจน์ว่า **ไม่เคยมี credential ใด ๆ อยู่ในระบบเลย** มีแค่ placeholder URL ตัวเดียวที่ถูกล้าง

---

## 1. ข้อเท็จจริงที่ยืนยันแล้ว

| # | หลักฐาน | ผล |
|---|---------|-----|
| 1 | `.env.local` → `DATABASE_URL` host | `ep-delicate-base-b31rx7ol-pooler...` = **Production** (ตรงกับ `AGENTS.md`) |
| 2 | Neon project / branch | `mbsuite` (`ancient-hat-36029518`) · branch เดียว `main` (`br-wispy-cherry-b3x1ylxv`) = **Vercel production branch** |
| 3 | `history_retention_seconds` | **21,600 (6 ชม.)** → PITR ย้อนได้ไม่เกิน 6 ชม. |
| 4 | `app_migrations` | มีแถวเดียว: `clear_legacy_google_oauth_credentials` applied `2026-12-10T08:55:12.794Z` — **ตารางนี้ไม่มีอยู่ก่อนเหตุ** (พิสูจน์จาก branch ย้อนหลัง) |
| 5 | ตัว migration ทำอะไร | `UPDATE company_settings SET google_client_id/secret/refresh_token/redirect_uri/account_email = NULL, google_drive_enabled = FALSE` |
| 6 | `branch.state_changed_at` | `08:55:10Z` = compute ตื่นขึ้นมาแล้วสคริปต์เชื่อมทันที |

## 2. Root cause

1. **`.env.local` ของเครื่อง dev ชี้ Production** — สคริปต์ที่โหลด dotenv จะเขียนลง Production ทันทีถ้าไม่ตั้ง `DATABASE_URL` เอง
2. **`scripts/bootstrap-init-db.mjs` ไม่มี production guard** — รัน 37 ไฟล์ SQL (ตัด `scripts/backup.sql` เมื่อเป็น DB ที่มีข้อมูล) รวมคำสั่ง `UPDATE`/`DELETE`/`ALTER`

## 3. ผลกระทบจริง (วัดด้วย PITR branch เทียบก่อน/หลัง)

สร้าง snapshot ณ `2026-12-10T08:50:00Z` → restore เป็น branch แยก (`pitr-pre-incident-0850`) แล้วเทียบเนื้อหาจริง:

| ตาราง | ก่อนเหตุ | หลังเหตุ | สรุป |
|---|---|---|---|
| `chart_of_accounts` | 36 แถว · md5 `36f6548b…` | 36 แถว · md5 `36f6548b…` | **เหมือนกันทุกไบต์** |
| `group_permissions` | 1 แถว · md5 `5d51d353…` | 1 แถว · md5 `5d51d353…` | **เหมือนกัน** |
| `groups` | 1 แถว · md5 `0071dcfe…` | 1 แถว · md5 `0071dcfe…` | **เหมือนกัน** |
| `companies` | 7 แถว · md5 `1c37dbb1…` | 7 แถว · md5 `1c37dbb1…` | **เหมือนกัน** |
| `users` (id+company_id) | 7 แถว · md5 `e2cdd56c…` | 7 แถว · md5 `e2cdd56c…` | **เหมือนกัน** |
| `invoices/payments` company_id NULL | 0 / 0 | 0 / 0 | **ไม่เปลี่ยน** |

**ผลข้างเคียง 2 จุด (จุดเดียวที่เปลี่ยนจริง):**

1. `company_settings.google_redirect_uri` ถูกตั้ง NULL 7 แถว — ค่าเดิมคือ `https://developers.google.com/oauthplayground` (**placeholder ของ Google เอง ไม่ใช่ credential**)
   - โค้ดจริงอ่าน `process.env.GOOGLE_REDIRECT_URI` (`app/api/google-drive/connect/route.ts:20`, `callback/route.ts:13,51`) **ไม่ได้ใช้คอลัมน์นี้** → ผลกระทบการทำงาน = **ศูนย์**
   - `google_client_id/secret/refresh_token/account_email` = **ไม่มีค่าเลยทั้งก่อนและหลัง** · `google_drive_enabled` = false อยู่แล้ว
2. `company_settings` เพิ่ม 1 แถว (id 13, company_id 14 "ร้านสี่แยกเภสัช") สร้างเวลา `08:55:14Z`
   - มาจาก `migrations/add_company_settings_tenant_scope.sql:49-54` ที่ backfill settings ให้ทุกบริษัทที่ยังไม่มี (ทำงานตามออกแบบ) — เป็นการเพิ่ม ไม่ใช่การทับ

## 4. ข้อสรุปเรื่องการกู้คืน

**ไม่ต้อง restore** — ไม่มีข้อมูลที่มีค่าถูกทำลาย การเขียน Production เพื่อคืน placeholder URL ไม่คุ้มความเสี่ยง

ถ้าต้องการ parity เป๊ะ (ไม่บังคับ, ต้องอนุมัติ + TOTP):
```sql
UPDATE company_settings
SET google_redirect_uri = 'https://developers.google.com/oauthplayground'
WHERE google_redirect_uri IS NULL AND id <> 13;
```

**ทรัพยากรที่สร้างไว้เป็นหลักฐาน:** snapshot `snap-fancy-lake-b3o7okeh` (หมดอายุอัตโนมัติ 2026-12-12) + branch `br-empty-sun-b3j2myuy` (ลบทิ้งได้ทุกเมื่อ — compute scale-to-zero)

## 5. มาตรการกันซ้ำ (ต้องทำจริง — ยังไม่ลงมือ)

1. **`TASK-SAFETY-001`** — production write guard + `pnpm db:target` + unit test (การ์ดเขียนไว้แล้ว)
2. **เปลี่ยน `.env.local` ให้ชี้ DB ที่ไม่ใช่ Production** (เจ้าของตัดสินใจ — งาน config)
3. กฎใน `docs/HANDOFF.md`: "รัน `pnpm db:target` ยืนยันก่อนสคริปต์ write ทุกครั้ง"
4. ห้ามรัน `bootstrap-init-db.mjs` บน DB ที่มีข้อมูลจริงโดยไม่มี `ALLOW_PROD_WRITE=1 CONFIRM_DB=<db>`

## 6. สิ่งที่ทำแล้ว / ยังไม่ทำ

- ✅ ตรวจ read-only + PITR branch, ลบไฟล์ probe ทั้งหมด, ไม่มี write ใด ๆ ลง `main`
- ✅ เทียบเนื้อหาตารางสำคัญด้วย md5 — ไม่พบการเปลี่ยนแปลง
- ❌ ยังไม่แก้ `.env.local` (เจ้าของ)
- ❌ ยังไม่เพิ่ม guard (รอเริ่ม `TASK-SAFETY-001`)
