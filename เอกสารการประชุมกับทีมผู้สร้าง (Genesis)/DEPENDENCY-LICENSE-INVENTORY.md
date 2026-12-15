# Dependency / License Inventory (Metadata-only)

> อัปเดต: 2026-12-15  
> วัตถุประสงค์: ให้ Genesis เห็นภาพรวม dependency และช่องว่างด้านสิทธิ์การใช้งานก่อน due diligence  
> วิธีเก็บข้อมูล: อ่าน `package.json`, `LICENSE` file ที่มี, และชื่อสคริปต์จาก source ใน workspace (ไม่เปิด node_modules license text ทุกแพ็กเกจ)  
> **ข้อจำกัด:** นี่ไม่ใช่ legal opinion และไม่ใช่การตรวจ license เต็มรูปแบบของทุก dependency/transitive dependency

## สรุปความเสี่ยง IP/License (สำคัญ)

| รายการ | ผลตรวจเบื้องต้น | ความเสี่ยง | สิ่งที่ต้องทำต่อ |
|---|---|---|---|
| LICENSE file ใน repo | พบเฉพาะ `Micro-Business-Suite/LICENSE` (Apache License 2.0) | สูง | ตัดสินว่าแต่ละ repo จะใช้ license อะไร, และ license เดียวกันทั้งชุดหรือไม่ |
| `package.json.license` | ทุกโปรเจกต์เป็น `None/ไม่ระบุ` | สูง | ระบุ license field ให้ตรงนโยบาย |
| `private` flag | ทุกโปรเจกต์ `private: true` | กลาง | ดีสำหรับกัน publish npm โดยไม่ตั้งใจ แต่ไม่ใช่หลักฐานสิทธิ์ IP |
| Third-party dependency licenses | ยังไม่ตรวจรายแพ็กเกจ | สูง | รัน/ตรวจ license report (เช่น pnpm licenses) + ทบทวนแพ็กเกจสำคัญ |
| Assets/fonts/icons/images | ยังไม่ตรวจ | สูง | ทำ inventory แหล่งที่มา/สิทธิ์ใช้งาน |
| ชื่อแบรนด์/โดเมน/โลโก้ | ยังไม่ตรวจสิทธิ์ | กลาง-สูง | ยืนยันความเป็นเจ้าของ/สิทธิ์ใช้ |

## ภาพรวมรายโปรเจกต์

| โปรเจกต์ | Package | Version | LICENSE file | package.json license | Scripts สำคัญ | Test script |
|---|---|---:|---|---|---|---|
| Micro-Business-Suite (Core) | micro-business-suite | 0.1.0 | **มี (Apache-2.0)** | ไม่ระบุ | dev/build/start/test/lint/typecheck + DB/audit/bridge checks | มี (`node --test --test-concurrency=1`) |
| Micro-Business-Admin | micro-business-admin | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/check:env/test | มี (`tsx --test tests/*.mts`) |
| Micro-Business-Contracts | @mbs/contracts | 0.3.0 | ไม่มี | ไม่ระบุ | validate,test | มี (validate) |
| MBSuite.Dev | mbsuite.dev | 0.0.0 | ไม่มี | ไม่ระบุ | dev/build/lint/preview | ไม่มี |
| Micro-Business-FNB | micro-fnb | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/db:* /test:tenant | มีเฉพาะ `test:tenant` (ไม่ใช่ unit test รวม) |
| Micro-Business-Hotel | micro-hotel | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/db:* /test:tenant | มีเฉพาะ `test:tenant` |
| Micro-Business-Pharmacy | micro-pharmacy | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/db:* /test:tenant/postinstall | มีเฉพาะ `test:tenant` |
| Micro-Business-Rental | micro-rental | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/db:* /test:tenant | มีเฉพาะ `test:tenant` |
| Micro-Business-Retail | micro-retail | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/db:* /test:tenant | มีเฉพาะ `test:tenant` |
| Micro-Business-Service | micro-service | 0.1.0 | ไม่มี | ไม่ระบุ | dev/build/start/lint/typecheck/db:* /test:tenant | มีเฉพาะ `test:tenant` |

## Dependencies สำคัญ (metadata)

| โปรเจกต์ | Dependencies หลัก | DevDependencies หลัก |
|---|---|---|
| Core | next, react, pg, @vercel/postgres, jose, bcryptjs, googleapis, nodemailer, jspdf, exceljs, framer-motion, qrcode.react, zod? (ไม่มีใน deps list), dotenv | typescript, eslint, tailwindcss, tsx |
| Admin | next, react, pg, jose, bcryptjs, zod, mcp-handler, @modelcontextprotocol/server | typescript, eslint, tailwindcss, tsx |
| Contracts | (none runtime) | ajv, ajv-formats |
| MBSuite.Dev | react, react-dom, i18next, lucide-react | vite, typescript, tailwindcss, oxlint |
| FNB | next, react, prisma, @prisma/client, pg, jose, bcryptjs, zod, qrcode.react, @vercel/blob | typescript(native variant), eslint, tailwindcss, tsx |
| Hotel | next, react, prisma, @prisma/client, pg, jose, bcryptjs, zod, qrcode.react, @vercel/blob | typescript, eslint, tailwindcss, tsx |
| Pharmacy | next, react, prisma, @prisma/client, pg, jose, bcryptjs, zod, @vercel/blob | typescript, eslint, tailwindcss, tsx |
| Rental | next, react, prisma, @prisma/client, pg, jose, bcryptjs, zod, qrcode.react, @vercel/blob | typescript, eslint, tailwindcss, tsx |
| Retail | next, react, prisma, @prisma/client, pg, jose, bcryptjs, zod, @vercel/blob | typescript, eslint, tailwindcss, tsx |
| Service | next, react, prisma, @prisma/client, pg, jose, bcryptjs, zod, react-hook-form, @hookform/resolvers, qrcode.react, @vercel/blob | typescript, eslint, tailwindcss, tsx |

## สิ่งที่ต้องตรวจเพิ่มก่อนขาย IP (ทำได้ถัดไป)

1. **License report จริง** ต่อโปรเจกต์ (รวม transitive deps) และสรุปแพ็กเกจที่มีเงื่อนไขเสี่ยง (copyleft/unknown).
2. **ยืนยันเจ้าของโค้ด** (commit authorship/สัญญาจ้าง/ที่มาของโค้ดที่ AI ช่วย generate) ตามคำแนะนำที่ปรึกษากฎหมาย.
3. **ตรวจ assets**: ฟอนต์, โลโก้, รูป, icon, UI template, third-party SDK terms.
4. **ตัดสิน license ของผลงานที่จะโอน**: proprietary assignment หรือ license แบบอื่น; ให้สอดคล้องกับ LICENSE file ที่มีอยู่.
5. **แยกของที่ไม่ขาย**: Admin ภายใน/Contracts/MBSuite.Dev จะโอนหรือไม่โอนต้องระบุให้ชัด.
