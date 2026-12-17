# PLAN 2026-12-17 — Offline Local (Docker) + Sync กับ Neon + Backup

- สถานะ: **P1 บางส่วน (2026-12-17)** · เจ้าของอนุมัติ P1 แล้ว: ปุ่ม push ด้วยมือ + สถานะ sync + push ตอนปิดวัน (ทำในเครื่อง ยังไม่แตะ Neon จริง) ; backup/restore (P2) ยังไม่เริ่ม
- ที่มา: ระหว่างตรวจ UX/UI deployed (2026-12-16/17) เจ้าของตั้งคำถามว่า **ถ้าเน็ตตัด พนักงานว่างงานเลยหรือ? ต้องทำงานต่อได้**
- เอกสารที่เกี่ยวข้อง: `2026-12-13-PLAN-KIRO-Offline-Backup-Mode.md`, `เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OFFLINE-PILOT-ACCEPTANCE-TEST.md`, skill `mbsuite-ux-skill`

## 1. ปัญหา (Problem)

ทุกแอปวันนี้เชื่อม Neon ผ่านอินเทอร์เน็ตโดยตรง (`lib/db.ts` → `POSTGRES_URL`/`DATABASE_URL`)
ถ้าเน็ตที่ร้าน/สาขาขาด:

- พนักงานล็อกอินไม่ได้ / เปิดบิลไม่ได้ / ขายไม่ได้ / บันทึกงานไม่ได้ → งานหยุดทันที
- ข้อมูลที่กรอกค้างอยู่บนหน้าจอ เสี่ยงหายเมื่อ refresh
- ไม่มีสำเนาข้อมูลในเครื่องไว้กู้คืน

## 2. เป้าหมาย

1. แอปทำงานต่อได้เมื่อไม่มีเน็ต (อ่าน/เขียนในเครื่อง) แล้ว sync กับ Neon เมื่อเน็ตกลับ
2. มี backup อัตโนมัติในเครื่อง + กู้คืนได้
3. ไม่ lost update: ข้อมูลที่กรอกตอน offline ต้องไม่หาย และต้องตรวจสอบได้ว่า sync ครบ
4. รองรับหลายสาขา (แต่ละสาขามี local ของตัวเอง)

## 3. สถาปัตยกรรมที่เสนอ (ร่าง)

```
[เครื่องสาขา]                                   [Cloud]
Docker: PostgreSQL (local, ข้อมูลจริงของสาขา)      Neon PostgreSQL (mbsuite)
      ▲                                             ▲
      │  แอปอ่าน/เขียน local เสมอ (ไม่ต้องรอเน็ต)     │
   Next.js app ─── sync agent (push outbox / pull queue) ─── hub
                              mTLS + branch token
```

หลักการ:
- แอปทุกตัวในสาขาชี้ DB local (Docker) เป็นหลัก ไม่ชี้ Neon ตรง
- ใช้กลไก INTL sync ที่มีอยู่แล้วต่อยอด: outbox/inbox, idempotency key, seq-guarded pull queue, lease/ack, token rotate/revoke
- Sync agent ทำงานเป็น service ในเครื่อง: online → ส่งขึ้น/ดึงลง · offline → คิวรอใน outbox
- Neon = authoritative cloud copy สำหรับสำนักงานใหญ่/สาขาอื่น

## 4. พฤติกรรมเมื่อเน็ตตัด (Offline behavior)

| สถานะ | พฤติกรรมที่ต้องการ |
|---|---|
| เน็ตขาดกลางคัน | แอปยังใช้งานได้ (local), sync agent retry แบบ backoff ไม่ทำให้ UI ค้าง |
| เน็ตขาดนาน | outbox สะสม, แสดงสถานะ "offline / รอ sync" ให้พนักงานเห็น |
| เน็ตกลับ | sync อัตโนมัติ, แสดงผลลัพธ์ (สำเร็จ/มี conflict) |
| ระหว่าง offline | ห้ามล็อกอินค้าง/ห้ามหน้า 500 — ต้องมี offline indicator |

## 5. Conflict resolution (ต้องตัดสิน)

