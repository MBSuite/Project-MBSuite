# MBSuite — Test Accounts (สำหรับ AI/QA Login ทดสอบเท่านั้น)

> อัปเดต: 2026-12-18  
> ที่มา: รวมจาก `.env.local` / `.env` ของแต่ละโปรเจกต์ (ตรวจจริงด้วย grep)  
> กฎ: ใช้เฉพาะทดสอบ ห้ามใช้ production จริงนอกการทดสอบ ห้ามพิมพ์ค่าเหล่านี้ลงแชทสาธารณะ/นอกที่จำเป็น  
> ห้ามลบ/ห้ามแก้ credential ชุดนี้โดยพลการ (ถ้าแก้แล้วใช้ไม่ได้ จะสร้างใหม่ยาก)

## กฎล็อกอินที่ต้องรู้ (FNB/Retail/Hotel/Rental/Service/Pharmacy ใช้ tenant-policy เดียวกัน)
- ส่งแบบ JSON: `POST /api/auth/login` body `{"email":"...","password":"...","shopCode":"..."}`
- อีเมลร่วมทดสอบ (`admin@mbsuite.app`, `admin@demo.local`, `admin@menu.local`) **ต้องใส่ `shopCode` เสมอ** ไม่งั้นได้ `400 SHOP_CODE_REQUIRED`
- อีเมลทดสอบเฉพาะร้าน (เช่น `qa.test.*@example.com`) ไม่บังคับ shopCode แต่ใส่ได้
- ถ้าได้ `{"error":"ข้อมูลไม่ถูกต้อง"}` จากการส่ง form-encoded หรือขาด shopCode ให้เช็กรูปแบบ request ก่อน อย่าสรุปว่า password ผิด

## 1) Micro-Business-FNB (`00-PRODUCTS/Micro-Business-FNB`)
| ใช้สำหรับ | Shop Code | Email | Password | หมายเหตุ |
|---|---|---|---|---|
| Admin (shared test email) | `1` (company id ร้านทดสอบ F&B ใน DB local seed) | `admin@menu.local` | `admin123456` | ต้องใส่ shopCode. ยืนยัน login ได้จริงบน local Docker+dev (2026-12-18, JSON+shopCode=1 => 200) |
| QA Owner (สร้างจากหน้าเว็บจริง) | `R733CNW` | `qa.test.fnb.1797108810902@example.com` | `TestFnb!810902` | จาก `.env.local` |
| Kitchen (test) | (ขึ้นกับ DB ที่มี user นี้) | `sean.kitchen2026@menu.local` | `SeanTest!2026` | จาก `.env` (ไม่ใช่ seed local ปัจจุบัน) |
| Cashier (test) | (ขึ้นกับ DB ที่มี user นี้) | `sean.cashier2026@menu.local` | `SeanTest!2026` | จาก `.env` |
| Owner (test) | (ขึ้นกับ DB ที่มี user นี้) | `sean.testshop23112026@menu.local` | `SeanTest!2026` | จาก `.env` |

## 2) Micro-Business-Retail (`00-PRODUCTS/Micro-Business-Retail`)
| ใช้สำหรับ | Shop Code | Email | Password | หมายเหตุ |
|---|---|---|---|---|
| Admin (shared test email) | ต้องระบุ shop code ของร้านเป้าหมาย | `admin@menu.local` | `admin123456` | ต้องใส่ shopCode (shared email) |
| QA Owner | `RGA9978` | `qa.test.retail.1797108988015@example.com` | `TestRetail!988015` | จาก `.env.local` |

## 3) Micro-Business-Hotel (`00-PRODUCTS/Micro-Business-Hotel`)
| ใช้สำหรับ | Shop Code | Email | Password | หมายเหตุ |
|---|---|---|---|---|
| QA Owner | `R4VMJLV` | `qa.test.hotel.1797109066421@example.com` | `TestHotel!066421` | จาก `.env.local` |

## 4) Micro-Business-Service (`00-PRODUCTS/Micro-Business-Service`)
| ใช้สำหรับ | Shop Code | Email | Password | หมายเหตุ |
|---|---|---|---|---|
| QA Owner | `RRTD76L` | `qa.test.service.1797109096835@example.com` | `TestService!096835` | จาก `.env.local` |
| Admin (เดิม) | - | `admin@demo.local` | - | **ถูกปิด/ลบในหมายเหตุ .env.local (2026-12-13: ใช้ไม่ได้จริง) ห้ามใช้** |

## 5) Micro-Business-Rental (`00-PRODUCTS/Micro-Business-Rental`)
| ใช้สำหรับ | Shop Code | Email | Password | หมายเหตุ |
|---|---|---|---|---|
| QA Owner | `R895BC4` | `qa.test.rental.1797109123558@example.com` | `TestRental!123558` | จาก `.env.local` |

## 6) Micro-Business-Pharmacy (`00-PRODUCTS/Micro-Business-Pharmacy`)
> สำคัญ: Pharmacy login API ต้องส่ง `portal` ด้วย (`"owner"` หรือ `"staff"`) ไม่งั้นจะได้ 400 ข้อมูลไม่ถูกต้อง

