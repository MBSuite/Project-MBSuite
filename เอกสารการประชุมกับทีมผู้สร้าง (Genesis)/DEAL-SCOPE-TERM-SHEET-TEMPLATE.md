# Term Sheet / Deal Scope Template (MBSuite <> Genesis)

> สถานะ: TEMPLATE (ร่างเพื่อคุย) — ต้องพี่ฆังตรวจ/อนุมัติก่อนใช้  
> วันที่ร่าง: 2026-12-15  
> หมายเหตุ: เอกสารนี้ไม่ใช่สัญญาผูกพันทางกฎหมาย เป็นกรอบเจรจาเพื่อให้ทุกฝ่ายตีความตรงกัน

## 1) เป้าหมายดีล (เลือกข้อเดียว)
- [ ] A. ขาย IP ซื้อขาด (source/docs ตามขอบเขต)
- [ ] B. หาพาร์ตเนอร์ต่อยอด/ร่วมพัฒนา (ไม่โอน IP ทั้งหมด)
- [ ] C. ประเมินร่วมลงทุน/ดีลร่วม (ต้องมี due diligence เพิ่ม)

## 2) ทรัพย์สินที่รวมในดีล (ติ๊กให้ชัด)

| ทรัพย์สิน | รวม | ไม่รวม | เงื่อนไข |
|---|---:|---:|---|
| Source code: Core (Micro-Business-Suite) | [ ] | [ ] |  |
| Source code: 6 โมดูล (FNB/Hotel/Pharmacy/Rental/Retail/Service) | [ ] | [ ] | ระบุรายโมดูลถ้าไม่ครบ |
| Source code: Micro-Business-Admin | [ ] | [ ] | Admin ระบุว่าใช้ภายใน/ไม่ได้ขาย (ต้องตัดสินใจ) |
| Source code: Micro-Business-Contracts | [ ] | [ ] |  |
| Source code: MBSuite.Dev (เว็บ docs/marketing) | [ ] | [ ] |  |
| เอกสาร/Specs/Diagrams/Runbooks | [ ] | [ ] |  |
| Git history | [ ] | [ ] | ทั้งหมด/เฉพาะบาง branch |
| ชื่อแบรนด์/โลโก้/โดเมน | [ ] | [ ] | ระบุรายการ |
| Vercel projects/config | [ ] | [ ] | ต้อง rotate secrets หลังโอน |
| Neon DB project/data | [ ] | [ ] | แนะนำไม่รวมข้อมูลลูกค้าจริง |
| ข้อมูลลูกค้าจริง/ข้อมูลธุรกรรมจริง | [ ] | [ ] | ต้องมีสัญญา/PDPA/consent แยก |
| Test accounts/demo data | [ ] | [ ] | ควรเป็นชุด disposable |
| Support / onboarding / training | [ ] | [ ] | ระบุชั่วโมง/ระยะเวลา |

## 3) ราคาและเงื่อนไข

| รายการ | ค่า |
|---|---|
| ราคาเสนอ (Asking) |  |
| ราคาปิดต่ำสุด (Walk-away) |  |
| โครงสร้างชำระเงิน | มัดจำ ___% / โอนกรรมสิทธิ์ ___% / หลังส่งมอบ ___% |
| เงื่อนไขลดราคาได้ | ไม่รับประกัน / ไม่โอน infra / โอนบางโมดูล / ไม่รวม support / ไม่รวม brand-domain |
| เงื่อนไขที่ไม่รับ |  |
| ราคานี้รวม VAT หรือไม่ |  |
| Exclusive / Non-exclusive |  |

## 4) สิ่งที่ผู้ซื้อได้รับ (Definition of Deliverables)

- [ ] Export/source package ตามขอบเขตข้อ 2
- [ ] Data room เอกสาร (System Map, DB, Env, Verification, Known gaps)
- [ ] รายการ dependency/license/third-party assets
- [ ] Handover checklist + บัญชีที่โอน (ถ้ารวม)
- [ ] Support window (ถ้ารวม): ___ วัน/สัปดาห์, ช่องทาง ___, SLA ___

## 5) ข้อจำกัด/ความจริงที่ต้องเปิดเผย (Disclosure)

- [ ] Billing/checkout ยังไม่ตรงราคาหน้าเว็บทุกระบบ (โดยเฉพาะ Core) — ต้องระบุแนวทางแก้/แนวทางขาย
- [ ] “Offline สมบูรณ์” ยังไม่พิสูจน์ครบ 7 โมดูล — ใช้คำว่า On-Premise/Offline บางส่วน จนกว่าจะมี evidence
- [ ] Verification ส่วนใหญ่เป็น LOCAL/MOCK; production/full E2E ยังต้องยืนยัน
- [ ] รายการ defect/audit ที่รู้ก่อนส่งมอบ (แนบรายการ)
- [ ] Dependency/license review ยังเป็น metadata-only (ต้องตรวจเต็มก่อนปิด)

## 6) Security Handover & Secret Rotation

- [ ] รายการบัญชี/ระบบที่จะโอน: GitHub, Vercel, Neon, Domain, Email, LINE, Discord, Google, อื่น ๆ
- [ ] Rotate secrets/keys/tokens ทั้งหมดหลังโอน
- [ ] เปลี่ยน owner/admin accounts ตามตกลง
- [ ] ไม่ส่ง secret จริงในเอกสาร data room
- [ ] ลบ/ปิดสิทธิ์ผู้ขายตามกำหนด

## 7) Support / Warranty / Liability

| หัวข้อ | ข้อตกลง |
|---|---|
| ระยะ support |  |
| ช่องทาง support |  |
| SLA ตอบกลับ |  |
| จำนวนรอบแก้ defect |  |
| Defect ที่รับผิด (หลังส่งมอบ) |  |
| Defect ที่รู้ก่อนส่งมอบ (disclosed) |  |
| ข้อยกเว้น | ปัญหาจาก infra ผู้ซื้อ, การแก้โค้ดเอง, third-party outage, ข้อมูลลูกค้า |
| เพดานความรับผิด |  |

## 8) Sign-off

| ฝ่าย | ชื่อ | ตำแหน่ง | วันที่ | ลายเซ็น |
|---|---|---|---|---|
| ผู้ขาย |  |  |  |  |
| ผู้ซื้อ |  |  |  |  |
