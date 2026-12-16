# PLAN 2026-12-17 — License offline แบบ Signed License Key (ทำครั้งเดียว)

- สถานะ: **วางแผนเท่านั้น · ยังไม่เริ่ม** (เจ้าของ: กลับจากประชุมวันนี้ค่อยวางแผนแก้กัน ; ทำแบบยาวครั้งเดียวไม่ต้องทำ 2 รอบ)
- ที่มา: ตรวจ UX/โค้ด 2026-12-17 พบว่า FNB (`lib/license.ts`) เก็บ license key ใน DB local แต่การตรวจยิง MBA ผ่าน HTTP ; ถ้าเน็ตขาด ระบบตั้ง `unverified` → `isLicenseReadOnly()` = true → **อ่านอย่างเดียว ขายไม่ได้** ซึ่งขัดกับ offline mode
- Skill ที่เกี่ยวข้อง: `.opencode/skills/bms-offline-sync-backup/SKILL.md` หัวข้อ 7

## 1. มติเจ้าของ (2026-12-17)

- ไม่ทำแบบชั่วคราว (cache ผลตรวจ + grace) แล้วค่อยรื้อทีหลัง
- ใช้ **signed license key** ที่ตรวจ offline ได้เอง : key 14 วันใช้ได้ถึงวันที่กำหนด, key ถาวรใช้ได้ตลอด, แก้ key ไม่ได้ถ้าไม่มี private key
- MBA ยังเป็นผู้เดียวที่ออก/ต่ออายุ/ระงับ license

## 2. หลักการ

1. MBA ออก key ที่ **เซ็นด้วย private key** (private key อยู่ที่ MBA เท่านั้น)
2. โมดูลฝังแค่ **public key** เพื่อตรวจ signature แบบ offline
3. **ห้ามคัดลอกตรรกะเซ็น/ตรวจ key ของ MBA ไปไว้ในโมดูล** → ควรมี library กลาง (หรือแพ็กเกจ) จากฝั่ง MBA ให้โมดูลเรียกใช้
4. **hash ธรรมดาที่แอปคำนวณเองใช้ไม่ได้** : ถ้าแอปคำนวณได้ คนอื่นก็ปลอมได้

## 3. ร่างรูปแบบ Key

payload (ก่อนเซ็น):

```
{
  licenseId: string,
  shopCode: string,            // ผูกกับร้าน (กัน copy ข้ามร้าน)
  type: "trial" | "paid" | "permanent",
  issuedAt: ISO string,
  expiresAt: ISO string | null, // null = ถาวร
  maxUsers: number,
  features: string[],
  activatedAt?: ISO string
}
```

- รูปแบบส่งมอบ: `base64url(payload) + "." + base64url(signature)` (แบบ JWT-like แต่ไม่ต้องมี header ก็ได้)
- 14 วัน: ถ้า MBA เซ็น `expiresAt` แน่นอนตั้งแต่ตอนออก key → ไม่ต้องนับวันเอง offline
- ถ้าต้องนับจากวันเปิดใช้: โมดูลเก็บ `activatedAt` ครั้งแรกใน DB local + กันการย้อนนาฬิกา (เช่น เก็บ last-seen timestamp แล้วไม่ยอมรับเวลาถอยหลัง)

## 4. พฤติกรรม

| เหตุการณ์ | พฤติกรรม |
|---|---|
| offline, key valid ยังไม่หมดอายุ | ใช้งานเต็ม (ขายได้) |
| offline, key หมดอายุ | read-only |
| offline, key ถาวร | ใช้งานเต็ม |
| offline, signature ไม่ถูก | read-only + แจ้ง key ไม่ถูกต้อง |
| online, MBA ตอบ valid | อัปเดตสถานะ/key ที่ต่ออายุแล้ว |
| online, MBA ตอบ invalid/revoked | read-only ทันที |
| key ถูกแก้ payload | ตรวจ signature ไม่ผ่าน → read-only |

ข้อจำกัดที่ยอมรับ: offline จะไม่รู้ว่าถูก revoke จนกว่าจะออนไลน์อีกครั้ง

## 5. ขอบเขตงาน (เมื่อเจ้าของอนุมัติ)

1. **MBA (Micro-Business-Admin)**: ออก signed key (trial 14 วัน / paid / permanent), rotation ของ public key, หน้าแสดง key ให้ร้าน
2. **Library กลาง**: ตัวตรวจ signature + parse payload ที่โมดูลใช้ร่วมกัน (public key only)
3. **โมดูล (FNB ก่อน, แล้วจึงโมดูลอื่น)**: เปลี่ยน `lib/license.ts` ให้ตรวจ offline ก่อน ; เรียก MBA เฉพาะเมื่อออนไลน์ ; UI แสดงสถานะและวันหมดอายุ
4. **การย้ายของเดิม**: key แบบเดิมที่อยู่ใน `store_settings` ทำอย่างไร (แลกเป็น signed key ตอนออนไลน์ครั้งแรก?)
5. **ทดสอบ**: unit ฝั่งตรวจ signature + E2E offline (ตัด hub/เน็ตจำลอง) + หลักฐานจริง

## 6. คำถามที่ต้องตัดสินตอนวางแผน

- 14 วันนับจากวันออก key หรือวันเปิดใช้ครั้งแรก?
- ผูกกับ `shopCode` อย่างเดียว หรือ machine/เครื่องด้วย?
- public key หมุนได้ไหม เก็บที่ไหนในโมดูล?
- key เดิมของร้านที่ใช้งานอยู่ แปลงอย่างไร?
- มี grace สำหรับ revoke ไหม หรือ MBA ต้องออนไลน์เท่านั้นถึงจะรู้?
- ใครดูแลการกู้กรณี clock เพี้ยน?

## 7. Acceptance (เกณฑ์ปิดงาน)

- [ ] key valid → ตัดเน็ต → ยังขายได้จนถึงวันหมดอายุ (ไม่ขึ้นกับเน็ต)
- [ ] key หมดอายุ → read-only แม้ไม่มีเน็ต
- [ ] key ถาวร → ใช้ได้ตลอด
- [ ] แก้ payload ใน key → ตรวจไม่ผ่าน
- [ ] MBA ตอบ invalid/revoked ตอนออนไลน์ → read-only
- [ ] เน็ตกลับ → สถานะอัปเดต
- [ ] ไม่มี hash/secret ที่ปลอม key ได้ฝังอยู่ในโมดูล

## 8. Non-goals

- ไม่ทำ hash-based self verification
- ไม่แตะข้อมูล Neon จริง/deploy โดยไม่มีอนุมัติ + TOTP