| ใช้สำหรับ | Shop Code | Email | Password | Portal | หมายเหตุ |
|---|---|---|---|---|---|
| QA Owner (ชุดเดิม) | `RYTZ5YJ` | `qa.test.pharm.1797109152166@example.com` | `TestPharm!152166` | `owner` | จาก `.env.local` **ยืนยัน login API deployed ได้จริง 2026-12-18 (ต้องใส่ portal=owner)** |
| QA Owner (ชุดใหม่ สมัครจริง 2026-12-18) | `RLJ8Z49` | `qa.test.pharm2.1797472000@example.com` | `TestPharm2!2026` | `owner` | สมัครผ่าน `/api/register` deployed จริง 2026-12-18, login API ผ่าน 200 |
| Admin (GPP test set) | `RTEST23` | `admin@gpp.test` | `GppAdmin@2026` | `owner` | จาก `.env` **ทดสอบ deployed 2026-12-18 แล้ว login ไม่ผ่าน (401)** — ห้ามถือว่าใช้ได้ |
| Pharmacist (GPP test set) | `RTEST23` | `pharmacist@gpp.test` | `GppPharm@2026` | `owner/staff ตาม role จริง` | จาก `.env` **ทดสอบ deployed 2026-12-18 แล้ว login ไม่ผ่าน (401)** |
| Cashier (GPP test set) | `RTEST23` | `cashier@gpp.test` | `GppCash@2026` | `owner/staff ตาม role จริง` | จาก `.env` **ทดสอบ deployed 2026-12-18 แล้ว login ไม่ผ่าน (401)** |

## 7) Micro-Business-Suite / Core (`00-PRODUCTS/Micro-Business-Suite`)
| ใช้สำหรับ | Shop Code | Email | Password | หมายเหตุ |
|---|---|---|---|---|
| USER_ADMIN (active) | - | `admin@mbsuite.app` | `admin123` | จาก `.env.local` (ยังไม่ถูกคอมเมนต์) |
| SEED_ADMIN | - | `admin@microtronic.biz` | `XfY@sdEg3b5PiCm0wfGWm6DQ` | สำหรับ seed/setup เท่านั้น |
| USER_ADMIN (ปิด) | - | `admin@demo.local` / `admin@menu.local` | (ค่าเดิมในไฟล์) | **ถูกปิดใน .env.local แล้ว ห้ามใช้** |

## 8) Micro-Business-Admin (`00-PRODUCTS/Micro-Business-Admin`)
- ไม่พบ `TEST_*` ใน `.env.local/.env` (ตรวจ 2026-12-18)
- มี `USER_ADMIN` หลายค่าที่คอมเมนต์/legacy ใน `.env` (ดูไฟล์ก่อนใช้) — ยังไม่ยืนยันว่า login ได้จริง

## 9) MBSuite.Dev (`00-PRODUCTS/MBSuite.Dev`)
- ไม่พบ test login account ใน `.env*` (ตรวจ 2026-12-18)

## สถานะการทดสอบล่าสุด (ความจริง)
- 2026-12-18 (local Docker FNB, `mbs-fnb-compose-pg` port 54336, app `localhost:3010`): `admin@menu.local / admin123456 / shopCode=1` **ล็อกอินผ่าน (HTTP 200)** เมื่อส่ง JSON ถูกต้อง. การทดสอบก่อนหน้าที่ได้ 400 เพราะไม่ใส่ shopCode/ส่งรูปแบบผิด และถูกสรุปผิดว่า hash ไม่ตรง.
- 2026-12-18 (deployed Vercel/Neon, probe API JSON): FNB admin+QA ผ่าน 200; Retail QA+admin ผ่าน 200; Hotel QA ผ่าน 200; Service QA ผ่าน 200; Rental QA ผ่าน 200.
- 2026-12-18 (Pharmacy deployed): ชุด QA เดิม `qa.test.pharm.../RYTZ5YJ` ผ่าน 200 เมื่อใส่ `portal:"owner"` (ก่อนหน้าส่งไม่ครบ field เลยได้ 400). สมัคร user test ใหม่สำเร็จผ่าน `/api/register` (`RLJ8Z49` / `qa.test.pharm2.1797472000@example.com` / `TestPharm2!2026`) และ login ผ่าน 200. ชุด GPP ใน `.env` (`admin/pharmacist/cashier@gpp.test`) login ไม่ผ่าน (401).
- ชุดอื่นที่ไม่อยู่ในผลด้านบน: **ยังไม่ยืนยัน**.

## วิธีทดสอบซ้ำ (ไม่เดา)
```bash
# ตัวอย่าง FNB local (ต้องมี docker db + next dev รันอยู่)
curl -s -X POST http://localhost:3010/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@menu.local","password":"admin123456","shopCode":"1"}'
# คาดหวัง: 200 + JSON user

# ตัวอย่าง Pharmacy deployed (ต้องมี portal)
curl -s -X POST https://micro-business-pharmacy.vercel.app/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"qa.test.pharm.1797109152166@example.com","password":"TestPharm!152166","shopCode":"RYTZ5YJ","portal":"owner"}'
```
