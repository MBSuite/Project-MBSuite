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
| D2 | **ฟอร์มในแอป → Support Inbox** เป็นช่องทางหลักสำหรับปัญหาการใช้งานที่ต้องติดตามสถานะ/แนบบริบท (ร้าน/โมดูล/เวอร์ชัน/หน้า) | แนบบริบทได้อัตโนมัติ มีเลขที่คำขอและสถานะสำเร็จให้ผู้ใช้เห็น |
| D3 | **Discord เป็นช่องทาง Support/Help** (ถามตอบ/ช่วยเหลือการใช้งาน/คอมมูนิตี้) — แยกห้องได้ มีบอทช่วยตอบ FAQ และคัดกรองก่อนส่งต่อคน | ผู้ใช้ขอความช่วยเหลือได้รวดเร็ว ทีมงานเห็นบริบท/จัดคิวได้; แยกออกจากฝ่ายขายชัดเจน |
| D3b | **LINE OA = ฝ่ายขาย (Sales) เท่านั้น** — ฝ่ายขายตอบเอง วาง CTA/ลิงก์ LINE OA บน **MBSuite.Dev** (เว็บการตลาด) | ลูกค้าใหม่/สอบถามแพ็กเกจคุ้น LINE; ไม่ปนกับ support |
| D4 | **ตัดเบอร์โทร/WhatsApp ทิ้ง** | ยังไม่มีคนรับประจำ → อย่าสร้างความคาดหวังผิด |
| D5 | อีเมล `grids@microtronic.biz` เก็บไว้เป็น **ทางรอง** | ต้องการแนบไฟล์เอง / ติดต่อตรงได้ แต่ไม่ใช่ทางเดียว |
| D6 | ทุกการส่งต้องมี **ข้อความสำเร็จ + เลขที่คำขอ** | `mailto:` เป็นแค่เปิดโปรแกรมภายนอก หน้าเว็บไม่มีทางรู้ว่าส่งจริงหรือไม่ |

**ลำดับความสำคัญของช่องทาง:** ฟอร์มในแอป (ticket ซัพพอร์ตที่ติดตามได้) + Discord (support/help ชุมชน) > อีเมล (รอง) > LINE OA บน MBSuite.Dev (ฝ่ายขาย/ก่อนซื้อเท่านั้น) > ไม่มีช่องทางโทร

---

## 2. ความเป็นจริงปัจจุบัน (ตรวจจากโค้ด/เอกสาร 2026-12-21 — ไม่เดา)

| รายการ | สถานะจริง | หลักฐาน |
|---|---|---|
| หน้า `/help` | มีครบ 8 แอป แสดง `mailto:grids@microtronic.biz` เป็นช่องทางเดียวที่มองเห็น · โค้ดยังอ่าน `SUPPORT_LINE_URL` / `SUPPORT_PHONE` แต่ยังไม่ตั้งค่าจึงไม่แสดง | `00-PRODUCTS/*/app/help/page.tsx` ทุกแอป |
| Support Inbox | **มีอยู่แล้ว**: `/admin/support` + `/api/support/threads*` + ตาราง `support_channels` / `support_threads` / `support_messages` / `support_events` + สิทธิ์ `support` (read/create/update) | `docs/SUPPORT_CHANNELS.md` · `migrations/add_support_tables.sql` · `.agents/tasks/support-inbox-ui/review.md` |
| ฟอร์มฝั่งโมดูล → Inbox | **ยังไม่มี** · schema เตรียม `provider = 'inapp'` ไว้แล้ว แต่ยังไม่มี endpoint รับส่งจากแอปที่ไม่มี session ร่วมกับ Core | `support_channels.provider` = `line\|discord\|inapp` |
| Discord | **มีแค่ incoming webhook 1 ตัวต่อโปรเจกต์ (7 ตัว)** = แจ้งทางเดียวภายใน · `supportsOutbound("discord")` คืน `false` → ยังตอบกลับใน Discord ไม่ได้ **ยังไม่มีบอท two-way / ไม่มี server ชุมชนที่ประกาศเป็นช่อง support** (มีแค่โครงสร้างภายใน) | `docs/SUPPORT_CHANNELS.md` §โมเดล/§Endpoint · `lib/support-outbound.ts:31` |
| LINE | เป็นช่องทาง two-way เดียวที่ต่อเข้า Inbox (`/api/support/line/webhook`) ในโค้ดปัจจุบัน · แต่ตามทิศทางใหม่ **LINE OA ใช้เป็นฝ่ายขาย** (ไม่ใช่ช่องซัพพอร์ตในแอป) — การต่อ LINE เข้าระบบซัพพอร์ตต้องไม่ขัดนโยบายนี้ | `docs/SUPPORT_CHANNELS.md` §E2E |
| งานค้างเดิม | ยังไม่มี user จริงผูก group `Support` · key rotation ยังไม่ทำ | `docs/SUPPORT_CHANNELS.md:192–195` |

