# นโยบายและแผนช่องทางสนับสนุนลูกค้า (Support Channel Policy & Plan)

> อนุมัติทิศทางโดย: **พี่ฆัง · 2026-12-21**
> ผู้เขียน/ผู้ดูแล: ฌอน · สถานะ: **นโยบายมีผลทันทีในเรื่องทิศทาง** · การแตะ Production / env / deploy / credential ยังต้องผ่านคำสั่งเจ้าของ + TOTP ตามกฎ MBSuite
> ขอบเขต: MBSuite ทุกแอป — Core, 6 โมดูลธุรกิจ, MBA, MBSuite.Dev
> เอกสารนี้คือ **นโยบาย + แผน** ยังไม่ได้แก้โค้ดหรือตั้งค่าระบบใด ๆ

---

## 1. การตัดสินของเจ้าของ (ข้อมูลตั้งต้นที่ห้ามเปลี่ยนโดยลำพัง)

| ID | การตัดสิน | เหตุผล |
|---|---|---|
| D1 | แยก **ซัพพอร์ต** ออกจาก **ขาย** เต็มรูปแบบ | คนละวัตถุประสงค์ คนละจุดวัดผล อย่าให้ปุ่มเดียวทำสองงาน |
| D2 | **ฟอร์มในแอป → Support Inbox** เป็นช่องทางหลักของปัญหาการใช้งาน | แนบบริบท (ร้าน/โมดูล/เวอร์ชัน/หน้า) ได้อัตโนมัติ และมีสถานะสำเร็จให้ผู้ใช้เห็น |
| D3 | ใช้ **Discord** แทน LINE เป็นช่องทางฝ่ายขาย/คอมมูนิตี้ | แยกห้องได้ และทำบอทตอบ FAQ + คัดกรองงานก่อนส่งต่อมนุษย์ได้ |
| D4 | **ตัดเบอร์โทร/WhatsApp ทิ้ง** | ยังไม่มีคนรับประจำ → อย่าสร้างความคาดหวังผิด |
| D5 | อีเมล `grids@microtronic.biz` เก็บไว้เป็น **ทางรอง** | ต้องการแนบไฟล์เอง / ติดต่อตรงได้ แต่ไม่ใช่ทางเดียว |
| D6 | ทุกการส่งต้องมี **ข้อความสำเร็จ + เลขที่คำขอ** | `mailto:` เป็นแค่เปิดโปรแกรมภายนอก หน้าเว็บไม่มีทางรู้ว่าส่งจริงหรือไม่ |

**ลำดับความสำคัญของช่องทาง:** ฟอร์มในแอป (ซัพพอร์ต) > Discord (ขาย/FAQ/คัดกรอง) > อีเมล (รอง) > ไม่มีช่องทางโทร

---

## 2. ความเป็นจริงปัจจุบัน (ตรวจจากโค้ด/เอกสาร 2026-12-21 — ไม่เดา)

| รายการ | สถานะจริง | หลักฐาน |
|---|---|---|
| หน้า `/help` | มีครบ 8 แอป แสดง `mailto:grids@microtronic.biz` เป็นช่องทางเดียวที่มองเห็น · โค้ดยังอ่าน `SUPPORT_LINE_URL` / `SUPPORT_PHONE` แต่ยังไม่ตั้งค่าจึงไม่แสดง | `00-PRODUCTS/*/app/help/page.tsx` ทุกแอป |
| Support Inbox | **มีอยู่แล้ว**: `/admin/support` + `/api/support/threads*` + ตาราง `support_channels` / `support_threads` / `support_messages` / `support_events` + สิทธิ์ `support` (read/create/update) | `docs/SUPPORT_CHANNELS.md` · `migrations/add_support_tables.sql` · `.agents/tasks/support-inbox-ui/review.md` |
| ฟอร์มฝั่งโมดูล → Inbox | **ยังไม่มี** · schema เตรียม `provider = 'inapp'` ไว้แล้ว แต่ยังไม่มี endpoint รับส่งจากแอปที่ไม่มี session ร่วมกับ Core | `support_channels.provider` = `line\|discord\|inapp` |
| Discord | **มีแค่ incoming webhook 1 ตัวต่อโปรเจกต์ (7 ตัว)** = แจ้งทางเดียว · `supportsOutbound("discord")` คืน `false` → ยังตอบกลับใน Discord ไม่ได้ **ยังไม่มีบอท two-way** | `docs/SUPPORT_CHANNELS.md` §โมเดล/§Endpoint · `lib/support-outbound.ts:31` |
| LINE | เป็นช่องทาง two-way เดียวที่ต่อเข้า Inbox (`/api/support/line/webhook`) · signature/idempotency ผ่าน E2E 11/11 + inbox 14/14 เมื่อ 2026-11-12 | `docs/SUPPORT_CHANNELS.md` §E2E |
| งานค้างเดิม | ยังไม่มี user จริงผูก group `Support` · key rotation ยังไม่ทำ | `docs/SUPPORT_CHANNELS.md:192–195` |