- ข้อมูล transactional (orders, payments): append-only → idempotent ตาม `order.paid` (มีแล้ว)
- ข้อมูล master (products, users, settings): last-write-wins หรือ versioned merge → **ต้องมีมติเจ้าของ**
- Conflict ต้องไม่ถูกกลืนเงียบ: บันทึกและแสดงให้ตรวจสอบ

## 6. Backup / Restore

- Backup ในเครื่อง: `pg_dump` ตามตารางเวลา (เช่นทุกคืน + ก่อน deploy) เก็บหลายรุ่น (retention)
- Backup ขึ้น cloud ได้เมื่อออนไลน์ (ช่องทางเดิม: Google Drive/Sheets ที่ Core มีอยู่ หรือ S3)
- Restore runbook: กู้จาก local dump → ตรวจ checksum → เปิดแอป
- ต้องทดสอบ restore จริงก่อนใช้งาน (ไม่ใช่แค่มีไฟล์)

## 7. แผนงาน (Phases)

| Phase | งาน | ผลลัพธ์ |
|---|---|---|
| P1 | พิสูจน์แนวคิด 1 สาขา: Docker Postgres local + app ชี้ local + sync agent push/pull | เดโม offline→online ได้ |
| P1 (ทำแล้วบางส่วน) | การ์ด sync + ปุ่ม push + push ตอนปิดวัน ในแอป FNB (commit 2026-12-17) ; โมดูลสาขามี `docker-compose.yml` (Postgres local) + `run-local.py` ครบ (FNB, Hotel, Retail, Service, Rental, Pharmacy) | กด push จากหน้าแคชเชียร์/ปิดวันได้ ; เปิดแอป offline ต่อ DB local ได้ ; รอทดสอบกับ hub จริงครบสาย |
| P2 | Backup/restore local + runbook | กู้คืนได้จริง 1 เคส |
| P2 (ทำแล้วบางส่วน 2026-12-17) | `backup.sh` (checksum+retention+encryption) + `restore.sh` (guarded) + ทดสอบ restore จริงบน disposable DB ยอดตรง | ยังไม่มี cron/cloud upload/runbook หน้างาน |
| P3 | Conflict handling สำหรับ master data + status UI (offline indicator) | ไม่มีข้อมูลหายเงียบ |
| P3 (ทำแล้วบางส่วน 2026-12-17) | status UI: แสดงรายการเก่าสุด/จำนวนล้มเหลว/last_error + บันทึก retry_count/last_error ใน outbox เมื่อ push ล้ม ; ทดสอบ hub ล่ม → กู้คืนด้วย push ซ้ำ | **conflict policy: เจ้าของเลือก versioned merge แล้ว** และ implement ใน hub + branch emit ; ทดสอบ SQL ผ่าน ; E2E กับ hub จริงในเครื่องผ่าน (event version เก่ามาทีหลังไม่ทับของใหม่) |
| P4 | หลายสาขา + token/mTLS จริง + monitoring | ใช้งานจริงสาขานำร่อง |
| P5 | Pilot acceptance จริง (WAN cut, restart, power loss, conflict, on-site UX) | ปิด T-03 ได้ด้วยหลักฐาน |

## 8. Acceptance criteria (สอดคล้อง T-03)

- ตัดเน็ตระหว่างขาย → ขายต่อได้, เน็ตกลับ → ข้อมูลขึ้น Neon ครบ ไม่ซ้ำ
- Restart เครื่อง/ไฟดับ → ข้อมูลไม่หาย (durability)
- Conflict case ถูกบันทึกและแก้ได้
- Backup  nightly มีไฟล์จริง + restore ผ่าน
- ทุกกรณีมีหลักฐาน (log/screenshot) ไม่ใช่คำบอกเล่า

## 9. ความเสี่ยง / เรื่องที่ต้องตัดสิน

- ทรัพยากรเครื่องสาขา (RAM/disk) และค่าใช้จ่าย Docker
- Security: branch token/mTLS ต่อเครื่อง, disk encryption ที่สาขา
- ใครดูแล restore ที่สาขา
- นโยบาย conflict ของ master data
- การแยกสิทธิ์ DB role ของ local

## 10. หมายเหตุ

- **ห้ามถือว่า pilot ผ่าน** จนกว่าจะมีหลักฐานจริงครบ (T-03 ยัง NO EVIDENCE)
- แผนนี้ยังไม่มีการแก้โค้ดหรือ deploy ใด ๆ
