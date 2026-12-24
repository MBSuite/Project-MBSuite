# RESOLUTION (MBA→Core) — สร้างสาขา POST /api/branches 500 (2026-12-25)

อ้างอิง: `AUDIT-Micro-Business-Admin/CORE-BRANCHES-CREATE-500-HANDOFF-2026-12-25.md`

## สาเหตุที่แท้จริง (ไม่ใช่ schema)
- สาขา QA01 **ถูกสร้างสำเร็จแล้วใน DB** (id 1, company 76, ข้อมูลตรงกับที่ทดสอบ) — schema `branches` ตรงกับโค้ดทุกคอลัมน์/constraint
- การกดเพิ่มซ้ำด้วยรหัส QA01 ชน unique `(company_id, code)` → route ไม่มี try/catch จึงกลายเป็น **500** และหน้าเว็บไม่สนใจ response (ล้างฟอร์ม+reload เงียบ ๆ) ทำให้ดูเหมือนไม่สำเร็จ

## ที่แก้ (โค้ด Core, commit `823a2c6`)
- `app/api/branches/route.ts`: จับ unique violation → ตอบ **409** `รหัสสาขา "..." มีอยู่ในบริษัทนี้แล้ว`; error อื่น → 500 พร้อมข้อความไทย ไม่ใช่ stack ดิบ
- `app/branches/page.tsx`: อ่าน response จริง แสดง error บนหน้า และไม่ล้างฟอร์มเมื่อไม่สำเร็จ
- typecheck ผ่าน

## ยังต้องทำ
- **deploy** โค้ดนี้แล้วรีเทส: สร้างสาขาใหม่ (รหัสไม่ซ้ำ) ต้องสำเร็จ/เห็นในรายการ; กดซ้ำรหัสเดิมต้องเห็นข้อความ error ชัดเจน ไม่ใช่เงียบ