> **ข้อสรุป:** ไม่ต้องสร้าง Inbox ใหม่ — ต้องสร้าง **ทางเข้า (ฟอร์ม + endpoint)** และ **บอท Discord** ให้เชื่อมเข้ากับของเดิม

---

## 3. โครงสร้างเป้าหมาย

```
ผู้ใช้ในแอป (8 แอป)
   └─ /help → [ส่งข้อความถึงทีมงาน] ──(provider=inapp)──┐
                                                        │
Discord (ขาย / FAQ / คัดกรอง)                            ├─► Support Inbox (Core /admin/support)
   ├─ บอทตอบ FAQ ทั่วไป                                  │    ├─ status: open|pending|closed
   ├─ บอทจัดหมวดขาย → หน้าราคา/สมัคร                     │    ├─ priority: low|normal|high|urgent
   ├─ บอทคัดกรองบั๊ก → สร้าง/ลิงก์ ticket ────────────────┘    └─ ตอบกลับ: แล้วแต่ provider ที่รองรับ
   └─ งาน urgent → ping คนในทีม (@Support)
อีเมล grids@microtronic.biz (รอง) ── ตอบเองโดยมนุษย์ / ตามนโยบายนี้ไม่ auto-create ticket
โทร / WhatsApp ── ❌ ไม่มี
```

**กฎเหล็ก:** เรื่องเฉพาะร้าน (ชื่อร้าน/รหัสร้าน/ข้อมูลลูกค้า/ยอดเงิน) **ห้ามโพสต์ในช่องสาธารณะของ Discord** — ใช้ private thread/DM ที่บอทผูก `company_id` ให้แล้วเท่านั้น ส่วนช่องสาธารณะเก็บได้แค่ FAQ/ราคา/ประกาศทั่วไป

---

## 4. Discord — ห้องและบทบาทบอท

### 4.1 โครงห้อง (เสนอ — รอเจ้าของสร้าง guild/channel จริง)

| หมวด | ห้อง | ใครใช้ | บอททำอะไร |
|---|---|---|---|
| สาธารณะ | `#อ่านก่อน` | ทุกคน | ปักกฎ: ห้ามส่งรหัส/ข้อมูลร้านในช่องสาธารณะ · ลิงก์ `/help` |
| สาธารณะ | `#ถาม-ราคา-แพ็กเกจ` | ผู้สนใจซื้อ | ตอบจากแหล่งราคาที่อนุมัติ (MISSING: ต้องชี้แหล่งความจริงราคาและแพ็กเกจก่อนเปิดบอท) |
| สาธารณะ | `#คำถามทั่วไป` | ทุกคน | ตอบ FAQ **ชุดเดียวกับหน้า `/help`** เท่านั้น |
| สาธารณะ | `#ช่วยเหลือ-ตามโมดูล` | แยก category ตาม `fnb/hotel/pharmacy/rental/retail/service/core` | ถ้าเป็นปัญหาเฉพาะร้าน → บอทสร้าง private thread + ลิงก์ ticket แทน |
| สาธารณะ | `#ประกาศ` | ทีมงาน | release note / maintenance (webhook เดิมจาก 7 โปรเจกต์ยิงเข้าที่นี่หรือช่องโมดูล) |
| ภายใน | `#triage-in` | เฉพาะทีม | งานที่บอทคัดกรองแล้ว พร้อม module/intent/ระดับความเร่งด่วน |
| ภายใน | `#escalate-urgent` | เฉพาะทีม | ping คนเมื่อเจอคำว่า ชำระเงิน / license / ข้อมูลหาย / เข้าไม่ได้ทั้งร้าน |

