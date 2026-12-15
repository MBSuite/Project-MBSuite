#!/usr/bin/env python3
"""
BMSuite QA Audit CLI — เครื่องมือช่วยตรวจรับ UX ทั้ง 9 แอปแบบประหยัดโควตา AI
ใช้ Python standard library ล้วน เพื่อจัดการสถานะการตรวจ เช็คลิสต์ และรายงานผล
โดยไม่แตะโค้ดแอป, env, หรือ DB (เขียนเฉพาะใน Developer-Team/qa-audit/)
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import sys
from typing import Any

BASE_DIR = pathlib.Path(__file__).resolve().parent
PRODUCTS_DIR = BASE_DIR.parent.parent / "00-PRODUCTS"
STATE_FILE = BASE_DIR / "audit_state.json"
CHECKLIST_FILE = BASE_DIR / "QA-CHECKLIST.md"
REPORTS_DIR = BASE_DIR / "reports"

APPS_CONFIG: list[dict[str, str]] = [
    {
        "id": "core",
        "folder": "Micro-Business-Suite",
        "name": "Micro-Business-Suite (Core)",
        "business": "ระบบบัญชีกลาง / SME",
        "default_url": "https://micro-business-suite.vercel.app/",
    },
    {
        "id": "fnb",
        "folder": "Micro-Business-FNB",
        "name": "Micro-Business-FNB",
        "business": "ร้านอาหาร (QR/โต๊ะ/ครัว/แคชเชียร์)",
        "default_url": "https://micro-business-fnb.vercel.app/",
    },
    {
        "id": "hotel",
        "folder": "Micro-Business-Hotel",
        "name": "Micro-Business-Hotel",
        "business": "โรงแรม (ห้องพัก/จอง/แม่บ้าน)",
        "default_url": "",
    },
    {
        "id": "pharmacy",
        "folder": "Micro-Business-Pharmacy",
        "name": "Micro-Business-Pharmacy",
        "business": "ร้านขายยา (GPP/สต็อก/จ่ายยา)",
        "default_url": "",
    },
    {
        "id": "rental",
        "folder": "Micro-Business-Rental",
        "name": "Micro-Business-Rental",
        "business": "ห้องเช่า + คอนโด (สัญญา/ค่าเช่า/ซ่อม)",
        "default_url": "",
    },
    {
        "id": "retail",
        "folder": "Micro-Business-Retail",
        "name": "Micro-Business-Retail",
        "business": "ร้านโชวห่วย / POS",
        "default_url": "",
    },
    {
        "id": "service",
        "folder": "Micro-Business-Service",
        "name": "Micro-Business-Service",
        "business": "เต็นท์รถ / งานบริการ",
        "default_url": "",
    },
    {
        "id": "admin",
        "folder": "Micro-Business-Admin",
        "name": "Micro-Business-Admin",
        "business": "ศูนย์ควบคุมภายใน (Internal Admin)",
        "default_url": "",
    },
    {
        "id": "devsite",
        "folder": "MBSuite.Dev",
        "name": "MBSuite.Dev",
        "business": "เว็บเอกสาร / โบชัวแนะนำสินค้า",
        "default_url": "https://mb-suite-dev-pi.vercel.app/",
    },
]

STATUS_ICON = {
    "pending": "⬜",
    "in_progress": "🔄",
    "done": "✅",
    "blocked": "⛔",
    "skipped": "⏭️",
}

SEVERITY_ICON = {
    "Blocker": "🔴 Blocker",
    "Friction": "🟠 Friction",
    "Delight": "🟢 Delight",
}


def now_iso() -> str:
    return dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).strftime("%Y-%m-%d %H:%M:%S +07:00")


def discover_routes(folder_name: str) -> list[str]:
    """สแกน route ของแอปแบบ read-only จาก page.tsx หรือไฟล์ App.tsx (Vite)"""
    app_dir = PRODUCTS_DIR / folder_name
    if not app_dir.exists():
        return []

    routes: set[str] = set()
    for base_candidate in [app_dir / "src" / "app", app_dir / "app"]:
        if not base_candidate.exists():
            continue
        for page_file in base_candidate.rglob("page.tsx"):
            if "node_modules" in page_file.parts:
                continue
            rel = page_file.relative_to(base_candidate).parent
            parts = [p for p in rel.parts if not (p.startswith("(") and p.endswith(")"))]
            route = "/" + "/".join(parts) if parts else "/"
            routes.add(route)

    if not routes and folder_name == "MBSuite.Dev":
        routes.add("/")
        app_tsx = app_dir / "src" / "App.tsx"
        if app_tsx.exists():
            text = app_tsx.read_text(encoding="utf-8", errors="ignore")
            for marker in ["#", "section", "page"]:
                if marker in text:
                    break

    return sorted(routes)


def load_state() -> dict[str, Any]:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    return {"updated_at": now_iso(), "apps": {}}


def save_state(state: dict[str, Any]) -> None:
    state["updated_at"] = now_iso()
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def cmd_scan(_args: argparse.Namespace) -> None:
    state = load_state()
    apps_state = state.setdefault("apps", {})

    for cfg in APPS_CONFIG:
        app_id = cfg["id"]
        routes = discover_routes(cfg["folder"])
        existing = apps_state.get(app_id, {})
        existing_pages: dict[str, dict[str, Any]] = existing.get("pages", {})

        merged_pages: dict[str, dict[str, Any]] = {}
        for r in routes:
            if r in existing_pages:
                merged_pages[r] = existing_pages[r]
            else:
                merged_pages[r] = {
                    "status": "pending",
                    "clicks": None,
                    "hesitation": "",
                    "note": "",
                    "updated_at": "",
                }

        apps_state[app_id] = {
            "id": app_id,
            "folder": cfg["folder"],
            "name": cfg["name"],
            "business": cfg["business"],
            "url": existing.get("url") or cfg["default_url"],
            "role": existing.get("role", ""),
            "status": existing.get("status", "pending"),
            "pages": merged_pages,
            "missions": existing.get("missions", []),
        }

    save_state(state)
    generate_outputs(state)
    print(f"สแกนครบ {len(APPS_CONFIG)} แอปแล้ว และอัปเดต {CHECKLIST_FILE.name} เรียบร้อยครับ")


def cmd_start(args: argparse.Namespace) -> None:
    state = load_state()
    app = state["apps"].get(args.app)
    if not app:
        print(f"ไม่พบแอป '{args.app}' (รหัสที่ใช้ได้: {', '.join(state['apps'].keys())})", file=sys.stderr)
        sys.exit(1)

    if args.url:
        app["url"] = args.url
    if args.role:
        app["role"] = args.role
    if app["status"] == "pending":
        app["status"] = "in_progress"

    save_state(state)
    generate_outputs(state)
    print(f"อัปเดตสภาพแวดล้อม [{app['name']}]: URL={app['url'] or '-'} | Role={app['role'] or '-'}")


def cmd_mark_page(args: argparse.Namespace) -> None:
    state = load_state()
    app = state["apps"].get(args.app)
    if not app:
        print(f"ไม่พบแอป '{args.app}'", file=sys.stderr)
        sys.exit(1)

    pages = app.setdefault("pages", {})
    page = pages.setdefault(args.route, {"status": "pending", "clicks": None, "hesitation": "", "note": "", "updated_at": ""})
    page["status"] = args.status
    if args.note is not None:
        page["note"] = args.note
    page["updated_at"] = now_iso()

    all_statuses = {p["status"] for p in pages.values()}
    if all_statuses and all_statuses.issubset({"done", "skipped"}):
        app["status"] = "done"
    elif "blocked" in all_statuses and "pending" not in all_statuses and "in_progress" not in all_statuses:
        app["status"] = "blocked"
    elif app["status"] == "pending":
        app["status"] = "in_progress"

    save_state(state)
    generate_outputs(state)
    print(f"บันทึกหน้า {args.route} ของ {args.app} -> {args.status}")


def cmd_log_mission(args: argparse.Namespace) -> None:
    state = load_state()
    app = state["apps"].get(args.app)
    if not app:
        print(f"ไม่พบแอป '{args.app}'", file=sys.stderr)
        sys.exit(1)

    mission_entry = {
        "mission": args.mission,
        "done": args.done,
        "clicks": args.clicks,
        "hesitation": args.hesitation,
        "screen": args.screen,
        "severity": SEVERITY_ICON.get(args.severity, args.severity),
        "screenshot": args.screenshot or "",
        "stuck_step": args.stuck_step or "",
        "role": args.role or app.get("role", ""),
        "logged_at": now_iso(),
    }
    app.setdefault("missions", []).append(mission_entry)
    if app["status"] == "pending":
        app["status"] = "in_progress"

    save_state(state)
    generate_outputs(state)
    print(f"บันทึกภารกิจของ {args.app} เรียบร้อย: {args.mission} ({mission_entry['severity']})")


def cmd_status(_args: argparse.Namespace) -> None:
    state = load_state()
    print(f"=== สถานะ QA Audit ทั้ง 9 แอป (อัปเดต: {state.get('updated_at', '-')}) ===")
    total_pages = 0
    done_pages = 0
    total_missions = 0
    for cfg in APPS_CONFIG:
        app = state["apps"].get(cfg["id"])
        if not app:
            continue
        pages = app.get("pages", {})
        p_total = len(pages)
        p_done = sum(1 for p in pages.values() if p["status"] in ("done", "skipped"))
        p_blocked = sum(1 for p in pages.values() if p["status"] == "blocked")
        m_count = len(app.get("missions", []))
        total_pages += p_total
        done_pages += p_done
        total_missions += m_count
        icon = STATUS_ICON.get(app["status"], "⬜")
        print(
            f"- {icon} [{cfg['id']:8}] {app['name']:30} | หน้า: {p_done:2}/{p_total:2} "
            f"(ติด: {p_blocked}) | ภารกิจ: {m_count:2} | URL: {app.get('url') or 'ยังไม่ระบุ'}"
        )
    pct = (done_pages / total_pages * 100) if total_pages else 0.0
    print(f"รวมทั้งหมด: {done_pages}/{total_pages} หน้า ({pct:.1f}%) | บันทึกภารกิจแล้ว {total_missions} รายการ")


def cmd_next(_args: argparse.Namespace) -> None:
    state = load_state()
    for cfg in APPS_CONFIG:
        app = state["apps"].get(cfg["id"])
        if not app or app["status"] == "done":
            continue
        pending_pages = [r for r, p in app.get("pages", {}).items() if p["status"] in ("pending", "in_progress")]
        if pending_pages:
            print(f"จุดถัดไปสำหรับ Resume:")
            print(f"- แอป: {app['name']} (`{cfg['id']}`)")
            print(f"- URL: {app.get('url') or '<ยังไม่ได้ระบุ>'}")
            print(f"- หน้าที่ยังรอตรวจ ({len(pending_pages)} หน้า): {', '.join(pending_pages[:5])}")
            return
    print("ตรวจครบทุกหน้าของทั้ง 9 แอปแล้วครับ!")


def generate_outputs(state: dict[str, Any]) -> None:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    lines: list[str] = [
        "# 📋 Master QA Audit Checklist — BMSuite (9 เว็บแอปพลิเคชัน)",
        "",
        f"> **อัปเดตล่าสุด:** {state.get('updated_at', '-')}",
        "> **วิธีใช้เมื่อโควตาอัลหมด:** ดูตารางสรุปด้านล่างว่าแอปไหน/หน้าไหนยังเป็น `⬜` หรือ `🔄` แล้วรัน `python3 Developer-Team/qa-audit/qa_audit.py next` เพื่อทำต่อจากจุดเดิมโดยไม่ซ้ำซ้อน",
        "",
        "## 1. ภาพรวมทั้ง 9 แอป",
        "",
        "| # | รหัส | แอปพลิเคชัน | ธุรกิจ | สถานะ | หน้าเว็บ (เสร็จ/ทั้งหมด) | ภารกิจที่ตรวจแล้ว | URL ที่ตรวจ | รายงานละเอียด |",
        "|---|---|---|---|---|---|---|---|---|",
    ]

    total_pages = 0
    done_pages = 0
    total_missions = 0

    for idx, cfg in enumerate(APPS_CONFIG, start=1):
        app = state["apps"].get(cfg["id"], {})
        pages = app.get("pages", {})
        p_total = len(pages)
        p_done = sum(1 for p in pages.values() if p["status"] in ("done", "skipped"))
        m_count = len(app.get("missions", []))
        total_pages += p_total
        done_pages += p_done
        total_missions += m_count

        status_icon = STATUS_ICON.get(app.get("status", "pending"), "⬜")
        url_disp = f"`{app['url']}`" if app.get("url") else "*(รอระบุ URL)*"
        report_rel = f"reports/{cfg['id']}-UX-AUDIT.md"
        lines.append(
            f"| {idx} | `{cfg['id']}` | {app.get('name', cfg['name'])} | {cfg['business']} | "
            f"{status_icon} {app.get('status', 'pending')} | {p_done}/{p_total} | {m_count} | {url_disp} | "
            f"[{cfg['id']}-UX-AUDIT.md]({report_rel}) |"
        )

        write_app_report(cfg, app, REPORTS_DIR / f"{cfg['id']}-UX-AUDIT.md")

    pct = (done_pages / total_pages * 100) if total_pages else 0.0
    lines.extend([
        "",
        f"**ความคืบหน้ารวม:** `{done_pages}/{total_pages}` หน้า ({pct:.1f}%) · บันทึกผลภารกิจแล้ว `{total_missions}` รายการ",
        "",
        "---",
        "",
        "## 2. เช็คลิสต์รายหน้าแยกตามแอป",
        "",
    ])

    for cfg in APPS_CONFIG:
        app = state["apps"].get(cfg["id"], {})
        pages = app.get("pages", {})
        p_done = sum(1 for p in pages.values() if p["status"] in ("done", "skipped"))
        lines.append(f"### {STATUS_ICON.get(app.get('status', 'pending'), '⬜')} {cfg['name']} (`{cfg['id']}`) — {p_done}/{len(pages)} หน้า")
        lines.append("")
        if not pages:
            lines.append("- *(ไม่พบไฟล์ route อัตโนมัติ)*")
        else:
            for route, info in pages.items():
                icon = STATUS_ICON.get(info.get("status", "pending"), "⬜")
                note = f" — {info['note']}" if info.get("note") else ""
                lines.append(f"- [{ 'x' if info.get('status') in ('done', 'skipped') else ' ' }] {icon} `{route}`{note}")
        lines.append("")

    CHECKLIST_FILE.write_text("\n".join(lines), encoding="utf-8")


def write_app_report(cfg: dict[str, str], app: dict[str, Any], out_path: pathlib.Path) -> None:
    lines = [
        f"# UX Audit Report — {app.get('name', cfg['name'])}",
        "",
        f"- **รหัสแอป:** `{cfg['id']}`",
        f"- **ธุรกิจ:** {cfg['business']}",
        f"- **URL ที่ deploy จริง:** {app.get('url') or '<ยังไม่ได้ระบุ>'}",
        f"- **บทบาทผู้ใช้:** {app.get('role') or '<ยังไม่ได้ระบุ>'}",
        f"- **สถานะรวม:** {STATUS_ICON.get(app.get('status', 'pending'), '⬜')} `{app.get('status', 'pending')}`",
        "",
        "## ตารางผลตรวจรับต่อภารกิจ (Human UX Tester)",
        "",
        "| ภารกิจ | ทำเสร็จไหม | จำนวนคลิก | จุดที่งง (วินาทีที่เริ่มลังเล) | สิ่งที่เห็นบนจอ (คำพูด/ข้อความ) | ระดับ | Screenshot / Step ที่ค้าง |",
        "|---|---|---|---|---|---|---|",
    ]
    missions = app.get("missions", [])
    if not missions:
        lines.append("| *(ยังไม่มีบันทึกภารกิจ)* | - | - | - | - | - | - |")
    else:
        for m in missions:
            extra = " / ".join(x for x in [m.get("screenshot", ""), m.get("stuck_step", "")] if x) or "-"
            lines.append(
                f"| {m['mission']} | {m['done']} | {m['clicks']} | {m['hesitation']} | "
                f"{m['screen']} | {m['severity']} | {extra} |"
            )

    lines.extend([
        "",
        "## เช็คลิสต์รายหน้า",
        "",
        "| Route | สถานะ | หมายเหตุ | อัปเดตล่าสุด |",
        "|---|---|---|---|",
    ])
    for route, info in app.get("pages", {}).items():
        icon = STATUS_ICON.get(info.get("status", "pending"), "⬜")
        lines.append(f"| `{route}` | {icon} {info.get('status', 'pending')} | {info.get('note') or '-'} | {info.get('updated_at') or '-'} |")

    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="BMSuite QA Audit Tracker CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("scan", help="สแกนหน้าเว็บทั้ง 9 แอปและสร้าง/อัปเดตเช็คลิสต์")
    sub.add_parser("status", help="แสดงสรุปความคืบหน้าทั้ง 9 แอป")
    sub.add_parser("next", help="แสดงแอปและหน้าที่ต้องตรวจต่อ (Resume)")

    p_start = sub.add_parser("start", help="ตั้งค่า URL และ Role ก่อนเริ่มตรวจแอป")
    p_start.add_argument("--app", required=True)
    p_start.add_argument("--url", default="")
    p_start.add_argument("--role", default="")

    p_page = sub.add_parser("mark-page", help="อัปเดตสถานะของหน้าเว็บ")
    p_page.add_argument("--app", required=True)
    p_page.add_argument("--route", required=True)
    p_page.add_argument("--status", required=True, choices=["pending", "in_progress", "done", "blocked", "skipped"])
    p_page.add_argument("--note", default=None)

    p_log = sub.add_parser("log", help="บันทึกผลตรวจภารกิจ UX")
    p_log.add_argument("--app", required=True)
    p_log.add_argument("--mission", required=True)
    p_log.add_argument("--done", required=True, choices=["ใช่", "ไม่"])
    p_log.add_argument("--clicks", required=True, type=int)
    p_log.add_argument("--hesitation", required=True)
    p_log.add_argument("--screen", required=True)
    p_log.add_argument("--severity", required=True, choices=["Blocker", "Friction", "Delight"])
    p_log.add_argument("--screenshot", default="")
    p_log.add_argument("--stuck-step", default="")
    p_log.add_argument("--role", default="")

    p_exp = sub.add_parser("export", help="สร้างไฟล์เช็คลิสต์และรายงานใหม่จาก state")
    p_exp.set_defaults(func=lambda _a: generate_outputs(load_state()))

    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()
    dispatch = {
        "scan": cmd_scan,
        "status": cmd_status,
        "next": cmd_next,
        "start": cmd_start,
        "mark-page": cmd_mark_page,
        "log": cmd_log_mission,
        "export": lambda a: (generate_outputs(load_state()), print("Export เรียบร้อย")),
    }
    dispatch[args.command](args)


if __name__ == "__main__":
    main()
