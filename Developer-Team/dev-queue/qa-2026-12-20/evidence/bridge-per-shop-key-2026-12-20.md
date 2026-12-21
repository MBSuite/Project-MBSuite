# Bridge key ต่อร้าน (ไม่ใช่ env) — E2E 2026-12-20

ผู้ทำ: SubQ Savant (opencode) · เจ้าของ: พี่ฆัง
Decision: `Developer-Team/dev-queue/BRIDGE-PER-SHOP-KEY-DECISION-2026-12-20.md`

## สิ่งที่สร้าง

### Core (`Micro-Business-Suite`)
- `migrations/add_bridge_credentials.sql` → ตาราง `bridge_credentials` (company_id, key_hash sha256 unique, label, created_by, revoked_at) + register ใน bootstrap runner
- `lib/bridge-credentials.ts` → hash/generate/resolve จาก Bearer, issue/list/revoke แบบ scope ตาม company
- `app/api/bridge/credentials/route.ts` (GET/POST) และ `[id]/route.ts` (DELETE) — admin เท่านั้น, plaintext แสดงครั้งเดียว
- `/admin/bridge-link-management` → การ์ดออกคีย์/รายการคีย์/ยกเลิก
- `app/api/bridge/{sync,link/claim,link/status,link/revoke}` → รับคีย์ต่อบริษัทก่อน env token เดิม; claim ตรวจว่าคีย์เป็นของบริษัทเจ้าของรหัส
- `.env.example` + `docs/DECISIONS.md` อัปเดต

### Service (`Micro-Business-Service`)
- `prisma/schema.prisma` `Shop.bridgeKeyEnc` + migration `mbs_service_add_bridge_key`
- `lib/bridge-credential.mjs` → AES-256-GCM (scrypt จาก SESSION_SECRET, salt/iv ต่อ record) + test 5 เคส
- `lib/bridge-key.ts` → อ่าน/ถอดคีย์ของร้าน
- `app/api/core-link/credential/route.ts` → GET (has_key), POST (บันทึก), DELETE (ลบ)
- `/staff/settings` แท็บ "เชื่อมต่อ Core" → ช่องกรอกคีย์ (password), บันทึก/ลบ, แสดงสถานะ
- `lib/bridge-sync.ts` / `lib/core-link.ts` → ใช้คีย์ของร้านก่อน; env token เป็น legacy
- README / AGENTS / `.env.example` ปรับถ้อยคำตาม decision

## ผลทดสอบ (local, disposable DB)

- Service unit: `pnpm test` → 19/19 pass (เดิม 14 + crypto 5)
- Core `pnpm typecheck` ผ่าน · Service `pnpm typecheck` ผ่าน · Service lint 0 error
- E2E (Core รันโดย **ไม่มี** `MBS_BRIDGE_TOKEN` เลย เพื่อพิสูจน์ว่าใช้คีย์จาก DB):
  1. ร้าน `1` กรอกคีย์ในหน้า settings จริง → "มีคีย์เชื่อมต่ออยู่"
  2. สร้างสัญญา ฿880 → กดชำระ → "ส่งข้อมูลบัญชีให้ Core แล้ว"
  3. outbox success · Core `bridge_sync_log` success `INV005` ฿880 · invoice paid · payment/journal ครบ
- Isolation:
  - คีย์ของ company 1 แต่ body `company_id: 2` → **403** (`company_id does not match bridge key`)
  - คีย์ปลอม → **401**
  - revoke คีย์แล้วยิงซ้ำ → **401**
- คีย์ไม่เคยถูกส่งกลับหลังบันทึก (GET คืนแค่ `has_key`)

## ยังไม่ทำ

- migrate ตาราง `bridge_credentials` / คอลัมน์ `bridge_key_enc` บน production (ต้องอนุมัติแยก)
- โมดูลอื่น (Pharmacy/Rental/Hotel/Retail/FNB) ยังใช้ env token แบบ legacy
- ยังไม่มีหน้าให้เจ้าของกิจการออกคีย์ให้ "สาขา" แยกจากบริษัท (ตอนนี้คือต่อ company)

## Deployed verification (2026-12-20, production Neon) 

- สร้าง 7 ร้านผ่าน UI จริงของ deployed Service: 4 ร้านลูกข่าย + 3 ร้าน standalone (standalone ไม่มีคีย์)
- ออกคีย์แยกบริษัท 1 และ 2 จากหน้า admin ของ Core (คีย์ต่างกัน)
- ผูกผ่าน UI สำเร็จ: RS5KYYE→company 1, R8JUC3U→company 2
- Cross-company (deployed): คีย์ บ.1 + body บ.2 → **403**; คีย์ บ.2 + body บ.1 → **403**; ไม่มีคีย์/คีย์ปลอม → **401**
- ลงบัญชีแยกบริษัท: บ.1 → INV006, บ.2 → INV001 (เลขรันแยกกัน ไม่ชน)
- บั๊กที่เจอจากการทดสอบนี้:
  1. `uq_module_links_active_company` + check ใน claim ห้ามบริษัทเดียวมีหลายสาขา → ลบ index บน production และแก้ code (`cf8413c`, ยังรอ deploy)
  2. `invoices.invoice_number` unique ทั้งระบบ → drop global unique, เพิ่ม unique `(company_id, invoice_number)` บน production (`36eaa35`) เพราะบริษัท 2 สร้าง invoice ไม่ได้เลย
- ยังค้าง: ผูกอีก 2 ร้านกาแฟหลัง deploy `cf8413c`

## ปิดผล deployed (2026-12-20 ดึก)

- 4 ร้านลูกข่ายผูกสำเร็จ (2 ร้านต่อบริษัท): RS5KYYE, R2XTFTZ → บริษัท 1 · R8JUC3U, RBSC562 → บริษัท 2 · 3 ร้าน standalone ไม่ผูก/ไม่มีคีย์
- ระหว่างทางพบ 3 ข้อจำกัดที่ขัดกับโมเดล "ไม่จำกัดสาขา" และแก้แล้ว:
  1. `uq_module_links_active_company` (Core) → drop บน production
  2. check ใน `claimLinkCode` (Core) → ลบ (`cf8413c`)
  3. `mbs_service_shops.core_company_id` unique (Service) → drop index บน production (`1127a6c`, `a71bcae`)
- กันคีย์ข้ามบริษัทตอนบันทึก: ร้านที่ผูก บ.1 เอา key ของ บ.2 มากรอก → **400 "คีย์นี้ไม่ได้เป็นของบริษัทที่ร้านนี้เชื่อมอยู่"** (`cde5807`); key ของ บ.1 → 200
- ลงบัญชีแยกบริษัท: บ.1 `INV006` · บ.2 `INV001` (คนละ sequence ไม่ชนกันหลัง `36eaa35`)

## ปิดรายการ token env legacy (2026-12-21)
- ตรวจร้าน RARZPSC (company 14): user 1, orders 0, outbox 0, module_links 0, bridge_sync_log 0 → ไม่มีข้อมูลกำลังส่งผ่าน token
- ลบ `MBS_BRIDGE_TOKEN` ออกจาก Vercel Production ของ Rental, Hotel, Pharmacy (TOTP ยืนยัน) และ redeploy ครบ 3 แอป
- ตอนนี้ทุกโมดูล (Service, FNB, Retail, Rental, Hotel, Pharmacy) ไม่มี token ร่วมเหลือ ใช้คีย์ต่อร้านจาก DB เท่านั้น