### 4.2 การทำงานของบอท (operator คัดกรอง)

1. รับข้อความ → จัดหมวด 3 แบบ: **ขาย** / **FAQ ทั่วไป** / **ปัญหาการใช้งาน**
2. **ขาย** → ตอบข้อมูลแพ็กเกจ + ลิงก์หน้าสมัคร/ต่ออายุ (ไม่สร้าง ticket)
3. **FAQ ทั่วไป** → ตอบจาก FAQ เดิมใน `/help` เท่านั้น · ถ้าตอบไม่ได้ให้ไปข้อ 4
4. **ปัญหาการใช้งาน** → ถามรหัสร้าน/โมดูล/เวอร์ชัน (หรือดึงจาก mapping) → เปิด private thread → สร้าง ticket ใน Inbox ด้วย `provider='discord'` → ตอบเลขที่คำขอกลับมา
5. ** urgent** (ชำระเงิน / license หมดอายุ / ข้อมูลหาย / ทุกคนเข้าไม่ได้) → สร้าง ticket `priority=urgent` + ping `@Support` ทันที
6. **ห้ามทำ:** ขอรหัสผ่าน / session token / bridge key · เดายอดเงินหรือสาเหตุ · ตอบแทนมนุษย์ในเรื่องข้อพิพาท/คืนเงิน

### 4.3 สิ่งที่ต้องเพิ่ม (ยังไม่มี)

- Discord application + bot token (เจ้าของเป็นคนสร้าง) · เก็บเป็น secret แบบเดียวกับ `SUPPORT_TOKEN_ENCRYPTION_KEY` (AES-256-GCM `enc:v1:`)
- two-way outbound: เปลี่ยน `supportsOutbound("discord")` ให้รองรับจริง + ต้องมี tests เหมือน LINE (signature/idempotency/delivery_status)
- mapping `discord user/channel → company_id` ใน `support_channels` (h้ามใช้ fallback แบบ "ส่งเข้า ALL companies" เพราะจะขัด tenant scope)
- webhook เดิม 7 ตัว **ใช้ต่อได้** สำหรับแจ้งเข้า Inbox/ช่องภายใน แต่ **ไม่ใช่** ตัวตอบกลับ (คนละสิ่งกับบอท)

---

## 5. ฟอร์มในแอป → Support Inbox (ช่องทางหลัก)

### 5.1 ที่อยู่และของที่แนบอัตโนมัติ

ปุ่มหลักใน `/help` ทุกแอป: **"ส่งข้อความถึงทีมงาน"** · กดแล้วฟอร์ม + ส่ง → ได้เลขที่คำขอทันที

| ฟิลด์ | แหล่งข้อมูล | แนบอัตโนมัติ? |
|---|---|---|
| `shopCode` | session / ข้อมูลร้านในแอปนั้น | ✅ |
| `module` / `productKey` | ค่าคงที่ของแอป (`core\|fnb\|hotel\|pharmacy\|rental\|retail\|service`) | ✅ |
| `appVersion` | build/version ของแอป (MISSING: ต้องตกลงแหล่งค่าก่อน implement) | ✅ |
| `route` | หน้าที่ผู้ใช้ค้างอยู่ | ✅ |
| `timestamp` + browser/OS ย่อ | client | ✅ |
| `email` / `subject` / `message` | ผู้ใช้กรอก (หรือ email จาก session ถ้ามี) | ❌ กรอก |
| ปลายทางฝ่ายซัพพอร์ต | Support Inbox (Core) | — |

**ห้ามแนบเด็ดขาด:** session token, bridge key, `SUPPORT_TOKEN_ENCRYPTION_KEY`, password, secret, ข้อมูลส่วนตัวของลูกค้าร้าน (PDPA), เนื้อหา DB เต็ม

### 5.2 ปลายทางและการแสดงผล

