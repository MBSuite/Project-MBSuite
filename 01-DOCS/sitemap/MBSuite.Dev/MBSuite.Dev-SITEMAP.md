# Site Map ละเอียด — MBSuite.Dev

> ตรวจซ้ำด้วย browser (local dev server) ณ 2026-12-21 หลัง commit `46d233e` · MODE: TESTER-RETEST · หลักฐานภาพ: `screenshots/<route>.png` ในโฟลเดอร์เดียวกับไฟล์นี้ (ครบ 24/24) · ทุกแถวในตารางมีลิงก์ไปภาพของหน้านั้น
> โปรเจกต์: `/home/neon13/workspace/services/next/MBSuite/00-PRODUCTS/MBSuite.Dev` (Vite + React + TypeScript SPA)
> URL ที่ตรวจ: `http://localhost:5188` (รัน `pnpm dev` จากโค้ดในเครื่อง) · Production ที่ตั้งไว้: https://mbsuite.dev
> หมายเหตุ: production อยู่ใต้ Vercel SSO protection จึงตรวจด้วยการเปิดจริงจากภายนอกไม่ได้ — รอบนี้ตรวจจาก build ในเครื่องแทน

## ไฟล์ที่ได้จากงานนี้

| สิ่งที่ขอ | ตำแหน่ง |
|---|---|
| Site map (เอกสารนี้) | `01-DOCS/sitemap/MBSuite.Dev/MBSuite.Dev-SITEMAP.md` |
| ภาพทุกหน้า | `01-DOCS/sitemap/MBSuite.Dev/screenshots/` (24 ภาพ PNG, full page) |
| Sitemap XML ของเว็บ | `MBSuite.Dev/public/sitemap.xml` → เสิร์ฟที่ `https://mbsuite.dev/sitemap.xml` |
| robots.txt | `MBSuite.Dev/public/robots.txt` (มีบรรทัด `Sitemap: https://mbsuite.dev/sitemap.xml`) |

## สรุป (หลังตรวจซ้ำ)

- **23 หน้าเข้าถึงได้จริง** + 1 ตัวอย่างหน้า 404 = 24 ภาพ: หน้าหลัก 1 · marketplace 1 · documents 3 · เอกสารสินค้า 7 · guide 1 · brochure 1 · articles 7 · terms 1 · privacy 1 · help 1 · 404 1
- แหล่ง routes จริง: `src/App.tsx` (path-based switch, ไม่มี router library)
- ✅ แก้ไขแล้ว: `/brochure` แสดงข้อความถูกต้อง (ไม่โชว์ key ดิบ) · path ที่ไม่มีจริงขึ้นหน้า **404 "ไม่พบหน้านี้"** · `/documents/products/nope` ขึ้น 404 (ไม่ตกไปหน้าคู่มือเงียบ ๆ)
- 🟠 ยังเหลือ: ลิงก์ Terms/Privacy/Help อยู่ที่ **footer** เท่านั้น ไม่ได้อยู่ใน **sidebar** (เว็บยังไม่มี sidebar)

## เช็ค 3 หน้าที่ต้องมี (Terms / Privacy / Support) + sidebar

| หน้า | มีหน้าแล้ว? | มีลิงก์แล้ว? | ลิงก์อยู่ใน sidebar? | หลักฐาน |
|---|---|---|---|---|
| Terms & Conditions `/terms` | ✅ มี | ✅ มี (footer → Resources) | ❌ ไม่ใช่ — อยู่ใน footer | [ภาพ](./screenshots/terms.png) |
| Privacy Policy `/privacy` | ✅ มี | ✅ มี (footer → Resources) | ❌ ไม่ใช่ — อยู่ใน footer | [ภาพ](./screenshots/privacy.png) |
| บริการช่วยเหลือ/สนับสนุน `/help` | ✅ มี | ✅ มี (footer → Resources) | ❌ ไม่ใช่ — อยู่ใน footer | [ภาพ](./screenshots/help.png) |
| Sidebar | ❌ เว็บนี้ไม่มี sidebar (เมนูเป็น top nav + mobile menu) | — | — | [home](./screenshots/home.png) |

> ยืนยันจากการเปิดหน้า `/nope`, `/documents/products/nope`, `/articles/nope` แล้วตรวจ DOM: ลิงก์ `/terms` `/privacy` `/help` ปรากฏโดยมี `FOOTER` เป็น container ทุกครั้ง ไม่มี `ASIDE`/`NAV`/sidebar
> ผล: **"มีลิงก์ทั้ง 3 หน้า" = ผ่านในส่วนที่มีลิงก์ · "อยู่ใน sidebar" = ยังไม่ผ่าน** (ต้องสร้าง sidebar หรือย้ายเมนู) — ยังไม่แก้ให้ เพราะโจทย์รอบนี้ให้ตรวจ/ยืนยันเท่านั้น

