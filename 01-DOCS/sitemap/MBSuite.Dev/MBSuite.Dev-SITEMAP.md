# Site Map ละเอียด — MBSuite.Dev

> ตรวจจริงด้วย browser (local dev server) ณ 2026-12-21 · MODE: TESTER · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 20/20) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> โปรเจกต์: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/MBSuite.Dev` (Vite + React + TypeScript SPA)
> URL ที่ตรวจ: `http://localhost:5188` (รัน `pnpm dev` จากโค้ดในเครื่อง) · Production ที่ตั้งไว้: https://mbsuite.dev
> หมายเหตุ: production อยู่ใต้ Vercel SSO protection จึงตรวจด้วยการเปิดจริงจากภายนอกไม่ได้ — รอบนี้ตรวจจาก build ในเครื่องแทน

## ไฟล์ที่ได้จากงานนี้

| สิ่งที่ขอ | ตำแหน่ง |
|---|---|
| Site map (เอกสารนี้) | `01-DOCS/sitemap/MBSuite.Dev/MBSuite.Dev-SITEMAP.md` |
| ภาพทุกหน้า | `01-DOCS/sitemap/MBSuite.Dev/screenshots/` (20 ภาพ PNG, full page) |
| Sitemap XML ของเว็บ | `MBSuite.Dev/public/sitemap.xml` → เสิร์ฟที่ `https://mbsuite.dev/sitemap.xml` |
| robots.txt | `MBSuite.Dev/public/robots.txt` (เพิ่มบรรทัด `Sitemap: https://mbsuite.dev/sitemap.xml`) |

## สรุป

- **20 หน้า** ที่เข้าถึงได้จริง: หน้าหลัก 1 · marketplace 1 · documents 3 · เอกสารสินค้า 7 · guide 1 · brochure 1 · articles 7 (หน้ารวม + 6 slug)
- แหล่ง routes จริง: `src/App.tsx` (path-based switch, ไม่มี router library)
- เปิดจริงครบทั้ง 20 หน้า · ✅ โหลดได้ทุกหน้า · 🟠 พบปัญหา UX 3 เรื่อง (ด้านล่าง)
- ❌ **ไม่พบหน้า Terms / Privacy / Support-Help เลยแม้แต่หน้าเดียว และเว็บนี้ไม่มี sidebar** (ดูหัวข้อ "เช็ค 3 หน้าที่ต้องมี")

## ดัชนี 20 path → 20 ภาพ (1 path ต่อ 1 ภาพ)

| # | Path | ภาพ |
|---|---|---|
| 1 | `/` | [home.png](./screenshots/home.png) |
| 2 | `/marketplace` | [marketplace.png](./screenshots/marketplace.png) |
| 3 | `/documents` | [documents.png](./screenshots/documents.png) |
| 4 | `/documents/products` | [documents__products.png](./screenshots/documents__products.png) |
| 5 | `/documents/products/micro-business-suite` | [documents__products__micro-business-suite.png](./screenshots/documents__products__micro-business-suite.png) |
| 6 | `/documents/products/micro-business-hotel` | [documents__products__micro-business-hotel.png](./screenshots/documents__products__micro-business-hotel.png) |
| 7 | `/documents/products/micro-business-pharmacy` | [documents__products__micro-business-pharmacy.png](./screenshots/documents__products__micro-business-pharmacy.png) |
| 8 | `/documents/products/micro-business-rental` | [documents__products__micro-business-rental.png](./screenshots/documents__products__micro-business-rental.png) |
| 9 | `/documents/products/micro-business-service` | [documents__products__micro-business-service.png](./screenshots/documents__products__micro-business-service.png) |
| 10 | `/documents/products/micro-business-retail` | [documents__products__micro-business-retail.png](./screenshots/documents__products__micro-business-retail.png) |
| 11 | `/documents/products/micro-business-fnb` | [documents__products__micro-business-fnb.png](./screenshots/documents__products__micro-business-fnb.png) |
| 12 | `/guide` | [guide.png](./screenshots/guide.png) |
| 13 | `/brochure` | [brochure.png](./screenshots/brochure.png) |
| 14 | `/articles` | [articles.png](./screenshots/articles.png) |
| 15 | `/articles/repair-job-profit-costs` | [articles__repair-job-profit-costs.png](./screenshots/articles__repair-job-profit-costs.png) |
| 16 | `/articles/construction-project-cost-control` | [articles__construction-project-cost-control.png](./screenshots/articles__construction-project-cost-control.png) |
| 17 | `/articles/payroll-month-end-checklist` | [articles__payroll-month-end-checklist.png](./screenshots/articles__payroll-month-end-checklist.png) |
| 18 | `/articles/purchase-request-to-order-workflow` | [articles__purchase-request-to-order-workflow.png](./screenshots/articles__purchase-request-to-order-workflow.png) |
| 19 | `/articles/sales-quotation-follow-up` | [articles__sales-quotation-follow-up.png](./screenshots/articles__sales-quotation-follow-up.png) |
| 20 | `/articles/inventory-item-codes-units` | [articles__inventory-item-codes-units.png](./screenshots/articles__inventory-item-codes-units.png) |