- เขียนเข้า Inbox ด้วย `provider='inapp'` (schema รองรับอยู่แล้ว) → ปรากฏใน `/admin/support` เหมือน thread อื่น
- **ข้อความสำเร็จ:** `ส่งข้อความแล้ว · เลขที่คำขอ #SUP-xxxxx · เราจะตอบกลับทางอีเมลที่คุณให้ไว้`
- **ข้อความล้มเหลว:** ต้องบอกตรงว่า "ยังส่งไม่สำเร็จ" + ให้ก็อปปี้ข้อความไปส่งอีเมลแทน — **ห้ามแจ้งสำเร็จปลอม**
- ปุ่ม ≥ 44×44px · ฟอนต์เนื้อหา 16px ตาม `mbsuite-ux-skill` · ตรวจคลิกจริง 320/390/768/1280px เก็บหลักฐานก่อนปิดงาน

### 5.3 ปัญหาที่ต้องตัดสินก่อน implement (MISSING)

- โมดูลไม่มี SSO ร่วมกับ Core → ต้องเลือกวิธียืนยันตัวตนสำหรับ endpoint ส่งฟอร์ม (เช่น bridge-style API key ต่อร้าน หรือ endpoint ที่เซ็นด้วย key ของร้าน) **ห้ามใช้ session ของ Core แท้เพราะไม่มี**
- `company_id` ของร้าน standalone ที่ยังไม่ link Core = `null` → ต้องตกลงว่าจะเก็บ ticket อย่างไรโดยไม่เดา company id (ดู `TEST-DATA-MASTER.md` ข้อ 17)

---

## 6. อีเมล / โทร / LINE

| ช่องทาง | นโยบาย | การดำเนินการ |
|---|---|---|
| `grids@microtronic.biz` | เก็บเป็นทางรอง แสดงใต้ปุ่มหลักด้วยข้อความ "หรือส่งอีเมลโดยตรง" | ยังเป็น `mailto:` ได้ แต่ **ต้องมีข้อความสำเร็จจากฟอร์มอยู่เหนือมัน** · อย่าเขียนว่า "ส่งแล้ว" หลังกด mailto |
| เบอร์โทร / WhatsApp / `SUPPORT_PHONE` | ❌ ตัดทิ้ง | ลบการแสดง `tel:` ออกจาก `/help` ทั้ง 8 แอป (ตอนนี้ยังไม่ตั้งค่า → ไม่โผล่ แต่ต้องลบโค้ดด้วย) |
| LINE ใน `/help` | ❌ ถอดออกจากหน้าเมื่อฟอร์มพร้อม | ลบ `SUPPORT_LINE_URL` จากการแสดงผล · **backend webhook ยังใช้ต่อได้จนกว่าบอท Discord จะเสร็จและ verify แล้วค่อยปิด** (การปิด/ลบ env ต้องคำสั่งเจ้าของ + TOTP) |

---

## 7. แผนเป็นเฟส (Phase plan)

| เฟส | งาน | เกณฑ์ผ่าน (ตรวจได้จริง) | ต้องอนุมัติ/TOTP |
|---|---|---|---|
| **0 — ตัดสิน** | เจ้าของตอบ 3 อย่าง: (ก) endpoint auth ของฟอร์ม (ข) guild/channel ของ Discord (ค) แหล่งราคาที่บอทจะตอบ | มีคำตอบบันทึกในเอกสารนี้ก่อนแตะโค้ด | — |
| **1 — ฟอร์ม + Inbox** | ทำ `/help` 8 แอป → endpoint `provider='inapp'` → success state + ticket id → ตรวจ UX จริง | 3 คลิกจาก `/help` ได้เลขที่คำขอ · ticket ใน `/admin/support` มี `shopCode/module/version/route` ครบ 100% · ไม่มี secret ในข้อความ · คลิกผ่าน 320/390/768/1280 พร้อมภาพหลักฐาน | deploy + env = ต้อง |
| **2 — บอท Discord** | สร้าง bot two-way · แยกห้อง · FAQ + จัดหมวด + สร้าง ticket + urgent ping · ทดสอบใน guild ทดสอบก่อน | FAQ ตอบโดยไม่สร้าง ticket ซ้ำ → ผ่าน · ปัญหาเฉพาะร้านไม่โผล่ใน public channel → ผ่าน · ticket `provider='discord'` มี `company_id` ถูกต้อง → ผ่าน · `supportsOutbound('discord') === true` + tests ผ่าน | bot token/env + guild prod = ต้อง |
| **3 — ถอดของเก่า** | ถอด LINE ออกจาก `/help` · ปิด LINE webhook หลัง Discord ใช้งานจริง · seed user เข้ากลุ่ม `Support` · key rotation | `/help` ไม่มี LINE/โทร · inbox มีคนรับจริง · rotation บันทึกใน `SUPPORT_CHANNELS.md` | ปิด webhook/ env / deploy = ต้อง |
| **4 — วัดผล** | ดู ticket 2 สัปดาห์แรก แยกนับ support vs sales | report แยก 2 หมวดห้ามรวม · ปรับ FAQ ตามคำถามซ้ำ | — |

