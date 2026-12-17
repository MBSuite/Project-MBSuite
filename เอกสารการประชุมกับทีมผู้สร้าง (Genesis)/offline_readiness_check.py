#!/usr/bin/env python3
"""Offline readiness checker for MBSuite (stdlib only).

Run this when internet is unavailable to collect local evidence.
It does NOT modify source code, does NOT install packages, and does NOT call network APIs.

Usage:
  cd /home/neon13/workspace/services/next/MBSuite
  python3 "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py"

Optional:
  --run-safe-commands   Run selected local checks (typecheck/lint/tests) that are already installed locally.
                        This may take several minutes. No network installs are performed.
  --run-builds          Also run local "next build" per repo (slower; may fail offline if a
                        build step fetches remote fonts/assets). Builds write into .next/ only.
  --max-command-seconds 180
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import platform
import socket
import subprocess
import sys
from pathlib import Path

REPOS = [
    "Micro-Business-Suite",
    "Micro-Business-Admin",
    "Micro-Business-Contracts",
    "MBSuite.Dev",
    "Micro-Business-FNB",
    "Micro-Business-Hotel",
    "Micro-Business-Pharmacy",
    "Micro-Business-Rental",
    "Micro-Business-Retail",
    "Micro-Business-Service",
]

EXPECTED_DOCS = [
    "README.md",
    "MANIFEST.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/GENESIS-HANDOFF-DETAIL.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/discuss.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/EVIDENCE-PLAN-AND-LOG.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/GENESIS-READINESS-CHECKLIST.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OWNER-DECISION-SHEET-2026-12-15.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OFFLINE-PILOT-ACCEPTANCE-TEST.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/OFFLINE-CHECK-README.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/offline_readiness_check.py",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/PRICE-CONSISTENCY-AUDIT.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/DEFECT-REGISTER.md",
    "เอกสารการประชุมกับทีมผู้สร้าง (Genesis)/GENESIS-MEETING-AGENDA-AND-TALK-TRACK.md",
]

SAFE_COMMANDS = {
    "Micro-Business-Contracts": [["npm", "run", "validate"]],
    "Micro-Business-Admin": [["pnpm", "test"], ["pnpm", "typecheck"], ["pnpm", "lint"]],
    "MBSuite.Dev": [["pnpm", "lint"], ["pnpm", "build"]],
    "Micro-Business-Retail": [["pnpm", "typecheck"], ["pnpm", "lint"]],
    "Micro-Business-Service": [["pnpm", "typecheck"], ["pnpm", "lint"]],
    "Micro-Business-FNB": [["pnpm", "typecheck"], ["pnpm", "lint"]],
    "Micro-Business-Hotel": [["pnpm", "typecheck"], ["pnpm", "lint"]],
    "Micro-Business-Rental": [["pnpm", "typecheck"], ["pnpm", "lint"]],
    "Micro-Business-Pharmacy": [["pnpm", "typecheck"], ["pnpm", "lint"]],
    "Micro-Business-Suite": [["pnpm", "typecheck"], ["pnpm", "lint"], ["npm", "test"]],
}

# Builds are opt-in: they are stronger evidence than typecheck, but a build that
# fetches remote fonts/assets can fail when the machine is offline. Record the
# failure honestly instead of treating it as a product defect.
BUILD_COMMANDS = {name: [["pnpm", "build"]] for name in REPOS}


def now_iso() -> str:
    return dt.datetime.now().astimezone().isoformat(timespec="seconds")


def run(cmd: list[str], cwd: Path, timeout: int = 30) -> dict:
    try:
        p = subprocess.run(cmd, cwd=str(cwd), text=True, capture_output=True, timeout=timeout)
        return {
            "cmd": cmd,
            "cwd": str(cwd),
            "exit_code": p.returncode,
            "ok": p.returncode == 0,
            "stdout_tail": "\n".join(p.stdout.splitlines()[-20:]),
            "stderr_tail": "\n".join(p.stderr.splitlines()[-20:]),
        }
    except Exception as e:  # noqa: BLE001
        return {"cmd": cmd, "cwd": str(cwd), "exit_code": None, "ok": False, "error": str(e)}


def check_network_dns() -> dict:
    # Informational only. Failure is expected when offline.
    result = {"dns_lookup_ok": False, "detail": None}
    try:
        ip = socket.gethostbyname("example.com")
        result["dns_lookup_ok"] = True
        result["detail"] = f"resolved example.com -> {ip} (network may be available)"
    except Exception as e:  # noqa: BLE001
        result["detail"] = f"dns lookup failed: {e} (expected when offline)"
    return result


def load_package_json(path: Path) -> dict | None:
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text())
    except Exception:
        return {"_parse_error": True}


def repo_report(root: Path, name: str, run_safe: bool, run_builds: bool, max_cmd_seconds: int) -> dict:
    repo = root / "00-PRODUCTS" / name
    r: dict = {"name": name, "path": str(repo), "exists": repo.exists()}
    if not repo.exists():
        return r
    r["has_node_modules"] = (repo / "node_modules").exists()
    r["has_env_example"] = (repo / ".env.example").exists() or (repo / "env.example").exists()
    r["has_license_file"] = any((repo / f).exists() for f in ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING"])
    pkg = load_package_json(repo / "package.json")
    r["has_package_json"] = pkg is not None and "_parse_error" not in pkg
    scripts = (pkg or {}).get("scripts", {}) if isinstance(pkg, dict) else {}
    r["scripts"] = {
        "test": "test" in scripts,
        "test_tenant": "test:tenant" in scripts,
        "typecheck": "typecheck" in scripts,
        "lint": "lint" in scripts,
        "build": "build" in scripts,
    }
    r["license_field"] = (pkg or {}).get("license") if isinstance(pkg, dict) else None
    r["private"] = (pkg or {}).get("private") if isinstance(pkg, dict) else None
    # git (local only)
    r["git_head"] = run(["git", "-C", str(repo), "log", "-1", "--format=%h %ad %s", "--date=short"], root)
    st = run(["git", "-C", str(repo), "status", "--short"], root)
    lines = [l for l in st.get("stdout_tail", "").splitlines() if l.strip()]
    r["git_dirty_count"] = len(lines)
    r["git_dirty_sample"] = lines[:10]
    # prisma
    prisma = repo / "prisma"
    r["has_prisma_schema"] = (prisma / "schema.prisma").exists()
    r["has_prisma_migrations"] = (prisma / "migrations").exists()
    # safe commands
    r["command_results"] = []
    if run_safe and r["has_node_modules"]:
        for cmd in SAFE_COMMANDS.get(name, []):
            r["command_results"].append(run(cmd, repo, timeout=max_cmd_seconds))
    elif run_safe and not r["has_node_modules"]:
        r["command_results"].append({"cmd": None, "ok": False, "error": "node_modules missing; skipped local commands"})
    r["build_results"] = []
    if run_builds and r["has_node_modules"] and r["scripts"].get("build"):
        for cmd in BUILD_COMMANDS.get(name, []):
            r["build_results"].append(run(cmd, repo, timeout=max_cmd_seconds))
    return r


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=None, help="MBSuite root (default: auto)")
    ap.add_argument("--run-safe-commands", action="store_true")
    ap.add_argument("--run-builds", action="store_true")
    ap.add_argument("--max-command-seconds", type=int, default=180)
    args = ap.parse_args()

    script = Path(__file__).resolve()
    root = Path(args.root).resolve() if args.root else script.parents[1]
    out_dir = script.parent / "offline-check-logs"
    out_dir.mkdir(parents=True, exist_ok=True)
    ts = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    json_path = out_dir / f"offline-check-{ts}.json"
    md_path = out_dir / f"offline-check-{ts}.md"

    report = {
        "generated_at": now_iso(),
        "root": str(root),
        "script": str(script),
        "platform": platform.platform(),
        "python": sys.version,
        "network_probe_informational": check_network_dns(),
        "run_safe_commands": args.run_safe_commands,
        "run_builds": args.run_builds,
        "repos": [],
        "docs": [],
    }

    for rel in EXPECTED_DOCS:
        p = root / rel
        report["docs"].append({"path": rel, "exists": p.exists(), "size": p.stat().st_size if p.exists() else None})

    for name in REPOS:
        report["repos"].append(
            repo_report(root, name, args.run_safe_commands, args.run_builds, args.max_command_seconds)
        )

    # summary
    repos = report["repos"]
    summary = {
        "repos_present": sum(1 for r in repos if r.get("exists")),
        "repos_total": len(repos),
        "repos_with_node_modules": sum(1 for r in repos if r.get("has_node_modules")),
        "repos_with_env_example": sum(1 for r in repos if r.get("has_env_example")),
        "repos_with_test_script": sum(1 for r in repos if r.get("scripts", {}).get("test")),
        "repos_with_test_tenant_script": sum(1 for r in repos if r.get("scripts", {}).get("test_tenant")),
        "repos_with_license_file": sum(1 for r in repos if r.get("has_license_file")),
        "docs_present": sum(1 for d in report["docs"] if d.get("exists")),
        "docs_total": len(report["docs"]),
        "command_runs": sum(len(r.get("command_results", [])) for r in repos),
        "command_pass": sum(1 for r in repos for c in r.get("command_results", []) if c.get("ok") is True),
        "command_fail": sum(1 for r in repos for c in r.get("command_results", []) if c.get("ok") is False),
        "build_runs": sum(len(r.get("build_results", [])) for r in repos),
        "build_pass": sum(1 for r in repos for c in r.get("build_results", []) if c.get("ok") is True),
        "build_fail": sum(1 for r in repos for c in r.get("build_results", []) if c.get("ok") is False),
    }
    report["summary"] = summary

    json_path.write_text(json.dumps(report, ensure_ascii=False, indent=2))

    lines = []
    lines.append(f"# Offline Readiness Check")
    lines.append("")
    lines.append(f"- Generated: {report['generated_at']}")
    lines.append(f"- Root: `{root}`")
    lines.append(f"- Network probe (informational): {report['network_probe_informational']['detail']}")
    lines.append(f"- Ran safe local commands: {args.run_safe_commands}")
    lines.append(f"- Ran builds: {args.run_builds}")
    lines.append("")
    lines.append("## Summary")
    for k, v in summary.items():
        lines.append(f"- {k}: {v}")
    lines.append("")
    lines.append("## Docs")
    for d in report["docs"]:
        lines.append(f"- {'OK' if d['exists'] else 'MISSING'} {d['path']}")
    lines.append("")
    lines.append("## Repos")
    for r in repos:
        lines.append(f"### {r['name']}")
        lines.append(f"- exists: {r.get('exists')}")
        if not r.get("exists"):
            continue
        lines.append(f"- node_modules: {r.get('has_node_modules')}")
        lines.append(f"- env_example: {r.get('has_env_example')}")
        lines.append(f"- license_file: {r.get('has_license_file')} (package.json license={r.get('license_field')})")
        s = r.get("scripts", {})
        lines.append(f"- scripts: test={s.get('test')} test:tenant={s.get('test_tenant')} typecheck={s.get('typecheck')} lint={s.get('lint')} build={s.get('build')}")
        lines.append(f"- prisma schema: {r.get('has_prisma_schema')} migrations: {r.get('has_prisma_migrations')}")
        lines.append(f"- git dirty files: {r.get('git_dirty_count')}")
        for c in r.get("command_results", []):
            label = " ".join(c.get("cmd") or ["(skipped)"])
            lines.append(f"- cmd: `{label}` => {'PASS' if c.get('ok') else 'FAIL'}")
            if c.get("error"):
                lines.append(f"  - error: {c['error']}")
        for c in r.get("build_results", []):
            label = " ".join(c.get("cmd") or ["(skipped)"])
            lines.append(f"- build: `{label}` => {'PASS' if c.get('ok') else 'FAIL'}")
            if c.get("error"):
                lines.append(f"  - error: {c['error']}")
        lines.append("")
    lines.append("## Notes")
    lines.append("- This report is local evidence only. It does NOT prove production readiness, offline-complete behavior, or legal IP ownership.")
    lines.append("- For offline product behavior, run `OFFLINE-PILOT-ACCEPTANCE-TEST.md` manually and attach evidence.")
    lines.append("- A build FAIL while offline may be caused by a build-time remote fetch (fonts/assets), not by a product defect. Re-run online before judging.")
    lines.append("- `npm test` in Micro-Business-Suite is DB-safe: it uses DATABASE_URL=postgresql://test:test@127.0.0.1:1/test (port 1, no real DB). Integration tests are NOT included.")
    md_path.write_text("\n".join(lines) + "\n")

    print(f"OK: wrote {md_path}")
    print(f"OK: wrote {json_path}")
    print(json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
