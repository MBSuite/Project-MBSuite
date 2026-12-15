# Agenda + Talk Track — ประชุม Genesis 17/12/2569 (1 หน้า)

> ใช้คู่กับ `OWNER-DECISION-SHEET-2026-12-15.md` (ทิศทางอนุมัติแล้ว 15/12; แพ็กเกจ/ราคา 2M รอเคาะหลัง 17/12), `DEFECT-REGISTER.md`, `EVIDENCE-PLAN-AND-LOG.md`  
> หลักการ: **พูดเฉพาะสิ่งที่พิสูจน์ได้** · แยก LOCAL/MOCK vs DEPLOYED READ-ONLY vs PRODUCTION VERIFIED vs NO EVIDENCE

---

## Agenda (90 นาที)

| เวลา | หัวข้อ | เป้าหมายที่ต้องได้ |
|---:|---|---|
| 0–10 | วัตถุประสงค์การคุย | ทิศทางพี่ฆังอนุมัติแล้ว 15/12: **ไม่ขาย IP ซื้อขาด** — ขายแบบธุรกิจ (รวมทุกโมดูล+MBA, subscription ต่อ) หรือขายเฉพาะโมดูล; ช่วงนี้ใช้เคาะว่า Genesis ต้องการรูปแบบไหน (แพ็กเกจ/พื้น 2M รอเคาะ detail หลัง 17/12 ตามคำสั่งพี่ฆัง) |
| 10–25 | ขอบเขตทรัพย์สิน | ล็อก Core+6 โมดูล+Contracts / MBA / MBSuite.Dev / brand/domain/Vercel/Neon/data — แยก "รวม / ไม่รวม / ทางเลือก" ให้ตรงแพ็กเกจที่จะขาย |
| 25–40 | ระบบ + DB + Env | เดินตาม `GENESIS-HANDOFF-DETAIL.md` (system map, schema, env) + ชี้ว่า schema live ตรวจ read-only แล้วบางส่วน 15–16/12 (ไม่ใช่ staging แยก/full parity) |
| 40–55 | หลักฐานทดสอบสด 15/12 | โชว์ 21/21 safe commands, 9 build PASS, Core test 137 pass, Admin 58/58, Contracts 22/0 (16/12 รันซ้ำ Admin + Contracts ที่ HEAD ค่ำ 15/12 แล้วยังผ่านเท่าเดิม) — **ระบุว่าเป็น LOCAL/MOCK** |
| 55–70 | Defect + Offline | เปิดเผย S-01/S-02/B-01..B-05/T-03 ตรง ๆ → ตกลงว่าแก้ก่อนส่งมอบหรือเขียนข้อยกเว้น |
| 70–85 | ราคา + เงื่อนไข | เสนอ / เป้าหมายปิด / walk-away ตาม decision sheet (ถ้ายังไม่เคาะ → ขอเลื่อนหัวข้อนี้) |
| 85–90 | Next step | ใครถือ Due Diligence, ใครทำ offline pilot, วันส่ง evidence เพิ่ม |

---

## Talk Track (คำที่ใช้ได้จริง)

**เปิด**
> "เราเตรียม system map, schema, env และ verification report ให้ครับ หลักฐานแยกระดับชัดเจน: อันที่รันในเครื่องวันนี้คือ LOCAL/MOCK, อันที่ตรวจ deployment แบบอ่านอย่างเดียวคือ read-only, และยังไม่มีข้อไหนที่เราอ้างว่า production-verified 100%"

**เรื่องระบบ**
> "Core เป็นบัญชีส่วนกลาง 6 โมดูลมี DB แยก prefix `mbs_<module>_*` แล้วซิงก์เข้า Core ผ่าน bridge/event — ตอนนี้เป็น cloud-first (Neon) ไม่ใช่ local-first"

**เรื่องราคา/บิลลิง**
> "ราคาหน้าเว็บเป็นราคาแนะนำเปิดตลาด (th/en ตรงกัน) แต่การออก license กับเรียกเก็บจริงเป็นแบบยืนยันกับทีมทุกเคส ยังไม่มีช่องทางชำระ self-serve และตารางราคาใน Admin มีบางจุดยังไม่ตรงกับหน้าเว็บ — เราระบุเป็นรายการที่ต้องทำให้ตรงก่อนส่งมอบหรือเขียนเป็นข้อยกเว้นในสัญญา"