> ลำดับห้ามสลับ: **ห้ามปิด LINE ก่อนบอท Discord ผ่าน verify** และ **ห้ามเปิดบอทก่อนมีฟอร์ม/Inbox รับเรื่องจริง**

---

## 8. ความเสี่ยง / สิ่งที่ยัง MISSING

| รายการ | ระดับ | รายละเอียด |
|---|---|---|
| tenant leak ใน Discord | 🔴 | ช่องสาธารณะผสมหลายร้าน → ห้ามใส่ข้อมูลเฉพาะร้าน ต้อง private thread + map `company_id` |
| endpoint auth ของฟอร์ม | 🔴 | โมดูลไม่มี Core session → ยังไม่มีวิธีส่งเข้า Inbox อย่างปลอดภัย (ข้อ 5.3) |
| `appVersion` | 🟠 | ยังไม่มีแหล่งค่ากลาง ต้องตกลงก่อนแนบ |
| แหล่งราคาของบอทขาย | 🟠 | ยังไม่ชี้แหล่งความจริง → บอทห้ามแต่งราคา (เอกสารราคาที่มีคือ plan ยังไม่ใช่แหล่งตอบลูกค้า) |
| PDPA / retention | 🟠 | ข้อความลูกค้าเป็น personal data — ยังไม่มีนโยบายเก็บกี่วัน (ค้างตั้งแต่ 2026-11-12) |
| Support group ไม่มีคน | 🟠 | ticket จะเข้า inbox แต่ไม่มีมนุษย์รับ → ต้อง seed user จริงก่อน Phase 3 |
| key rotation | 🟠 | ค้างตั้งแต่ 2026-11-12 (owner-side) |
| `grids@microtronic.biz` | 🟢 | ยังไม่มีข้อความ "สำเร็จ" เพราะ `mailto:` ไม่มีสถานะ — แก้ด้วยฟอร์มตาม D6 |

**MISSING (ต้องได้ก่อนลงมือ):** Discord guild/channel id · bot token + วิธีเก็บ secret · แหล่ง `appVersion` · แหล่งราคาที่อนุมัติ · วิธี auth endpoint · คนรับ group `Support` · SLA ตอบกลับ · retention วัน

---

## 9. เอกสารอ้างอิง

- `00-PRODUCTS/Micro-Business-Suite/docs/SUPPORT_CHANNELS.md` — **status/implementation record เดิม** (2026-11-12) ใช้ดูรายละเอียด LINE/Discord webhook, migration, E2E · **นโยบายนี้เหนือกว่าเฉพาะเรื่องทิศทางช่องทาง** ไม่ได้ลบข้อมูลเดิม
- `00-PRODUCTS/Micro-Business-Suite/lib/support-outbound.ts` — กฎ outbound ปัจจุบัน (`supportsOutbound('discord') = false`)
- `00-PRODUCTS/Micro-Business-Suite/migrations/add_support_tables.sql` — `provider = line|discord|inapp`
- `mbsuite-ux-skill` — ฟอนต์/sidebar/touch target/วิธีตรวจ UX จริง
- `TEST-DATA-MASTER.md` ข้อ 17 — mapping ร้านกับ `company_id` (ห้ามเดา standalone)

## 10. ประวัติการเปลี่ยนแปลง

| วันที่ | ผู้ทำ | รายการ |
|---|---|---|
| 2026-12-21 | ฌอน | จัดทำนโยบายตามคำตัดสินพี่ฆัง: ฟอร์ม→Inbox หลัก · Discord แทน LINE พร้อมบอทคัดกรอง · ตัดโทร/WhatsApp · อีเมลเป็นทางรองพร้อมข้อความสำเร็จ |