> **ข้อสรุป:** ไม่ต้องสร้าง Inbox ใหม่ — ต้องสร้าง **ทางเข้า (ฟอร์ม + endpoint)** สำหรับซัพพอร์ตในแอป และตั้ง **Discord เป็นช่อง support/help** (server + บอทคัดกรอง) พร้อมวาง **LINE OA CTA บน MBSuite.Dev** สำหรับฝ่ายขาย

---

## 3. โครงสร้างเป้าหมาย

```
ลูกค้าใหม่ / ผู้สนใจซื้อ (เว็บการตลาด)
   └─ MBSuite.Dev → CTA "แชท LINE OA ฝ่ายขาย" ──► LINE OA (ฝ่ายขายตอบเอง)
                                                   ├─ ถามราคา/แพ็กเกจ/ใบเสนอราคา
                                                   └─ นัดเดโม/ส่งข้อมูลสมัคร

ผู้ใช้ที่ต้องการความช่วยเหลือ (Support/Help)
   ├─ Discord (support/help) ──► บอทคัดกรอง/ตอบ FAQ ──┬─► ตอบได้ → จบ
   │   (ถามตอบ ชุมชน คัดกรอง)                         └─► ต้องติดตาม → สร้าง ticket (provider=discord)
   │                                                        └─► Support Inbox (Core /admin/support)
   └─ /help ในแอป → [ส่งข้อความถึงทีมงาน] ──(provider=inapp)──► Support Inbox (Core /admin/support)
                                                                  ├─ แนบร้าน/โมดูล/เวอร์ชัน/หน้า อัตโนมัติ
                                                                  ├─ status: open|pending|closed
                                                                  └─ ตอบกลับผ่าน inbox

อีเมล grids@microtronic.biz (รอง) ── ตอบเองโดยมนุษย์ / ไม่ auto-create ticket
โทร / WhatsApp ── ❌ ไม่มี
```

**กฎเหล็ก:**
- **Discord = Support/Help** (ช่วยเหลือการใช้งาน/FAQ/คอมมูนิตี้) — ไม่ใช้ขายแพ็กเกจ
- **LINE OA = ฝ่ายขายเท่านั้น** (ถามราคา/ซื้อ/ต่ออายุ/เดโม) — ถ้าลูกค้าคุยเรื่องบั๊กการใช้งาน ให้ส่งลิงก์ `/help` ในแอปหรือช่อง Discord support กลับมา
- **ห้าม**ขอรหัสผ่าน/session token/bridge key ในทุกช่องทาง
- เรื่องเฉพาะร้าน (ชื่อร้าน/รหัสร้าน/ข้อมูลลูกค้า/ยอดเงิน) **ห้าม**โพสต์ในช่อง Discord สาธารณะ — ใช้ private thread/ticket ที่ผูกบริบทร้านแล้วเท่านั้น

---

## 4. Discord — ช่องทาง Support/Help

### 4.1 เป้าหมาย

- Discord เป็นช่อง **support/help** หลักสำหรับถามตอบและช่วยเหลือการใช้งาน (ไม่ใช่ฝ่ายขาย)
- แยกห้องตามหัวข้อ/โมดูลได้ และมีบอทช่วยตอบคำถามง่าย ๆ + คัดกรองก่อนส่งต่อคน

### 4.2 โครงห้อง (เสนอ — รอเจ้าของสร้าง guild/channel จริง)

| หมวด | ห้อง | ใช้ทำอะไร | บอททำอะไร |
|---|---|---|---|
| สาธารณะ | `#อ่านก่อน` | กฎการใช้งาน/ลิงก์ `/help`/นโยบายความเป็นส่วนตัว | ปักกฎ: ห้ามส่งรหัส/ข้อมูลร้านในช่องสาธารณะ |
| สาธารณะ | `#ประกาศ` | release note / maintenance | แจ้งเตือน (webhook ภายในที่มีอยู่ใช้ต่อได้) |
| สาธารณะ | `#ถามตอบ-ทั่วไป` | FAQ/วิธีใช้งานทั่วไป | ตอบจาก FAQ ที่อนุมัติ; ถ้าเป็นเคสเฉพาะร้านให้พาไปเปิด ticket |
| สาธารณะ | `#help-fnb` `#help-hotel` `#help-pharmacy` `#help-rental` `#help-retail` `#help-service` `#help-core` | คำถามแยกตามโมดูล | คัดกรอง/ติด tag โมดูล |
| ภายใน | `#triage-in` | ทีมงานรับเรื่อง | รวมเคสที่บอทส่งต่อ + ลิงก์ ticket |
| ภายใน | `#escalate-urgent` | เคสเร่งด่วน | ping เมื่อเจอ ชำระเงิน/license/ข้อมูลหาย/เข้าไม่ได้ทั้งร้าน |