**เรื่อง Offline (สำคัญ — ห้ามพูดเกิน)**
> "คำว่า Offline สมบูรณ์เรายังไม่ขออ้างตอนนี้ เพราะยังไม่มีผล acceptance test จริง สิ่งที่พูดได้คือแนวทาง On-Premise / offline บางส่วน อยู่ระหว่างพิสูจน์ เกณฑ์ตรวจรับเขียนไว้แล้วใน `OFFLINE-PILOT-ACCEPTANCE-TEST.md` — พร้อมให้ทีม Genesis ร่วมกำหนดคนทำ/สภาพแวดล้อม"

**เรื่อง defect**
> "เราขอเปิดเผยเองก่อนครับ: ประเด็น multi-tenant/IDOR จาก audit 2026-12-12 เราตรวจโค้ดจุดหลักวันที่ 16/12 แล้วพบว่ามี company scope ใน dashboard/invoices/expenses หลัก แต่ยังไม่มีผล runtime cross-tenant test และยังพบจุดเสี่ยงเหลือในฟังก์ชันบันทึกชำระเงินฝั่ง Core ที่เราระบุไว้ใน register ให้ทีมตรวจซ้ำได้; ส่วน FNB คอลัมน์ที่เคยถูกทักว่าขาด (`shop_type`/`queue_number` รวม waiter role) ตรวจ DB แบบ read-only แล้วว่ามีครบใน DB ที่ตรวจ; และ Core ตอนนี้ lint 0 error แต่ 331 warning — เราไม่ได้ปกปิดและพร้อมระบุเป็นเงื่อนไขส่งมอบ"

**ปิด**
> "ราคา ขอบเขตสิทธิ์ และ secret handover ยังต้องเจ้าของเคาะ วันนี้ขอสรุปเป็น Due Diligence + ขอบเขตก่อน แล้วค่อยกลับมาปิดตัวเลข"

---

## คำถามที่ต้องถาม Genesis (อย่าตอบแทนพี่ฆัง)

1. ต้องการ source เท่านั้น หรือรวม brand/domain/infra/data? (มี data ลูกค้าจริง → **ห้ามรวมโดย default**)
2. รับประกัน defect ระยะไหน? กี่รอบ? ยกเว้นอะไร? (กันภาระ support ไม่มีเพดาน)
3. ใครเป็น owner หลังโอน และจะ rotate credential เมื่อไหร่?
4. ยอมรับเงื่อนไข "Offline บางส่วน อยู่ระหว่างพิสูจน์" หรือจะให้ทำ pilot ก่อนเซ็น?
5. ถ้าแก้ defect ก่อนส่งมอบ ใครจ่ายค่าแรง/ใครเป็นคนทำ?

---

## ห้ามพูดเด็ดขาด

- ❌ "Offline สมบูรณ์ 7 ระบบ" / "พร้อม 100%" / "production-verified ทุกโมดูล"
- ❌ "billing ตรงราคาทุกระบบแล้ว" (ขัดกับ B-01/B-02)
- ❌ "regression 62/62 ครอบทุกโปรเจกต์" (ต้องระบุว่าเป็นชุดไหน)
- ❌ "โอน data ลูกค้า/secret ให้ได้เลย" (ต้อง owner + TOTP/กฎความปลอดภัย)
- ❌ ตัวเลข +10–20% สำหรับ offline premium (ยังเป็นสมมติฐาน ไม่มีผลทดสอบ)

---

## แนบหลักฐาน (อ้างอิงได้ทันที)

- `offline-check-logs/offline-check-20261215-194851.md` — 21/21 คำสั่ง PASS
- `offline-check-logs/core-test-20261215.log` — Core 84 + 53 PASS, 0 FAIL
- `offline-check-logs/builds-20261215.summary` — 9 build PASS, Contracts ไม่มีสคริปต์ build
- `PRICE-CONSISTENCY-AUDIT.md`, `DEFECT-REGISTER.md`, `OFFLINE-CHECK-README.md`, `EVIDENCE-PLAN-AND-LOG.md`