## ดัชนี 24 path → 24 ภาพ (1 path ต่อ 1 ภาพ)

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
| 21 | `/terms` | [terms.png](./screenshots/terms.png) |
| 22 | `/privacy` | [privacy.png](./screenshots/privacy.png) |
| 23 | `/help` | [help.png](./screenshots/help.png) |
| 24 | `/nope` (ตัวอย่าง 404) | [not-found.png](./screenshots/not-found.png) |

> ตรวจแล้ว: 24 path · 24 ไฟล์ภาพ · ลิงก์ไม่ซ้ำกันและทุกไฟล์มีลิงก์ (ไม่มีลิงก์เสีย ไม่มีภาพตกค้าง)

## Findings (สถานะหลังตรวจซ้ำ)

| ID | หน้า | สิ่งที่เห็นบนจอ | ระดับ | สถานะ |
|---|---|---|---|---|
| DEV-21-01 | ทุกหน้า | Terms/Privacy/Help มีหน้าและลิงก์แล้ว แต่ลิงก์อยู่ใน footer ไม่ได้อยู่ใน sidebar (เว็บไม่มี sidebar) | 🟠 Friction | 🟠 ค้าง (บางส่วนแก้แล้ว) |
| DEV-21-02 | `/brochure` | เดิมโชว์ key `documents.brochure.eyebrow` + markdown ดิบ — ตอนนี้ข้อความถูกต้องแล้ว | 🟠 Friction | ✅ แก้แล้ว (ยืนยันจากหน้าเปิดจริง) |
| DEV-21-03 | `/nope`, `/documents/products/nope` | เดิมตกไปหน้าหลัก/หน้าคู่มือ — ตอนนี้ขึ้น 404 "ไม่พบหน้านี้" | 🟠 Friction | ✅ แก้แล้ว |
| DEV-21-04 | `/marketplace`, `/guide`, `/brochure`, `/documents/*`, `/terms`, `/privacy`, `/help` | เนื้อหายาวเป็นพืด ไม่มี card/หัวข้อ/ระยะห่างที่อ่านง่าย | 🟠 Friction | 🟠 ค้าง |
| DEV-21-05 | `/articles/nope` | ขึ้น "ไม่พบบทความที่ต้องการ" (ไม่ใช้หน้า 404 กลาง) | 🟢 Delight | ✅ ใช้งานได้ (ข้อความต่างจาก 404 กลางเท่านั้น) |
| DEV-21-06 | ทุกหน้า ≤768px | เดิมไม่มีเมนูนำทางเลยบนมือถือ (ทั้ง `.header-nav` และปุ่ม ☰ ถูก `display:none`) | 🔴 Blocker | ✅ แก้แล้ว — ปุ่ม ☰ 44×44 เปิดเมนู 9 ลิงก์ (ทดสอบคลิกจริงที่ 375px) |

## 1) หน้าหลัก

| Route | หน้าคืออะไร (เห็นบนจอ) | สถานะ | หลักฐาน |
|---|---|---|---|
| `/` | Landing หลัก MBSuite — hero, ความสามารถ, โมดูล 7 แอป, ขั้นตอนใช้งาน, ราคา, คำถามที่พบบ่อย, CTA (section: `#capabilities` `#howitworks` `#pricing` `#faq` `#info`) | ✅ | [ภาพ](./screenshots/home.png) |

## 2) Marketplace

| Route | หน้าคืออะไร | สถานะ | หลักฐาน |
|---|---|---|---|
| `/marketplace` | รายการปลั๊กอิน/ส่วนขยาย MBSuite (Core, Retail, F&B, Integrations, Industry + add-on) | ✅ (DEV-21-04) | [ภาพ](./screenshots/marketplace.png) |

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
| `/brochure` | โบรชัวร์ MBSuite (ดีไซน์แบบพิมพ์ได้) | ✅ | [ภาพ](./screenshots/brochure.png) |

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

## 6) Legal / Help