### 4.3 การทำงานของบอท (operator คัดกรอง)

1. รับข้อความ → จัดหมวด: **FAQ ทั่วไป** / **ปัญหาการใช้งาน (ต้องติดตาม)** / **เรื่องขาย** / **urgent**
2. **FAQ ทั่วไป** → ตอบจาก FAQ ที่อนุมัติ (ชุดเดียวกับ `/help`) เท่านั้น
3. **ปัญหาการใช้งาน** → ขอข้อมูลขั้นต่ำ (โมดูล/อาการ/รหัสร้าน) → เปิด private thread หรือสร้าง ticket `provider='discord'` ใน Inbox → ตอบเลขที่คำขอ
4. **เรื่องขาย/ราคา** → ส่งลิงก์ LINE OA ฝ่ายขาย (ไม่ตอบราคาเอง ไม่สร้าง ticket support)
5. **urgent** (ชำระเงิน/license/ข้อมูลหาย/เข้าไม่ได้ทั้งร้าน) → ticket `priority=urgent` + ping ทีม
6. **ห้ามทำ:** ขอรหัสผ่าน/token/bridge key · เดาสาเหตุจากข้อมูลไม่พอ · รับข้อมูลลูกค้าร้านในช่องสาธารณะ

### 4.4 ความเป็นจริงทางเทคนิค (ต้องทำเพิ่มก่อนใช้จริง)

- โค้ดปัจจุบันรองรับ Discord แค่ **incoming webhook แจ้งเตือนทางเดียว** (`supportsOutbound("discord") == false`) — ยังตอบกลับ/รับคำสั่งใน Discord ไม่ได้
- ต้องมี Discord application + bot token + guild/channel จริง + mapping `company_id` (ถ้าสร้าง ticket) และต้องเพิ่ม outbound/handler + tests (signature/idempotency/delivery_status) ก่อนเปิดใช้
- ระหว่างยังไม่พร้อม: ให้ใช้ฟอร์มในแอป + อีเมลเป็นทาง support ที่ใช้งานได้จริง

## 5. ฟอร์มในแอป → Support Inbox (ช่องทางหลักสำหรับ ticket ที่ติดตามได้)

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
| LINE OA (ฝ่ายขาย) | ✅ ช่องทางขายหลักบน MBSuite.Dev | วางปุ่ม/QR/ลิงก์ LINE OA บน MBSuite.Dev · ตั้ง Rich Menu ใน LINE OA Manager/Console · ไม่ใส่ LINE เป็นช่องทางซัพพอร์ตใน `/help` |
| Discord (support/help) | ✅ ช่องทาง support/help | ตั้ง guild/channel ตามข้อ 4 · ระหว่างบอทยังไม่พร้อมให้ชี้ผู้ใช้ไปฟอร์มในแอป/อีเมล; เมื่อบอทพร้อมค่อยเปิดเป็นทางหลักร่วมกับฟอร์ม |

---

## 7. แผนเป็นเฟส (Phase plan)

| เฟส | งาน | เกณฑ์ผ่าน (ตรวจได้จริง) | ต้องอนุมัติ/TOTP |
|---|---|---|---|
| **0 — ตัดสิน** | เจ้าของตอบ: (ก) endpoint auth ของฟอร์ม in-app (ข) Discord guild/channel + bot token/owner (ค) LINE OA URL/Rich Menu สำหรับฝ่ายขาย (ง) ใครรับ support/sales (จ) แหล่งราคาที่อนุมัติ | มีคำตอบบันทึกในเอกสารนี้ก่อนแตะโค้ด | — |
| **1 — ฟอร์ม + Inbox (ซัพพอร์ตแอป)** | ทำ `/help` 8 แอป → endpoint `provider='inapp'` → success state + ticket id → ตรวจ UX จริง | 3 คลิกจาก `/help` ได้เลขที่คำขอ · ticket ใน `/admin/support` มี `shopCode/module/version/route` ครบ 100% · ไม่มี secret ในข้อความ · คลิกผ่าน 320/390/768/1280 พร้อมภาพหลักฐาน | deploy + env = ต้อง |
| **2 — Discord support/help** | สร้าง guild/channel ตามข้อ 4 · บอทตอบ FAQ + คัดกรอง + สร้าง ticket `provider='discord'` · urgent ping | FAQ ไม่สร้าง ticket ซ้ำ · เคสเฉพาะร้านไม่หลุดช่องสาธารณะ · ticket มีบริบทครบ · `supportsOutbound`/handler มี tests | bot token/env + deploy = ต้อง |
| **3 — LINE OA ฝ่ายขาย (MBSuite.Dev)** | วาง CTA/QR LINE OA บน MBSuite.Dev + Rich Menu/ข้อความต้อนรับแยกขายจากซัพพอร์ต | คลิกจาก MBSuite.Dev ไป LINE OA ได้จริง · Rich Menu ชี้ “ซื้อ/ราคา” และ “ปัญหาการใช้งาน → /help หรือ Discord support” · ตรวจ UI 320/390/768/1280 | deploy เว็บ = ต้อง (ตั้งค่า LINE OA Console ทำได้) |
| **4 — เก็บกวาด/วัดผล** | ตัด `tel:`/LINE ออกจาก `/help` แอป · seed user group `Support` · key rotation · ดูสัดส่วน ticket 2 สัปดาห์แยก support/sales | `/help` ไม่มี LINE/โทร · inbox มีคนรับจริง · report แยกหมวด | env/deploy = ต้อง |

