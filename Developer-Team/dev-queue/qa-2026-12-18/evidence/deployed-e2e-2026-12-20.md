# E2E deployed หลัง deploy รอบ 2026-12-20 (read-only)

ผู้ทำ: SubQ Savant (opencode, headless) · เจ้าของ: พี่ฆัง
ผู้แจ้ง: พี่ฆัง deploy หมดแล้ว · วิธี: เปิดเว็บจริง ล็อกอินจริง วัด/คลิก ไม่เขียนข้อมูลใหม่ (ไม่กดบันทึก)

## ผล

| ตรวจ | ผล |
|---|---|
| FNB `/staff/cashier` ที่ 900×800 | ✅ `main` padding-top 80px, header 56px, เนื้อหาเริ่ม 80px → ไม่ทับ (navbar tablet fix ขึ้น deployed แล้ว) |
| FNB modal "+ สั่งอาหารให้ลูกค้า" | ✅ มี combobox **"ช่องทาง"** และตัวเลือก **"กลับบ้าน (สั่งที่เคาน์เตอร์)"** (takeaway UI deployed แล้ว) |
| Core `/login` รหัสผ่านผิด | ✅ แสดง **"อีเมลหรือรหัสผ่านไม่ถูกต้อง"** ภาษาไทย (ไม่มี "Invalid credentials" อังกฤษอีก) |

## ยังตรวจบน deployed ไม่ได้

- **Offline license**: ต้องตัดเน็ต/MBA ให้ไม่ตอบ ซึ่งทำบน deployed ไม่ได้ (ตรวจ local แล้ว `license-offline-e2e-local-2026-12-20.md`)
- **ชำระเงินบิลรวม (ledger fix)**: ต้องเขียนข้อมูลออเดอร์/ชำระเงินบน Neon → ต้องมีคำสั่งเจ้าของ + TOTP แยก
- navbar 900px ของ Hotel/Pharmacy/Rental/Retail/Service: รอบนี้วัด FNB ตัวแทน (โค้ดแก้เหมือนกันทุก repo)

หมายเหตุ: ไม่มี error overlay / 500 ระหว่างทาง; การล็อกอิน FNB ต้องใช้ `form.requestSubmit()` เพราะปุ่มของ automation บางครั้งคลิกไม่ติด (ข้อจำกัดเครื่องมือ)