> ตรวจแล้ว: 20 path · 20 ไฟล์ภาพ · ลิงก์ไม่ซ้ำกันและทุกไฟล์มีลิงก์ (ไม่มีลิงก์เสีย ไม่มีภาพตกค้าง)

## Findings (พบจริงวันนี้)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | เกณฑ์ตรวจรับ |
|---|---|---|---|---|
| DEV-21-01 | ทุกหน้า | ไม่มีหน้า Terms, Privacy, Support/Help และไม่มี sidebar — เมนูเป็น top nav 6 ลิงก์ (ความสามารถ · เริ่มใช้ยังไง · ราคา · บทความ · เอกสาร · คำถามที่พบบ่อย) ไม่มีลิงก์ legal/support ที่ footer ด้วย | 🔴 Blocker | ต้องมี 3 หน้าและลิงก์ทั้ง 3 อยู่ใน sidebar |
| DEV-21-02 | `/brochure` | หัวข้อขึ้นเป็น key ดิบ `documents.brochure.eyebrow` และเนื้อหาแสดงเครื่องหมาย markdown ดิบ (`# MBSuite ...`, `* ...`) แทนการจัดรูปแบบ | 🟠 Friction | ข้อความต้องถูกแปลและจัดรูปแบบ ไม่โชว์ key/สัญลักษณ์ดิบ |
| DEV-21-03 | `/nope` (path ที่ไม่มีจริง) | แสดงหน้าหลักแทน 404 (HTTP 200) — `/documents/products/nope` ก็ตกไปหน้าคู่มือสินค้าเงียบ ๆ | 🟠 Friction | path ที่ไม่มีต้องมีหน้า "ไม่พบหน้า" หรือ redirect ที่ชัดเจน |
| DEV-21-04 | `/marketplace`, `/guide`, `/brochure`, `/documents/*` | เนื้อหายาวแต่ไม่มี card/หัวข้อ/ระยะห่างที่อ่านง่าย (ข้อความไหลเป็นพืด) | 🟠 Friction | ต้องมี hierarchy (หัวข้อ, การ์ด, ระยะห่าง) อ่านง่ายใน 3 วินาที |

## เช็ค 3 หน้าที่ต้องมี (Terms / Privacy / Support) + sidebar

| หน้า | ลิงก์ใน sidebar | หลักฐานในโค้ด/ภาพ | ผล |
|---|---|---|---|
| Terms & Conditions | ❌ ไม่มี | ไม่มี route/ลิงก์ `terms` ใน `src/` · `Header.tsx` มีแค่ 6 เมนู | ❌ ไม่มี |
| Privacy Policy | ❌ ไม่มี | ไม่มี route/ลิงก์ `privacy` ใน `src/` | ❌ ไม่มี |
| บริการช่วยเหลือ/สนับสนุน | ❌ ไม่มี | ไม่มี route `help`/`support` · ช่องทางติดต่อมีเฉพาะ Discord/Facebook/QR ที่ footer | ❌ ไม่มี |
| Sidebar ที่ใส่ลิงก์ได้ | ❌ ไม่มี sidebar | เมนูเป็น top nav + mobile menu เท่านั้น | ❌ ไม่มี |

> ข้อสรุป: **MBSuite.Dev ยังขาดทั้ง 3 หน้าและไม่มี sidebar** — แจ้งพี่ฆังตามเงื่อนไข (ยังไม่ได้สร้างให้ เพราะโจทย์รอบนี้ให้ตรวจ/แจ้งเท่านั้น)

## 1) หน้าหลัก

| Route | หน้าคืออะไร (เห็นบนจอ) | สถานะ | หลักฐาน |
|---|---|---|---|
| `/` | Landing หลัก MBSuite — hero, ความสามารถ, โมดูล 7 แอป, ขั้นตอนใช้งาน, ราคา, คำถามที่พบบ่อย, CTA (section: `#capabilities` `#howitworks` `#pricing` `#faq` `#info`) | ✅ | [ภาพ](./screenshots/home.png) |

## 2) Marketplace

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/marketplace` | รายการปลั๊กอิน/ส่วนขยาย MBSuite (Core, Retail, F&B, Integrations, Industry + add-on ต่าง ๆ) | ✅ (DEV-21-04) | [ภาพ](./screenshots/marketplace.png) |

## 3) เอกสาร (Documents)

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/documents` | ศูนย์รวมเอกสาร — คู่มือเริ่มต้น, โบรชัวร์, คู่มือเลือก 7 โปรแกรม | ✅ | [ภาพ](./screenshots/documents.png) |
| `/documents/products` | รายการคู่มือสำหรับลูกค้า (นักบัญชี/เจ้าของกิจการ) | ✅ | [ภาพ](./screenshots/documents__products.png) |
| `/documents/products/:slug` | หน้ารายละเอียดคู่มือสินค้า (dynamic — 7 slug ด้านล่าง) | ✅ | ดูแถวถัดไป |