> ลำดับ: ทำ **เฟส 1 (ฟอร์ม)** ให้ใช้งานได้ก่อน เพราะ Discord bot ยังไม่มีในโค้ด (ปัจจุบัน webhook อย่างเดียว) · เฟส 3 (LINE OA sales บนเว็บ) ทำคู่ขนานได้เพราะไม่แตะ backend

---

## 8. ความเสี่ยง / สิ่งที่ยัง MISSING

| รายการ | ระดับ | รายละเอียด |
|---|---|---|
| tenant leak ใน Discord สาธารณะ | 🔴 | ห้ามโพสต์ข้อมูลเฉพาะร้าน (รหัสร้าน/ยอด/ลูกค้า) ในช่องสาธารณะ; เคสเฉพาะร้านต้องไป private thread/ticket ที่ map `company_id` |
| endpoint auth ของฟอร์ม | 🔴 | โมดูลไม่มี Core session → ยังไม่มีวิธีส่งเข้า Inbox อย่างปลอดภัย (ข้อ 5.3) |
| Discord ยังไม่มี bot two-way | 🔴 | โค้ดปัจจุบันมีแค่ webhook แจ้งเตือน (`supportsOutbound` ยัง false) → ใช้เป็น support channel จริงต้องมี bot/handler/tests ก่อน |
| `appVersion` | 🟠 | ยังไม่มีแหล่งค่ากลาง ต้องตกลงก่อนแนบ |
| แหล่งราคาของฝ่ายขาย | 🟠 | ยังไม่ชี้แหล่งความจริงราคา/แพ็กเกจสำหรับ Rich Menu และข้อความตอบลูกค้า → ฝ่ายขายต้องใช้แหล่งที่เจ้าของอนุมัติเท่านั้น ห้ามแต่งราคา |
| PDPA / retention | 🟠 | ข้อความลูกค้าเป็น personal data — ยังไม่มีนโยบายเก็บกี่วัน (ค้างตั้งแต่ 2026-11-12) |
| Support group ไม่มีคน | 🟠 | ticket จะเข้า inbox แต่ไม่มีมนุษย์รับ → ต้อง seed user จริงก่อนเปิดใช้งานจริง |
| key rotation | 🟠 | ค้างตั้งแต่ 2026-11-12 (owner-side) |
| `grids@microtronic.biz` | 🟢 | ยังไม่มีข้อความ "สำเร็จ" เพราะ `mailto:` ไม่มีสถานะ — แก้ด้วยฟอร์มตาม D6 |

**MISSING (ต้องได้ก่อนลงมือ):** Discord guild/channel + bot token/owner · LINE OA URL/QR + ข้อความ Rich Menu ฝ่ายขายที่อนุมัติ · หน้า MBSuite.Dev ที่จะวาง CTA · แหล่งราคาที่อนุมัติ · วิธี auth endpoint ฟอร์ม in-app · แหล่ง `appVersion` · คนรับ group `Support` · SLA ตอบกลับ · retention วัน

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
| 2026-12-21 | ฌอน | จัดทำนโยบายตามคำตัดสินพี่ฆัง: ฟอร์ม→Inbox หลัก · แยกขาย/ซัพพอร์ต · ตัดโทร/WhatsApp · อีเมลเป็นทางรองพร้อมข้อความสำเร็จ |
| 2026-12-21 | ฌอน | ปรับตามทิศทางพี่ฆัง: LINE OA = ฝ่ายขาย (มนุษย์ตอบ) วาง CTA บน MBSuite.Dev |
| 2026-12-21 | ฌอน | แก้ตามคำสั่งพี่ฆัง (ล่าสุด): **Discord = ช่องทาง Support/Help** (ถามตอบ/ช่วยเหลือ/คอมมูนิตี้ + บอทคัดกรอง) · LINE OA ยังคงเป็นฝ่ายขายเท่านั้น · ฟอร์มในแอปเป็น ticket ที่แนบบริบท/ติดตามสถานะได้ |