| Route | หน้าคืออะไร | มีลิงก์จาก footer | อยู่ใน sidebar | หลักฐาน |
|---|---|---|---|---|
| `/terms` | ข้อกำหนดการให้บริการ (10 หัวข้อ) | ✅ | ❌ | [ภาพ](./screenshots/terms.png) |
| `/privacy` | นโยบายความเป็นส่วนตัว | ✅ | ❌ | [ภาพ](./screenshots/privacy.png) |
| `/help` | ช่วยเหลือและสนับสนุน (ช่องทางติดต่อ) | ✅ | ❌ | [ภาพ](./screenshots/help.png) |
| `/nope` (ตัวอย่าง path ที่ไม่มี) | 404 "ไม่พบหน้านี้" | — | — | [ภาพ](./screenshots/not-found.png) |

## 7) Mobile check (375px + 320px) — MWG `form-factor-adaptation` / `responsive-design` / `navbar`

ภาพ mobile ทุกหน้า: `screenshots/mobile/` (24 หน้า + `menu-open.png`)

| เกณฑ์ (Modern Web Guidance) | ผล | หลักฐาน |
|---|---|---|
| ไม่มี horizontal overflow ที่ 375px (ทุกหน้า) | ✅ 24/24 | `screenshots/mobile/*.png` |
| Reflow ได้ที่ 320px (WCAG 1.4.10) | ✅ 24/24 ไม่มี overflow | วัด `scrollWidth <= innerWidth` |
| เมนูบนมือถือเปิดได้ | 🔴 เดิมพัง → ✅ แก้แล้ว | เดิมปุ่ม ☰ ถูกซ่อนด้วย `display:none` พร้อม `.header-nav` ทำให้มือถือไม่มีเมนูเลย — แก้ใน `src/App.css` แล้ว ทดสอบคลิกจริง: ปุ่ม 44×44 เปิดได้ 9 ลิงก์ (รวม Terms/Privacy/Help) สูง 44px ทุกอัน |
| Tap target ≥ 44px บนจอสัมผัส | 🟠 ดีขึ้นมาก | nav/footer/ปุ่มหลักผ่านแล้ว · ยังเหลือลิงก์ในเนื้อหา/Catalog/TOC ขนาดสูง 18–26px (ส่วนใหญ่เป็นลิงก์ในประโยคที่ WCAG ยกเว้น) |
| Viewport meta | ✅ มี `width=device-width, initial-scale=1.0` | `index.html` (ไม่มี `viewport-fit=cover` — ยังไม่จำเป็นเพราะไม่ได้วาดขอบจอ) |
| ติดตั้งเป็น mobile app (PWA) ได้ | ❌ ไม่มี | ไม่มี `manifest.webmanifest`, service worker หรือ `theme-color` — เว็บนี้เป็น responsive website ไม่ใช่แอปที่ติดตั้งได้ |

> สรุป: ทุกหน้าแสดงบนมือถือได้ (ไม่มี overflow, เมนูใช้งานได้หลังแก้) แต่ยังไม่ใช่ "mobile app" แบบติดตั้งได้ และลิงก์เล็ก ๆ ในเนื้อหายังเตี้ยกว่า 44px

## โฟลเดอร์ที่เก็บรูปภาพของเว็บนี้

| โฟลเดอร์ | มีอะไร | ใช้ที่หน้า |
|---|---|---|
| `MBSuite.Dev/public/` | logo, favicon, ภาพชุดสินค้า (Service/Retail/F&B/Hotel/Rental/Pharmacy), hero mockup, header*.jpeg, mockup SVG/PNG | ทุกหน้า (Header/Footer ใช้ `/logo.png`) · หน้าหลัก · brochure · marketplace |
| `MBSuite.Dev/public/2dbarcodes_GW/` | QR code ขนาด S/M/L | footer ทุกหน้า |
| `MBSuite.Dev/src/assets/` | `hero.png` | ประกอบใน build (Vite hash) |
| `MBSuite.Dev/src/assets/mockups/` | invoice / receipt / reports mockup PNG | ประกอบใน build |
| `MBSuite.Dev/dist/assets/` | ไฟล์ที่ build แล้ว (hash ชื่อ) | production build |
| `01-DOCS/sitemap/MBSuite.Dev/screenshots/` | ภาพหน้าจอทุกหน้า (หลักฐานชุดนี้) | เอกสารนี้ |

## หมายเหตุการตรวจ

- ทุกหน้าตรวจด้วยการเปิด URL จริงใน browser แล้วถ่ายภาพ full page (ไม่ใช้ curl/script ตัดสิน UX)
- ภาษาเริ่มต้นของเว็บคือ `th` (สลับ en ได้จากปุ่ม EN)
- รอบนี้ถ่ายภาพใหม่ทั้งชุดหลัง commit `46d233e` เพื่อให้ภาพตรงกับโค้ดล่าสุด
