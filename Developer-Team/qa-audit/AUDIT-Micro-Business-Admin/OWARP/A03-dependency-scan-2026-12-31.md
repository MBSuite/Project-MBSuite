# A03 — Dependency/Supply Chain Scan (MBA) — 2026-12-31

> MODE: DEV/ตรวจสอบเชิงหลักฐาน (read-only scan)  
> Scope: `00-PRODUCTS/Micro-Business-Admin` (local workspace)  
> วันที่: 2026-12-31

## คำสั่งที่รัน
- `npm audit --omit=dev`
- `npm audit`

## ผลสรุป

| Scan | ผล | หมายเหตุ |
|---|---|---|
| `npm audit --omit=dev` (production deps) | **found 0 vulnerabilities** | ไม่มี known vulnerability ใน prod dependency tree ตาม npm audit |
| `npm audit` (รวม dev deps) | **1 critical severity vulnerability** | `cross-spawn 7.0.0 - 7.1.0` (dev dependency chain) |

## รายละเอียด finding (dev)

- Package: `cross-spawn` 7.0.0 - 7.1.0 (ผ่าน dependency chain)
- Severity: critical (ตาม npm advisory)
- Advisories (ตาม npm audit output):
  - GHSA-ghv9-86vm-4v8m (Command injection on Windows when spawning batch files)
  - GHSA-m6qr-m48x-3xhh (Argument injection on Windows via backslashes before a double quote)
  - GHSA-w3gc-668g-rf8f (Command injection on Windows when the command is not a plain program name or path)
- npm แนะนำ: `npm audit fix`

## การตีความความเสี่ยง (เบื้องต้น)
- ผล production deps = 0 เป็นสัญญาณดีสำหรับ runtime surface โดยตรง
- finding ที่เหลืออยู่ใน dev dependency chain; ความเสี่ยง runtime production ต่ำกว่า แต่ยังควรแก้เพื่อ hygiene/SCA clean state
- ไม่ได้รัน `npm audit fix` ในรอบนี้ (มีผลเปลี่ยน lockfile/deps; ต้องตัดสินใจแยก)

## ข้อจำกัด
- npm audit ตรวจเฉพาะ known advisories ใน npm ecosystem; ไม่ครอบ SAST/secret scan/container/image/IaC
- ไม่ได้ยืนยันเวอร์ชันที่ deploy บน Vercel โดยตรงในรอบนี้ (อ้างอิงจาก workspace ปัจจุบัน)

## สถานะ L2-4
- L2-4.1: ✅ รัน scan จริงแล้ว
- L2-4.2: ✅ สรุปผลแล้ว (ไม่มี prod vuln; มี 1 critical dev-chain vuln ให้พิจารณาแก้)