### คู่มือสินค้า 7 หน้า (`src/data/customerDocs.ts`)

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/documents/products/micro-business-suite` | คู่มือ Core — ระบบบัญชีและบริหารธุรกิจ | ✅ | [ภาพ](./screenshots/documents__products__micro-business-suite.png) |
| `/documents/products/micro-business-hotel` | คู่มือ Hotel | ✅ | [ภาพ](./screenshots/documents__products__micro-business-hotel.png) |
| `/documents/products/micro-business-pharmacy` | คู่มือ Pharmacy | ✅ | [ภาพ](./screenshots/documents__products__micro-business-pharmacy.png) |
| `/documents/products/micro-business-rental` | คู่มือ Rental | ✅ | [ภาพ](./screenshots/documents__products__micro-business-rental.png) |
| `/documents/products/micro-business-service` | คู่มือ Service | ✅ | [ภาพ](./screenshots/documents__products__micro-business-service.png) |
| `/documents/products/micro-business-retail` | คู่มือ Retail | ✅ | [ภาพ](./screenshots/documents__products__micro-business-retail.png) |
| `/documents/products/micro-business-fnb` | คู่มือ F&B | ✅ | [ภาพ](./screenshots/documents__products__micro-business-fnb.png) |

## 4) Guide / Brochure

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/guide` | คู่มือใช้งาน MBSuite ตามงานจริง (6 บท + หน้าติดต่อ) | ✅ (DEV-21-04) | [ภาพ](./screenshots/guide.png) |
| `/brochure` | โบรชัวร์ MBSuite (ดีไซน์แบบพิมพ์ได้) | 🟠 DEV-21-02 | [ภาพ](./screenshots/brochure.png) |

## 5) Articles

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/articles` | หน้ารวมบทความ | ✅ | [ภาพ](./screenshots/articles.png) |
| `/articles/repair-job-profit-costs` | งานซ่อมมีกำไรจริงไหม (มีทั้ง th/en) | ✅ | [ภาพ](./screenshots/articles__repair-job-profit-costs.png) |
| `/articles/construction-project-cost-control` | ติดตามต้นทุนโครงการก่อสร้าง | ✅ | [ภาพ](./screenshots/articles__construction-project-cost-control.png) |
| `/articles/payroll-month-end-checklist` | เช็กลิสต์ปิดเงินเดือนสิ้นเดือน | ✅ | [ภาพ](./screenshots/articles__payroll-month-end-checklist.png) |
| `/articles/purchase-request-to-order-workflow` | ใบขอซื้อ → ใบสั่งซื้อ | ✅ | [ภาพ](./screenshots/articles__purchase-request-to-order-workflow.png) |
| `/articles/sales-quotation-follow-up` | ติดตามใบเสนอราคา | ✅ | [ภาพ](./screenshots/articles__sales-quotation-follow-up.png) |
| `/articles/inventory-item-codes-units` | รหัสสินค้าและหน่วยนับ | ✅ | [ภาพ](./screenshots/articles__inventory-item-codes-units.png) |

> 6 slug × 2 ภาษา (th/en) = 12 เนื้อหา แต่เป็น path เดียวกัน (`getArticleBySlug(slug, language)`)

## โฟลเดอร์ที่เก็บรูปภาพของเว็บนี้

| โฟลเดอร์ | มีอะไร | ใช้ที่หน้า |
|---|---|---|
| `MBSuite.Dev/public/` | logo, favicon, ภาพชุดสินค้า (Service/Retail/F&B/Hotel/Rental/Pharmacy), hero mockup, header*.jpeg, mockup SVG/PNG, product jpeg | ทุกหน้า (Header/Footer ใช้ `/logo.png`) · หน้าหลัก (PluginsModules) · brochure · marketplace |
| `MBSuite.Dev/public/2dbarcodes_GW/` | QR code ขนาด S/M/L | footer ทุกหน้า (ใช้ `S_...png`) |
| `MBSuite.Dev/src/assets/` | `hero.png` | ประกอบใน build (Vite hash) |
| `MBSuite.Dev/src/assets/mockups/` | invoice / receipt / reports mockup PNG | ประกอบใน build |
| `MBSuite.Dev/dist/assets/` | ไฟล์ที่ build แล้ว (hash ชื่อ) | production build |
| `01-DOCS/sitemap/MBSuite.Dev/screenshots/` | ภาพหน้าจอทุกหน้า (หลักฐานชุดนี้) | เอกสารนี้ |

## หมายเหตุการตรวจ

- ทุกหน้าตรวจด้วยการเปิด URL จริงใน browser แล้วถ่ายภาพ full page (ไม่ใช้ curl/script ตัดสิน UX)
- ภาษาเริ่มต้นของเว็บคือ `th` (สลับ en ได้จากปุ่ม EN)
- path ที่ไม่มีจริง `/nope` คืนหน้าหลัก (200) ไม่ใช่ 404 → บันทึกเป็น DEV-21-03
