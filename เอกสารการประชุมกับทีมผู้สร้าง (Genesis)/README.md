# เอกสารการประชุมกับทีมผู้สร้าง (Genesis)

## อ่านก่อน
1. `STATUS.md` — สถานะปัจจุบัน/งาน active
2. `2026-12-14-แผน-MBS-MCP-Server-รวมฉบับ.md` — แผน MCP ที่รอรีวิว

## กติกากันสับสน
- เอกสารที่เป็นรอบเก่า/ถูกแทนที่แล้วให้ย้ายเข้า `_archive/`
- ห้ามเปิดงานจากไฟล์ใน `_archive/` โดยไม่สร้าง task/แผนใหม่ที่อ้างอิงชัดเจน
- งานค้างเชิงเทคนิคให้ยึด `Developer-Team/dev-queue/PLAN-2026-12-13.md` เป็น source of truth

Micro-Business-Suite	Next.js (next build)	LINKED → micro-business-suite (team team_pyUC3...)
Micro-Business-FNB	Next.js	LINKED → micro-business-fnb.vercel.app
Micro-Business-Retail	Next.js	LINKED → micro-business-retail.vercel.app
Micro-Business-Hotel	Next.js	LINKED → micro-business-hotel.vercel.app
Micro-Business-Service	Next.js	LINKED → micro-micro-business-service.vercel.app
Micro-Business-Rental	Next.js	LINKED → micro-business-rental.vercel.app
Micro-Business-Admin	Next.js LINKED → micro-business-admin.vercel.app
Micro-Business-Pharmacy	Next.js LINKED → micro-business-pharmacy.vercel.app
MBSuite.Dev	Vite (tsc -b && vite build)	LINKED → mb-suite-dev-pi.vercel.app
Micro-Business-Contracts	package/library (@mbs/contracts, ไม่มี build/dev script)	NO_LINK (ไม่น่ามี deploy target แบบแอป) ไม่มี

