#!/usr/bin/env python3
"""G0-4 forced-state case driver (LOCAL/DISPOSABLE ONLY).
usage: run-case.py MODULE CASE LICENSEKEY
Prep: trim disposable DB users to admin+user1, set licenseKey, (re)start temp app
with local mock MBA env, run playwright.forced-state.mjs, kill app.
"""
import json
import os
import signal
import subprocess
import sys
import time
import urllib.request

MODULES = {
    "pharmacy": dict(db="pharmacy_g03_test", port=4328, dir="/tmp/opencode/pharmacy-g03",
                     ut="mbs_pharmacy_users", st="mbs_pharmacy_store_settings", free_seats=2),
    "retail": dict(db="retail_g03_test", port=4326, dir="/tmp/opencode/retail-g03",
                   ut="mbs_retail_users", st="mbs_retail_store_settings", free_seats=2),
    "hotel": dict(db="hotel_g03_test", port=4327, dir="/tmp/opencode/hotel-g03",
                  ut="mbs_hotel_users", st="mbs_hotel_store_settings", free_seats=2),
    "service": dict(db="service_g03_test", port=4329, dir="/tmp/opencode/service-g03",
                    ut="mbs_service_users", st="mbs_service_store_settings", free_seats=2),
    "rental": dict(db="rental_g03_test", port=4330, dir="/tmp/opencode/rental-g03",
                   ut="mbs_rental_users", st="mbs_rental_store_settings", free_seats=2),
    "fnb": dict(db="fnb_test", port=4332, dir="/tmp/opencode/fnb-g03",
                ut="mbs_fnb_users", st="mbs_fnb_store_settings", free_seats=4),
}
NPX_DIR = "/home/neon13/.npm/_npx/9833c18b2d85bc59"
PW = "/home/neon13/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"


def sql_literal(s):
    return "'" + s.replace("'", "''") + "'"


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def prep(cfg, keyname, module="", case=""):
    key_json = json.dumps(keyname)
    extra = ""
    # FNB business rule: FREE_USER_SEATS=4 (owner + 3 role accounts). For quota-full we must
    # fill to the actual seat limit so the next create is blocked. Other modules use 2.
    if module == "fnb" and case == "quota-full":
        extra = f"""
INSERT INTO {cfg['ut']} (id, company_id, name, email, password_hash, role, active, created_at)
VALUES
  ('g03-fill-3','900001','Filler 3','g03-user-3@test.local','$2b$10$CwTycUXWue0Thq9StjUM0uJ8lv3xQYxj0pP1q2v7v8kqQ0iM5mG6K','cashier',true,now()),
  ('g03-fill-4','900001','Filler 4','g03-user-4@test.local','$2b$10$CwTycUXWue0Thq9StjUM0uJ8lv3xQYxj0pP1q2v7v8kqQ0iM5mG6K','cashier',true,now())
ON CONFLICT (id) DO NOTHING;
"""
    sql = f"""
DELETE FROM {cfg['ut']} WHERE company_id='900001' AND email NOT IN ('g03-admin@test.local','g03-user-1@test.local');
{extra}
INSERT INTO {cfg['st']} (company_id,key,value,updated_at)
VALUES ('900001','licenseKey',{sql_literal(key_json)},now())
ON CONFLICT (company_id, key) DO UPDATE SET value=EXCLUDED.value, updated_at=now();
SELECT (SELECT count(*) FROM {cfg['ut']} WHERE company_id='900001') AS users_after_trim;
"""
    r = run(["docker", "exec", "-i", "mbs-integration-pg", "psql", "-U", "postgres",
             "-v", "ON_ERROR_STOP=1", "-d", cfg["db"]], input=sql)
    print((r.stdout + r.stderr).strip().splitlines()[-3:])
    if r.returncode != 0:
        print("PREP FAILED"); sys.exit(1)


def kill_port(port):
    subprocess.run(f"pkill -9 -f 'next dev -p {port}'", shell=True, capture_output=True)
    time.sleep(1)
    r = run(["bash", "-c", f"ss -ltnp | grep ':{port} ' || true"])
    for line in r.stdout.splitlines():
        if "pid=" in line:
            pid = int(line.split("pid=")[1].split(",")[0])
            os.kill(pid, signal.SIGKILL)
    time.sleep(1)


def wait_ready(port, tries=24):
    for _ in range(tries):
        try:
            with urllib.request.urlopen(f"http://localhost:{port}/login", timeout=5) as resp:
                if resp.status < 400:
                    return True
        except Exception:
            pass
        time.sleep(5)
    return False


def main():
    module, case, keyname = sys.argv[1], sys.argv[2], sys.argv[3]
    cfg = MODULES[module]
    print(f"=== {module} {case} key={keyname} db={cfg['db']} port={cfg['port']} ===")
    prep(cfg, keyname, module=module, case=case)
    kill_port(cfg["port"])
    if module == "fnb":
        lock = os.path.join(cfg["dir"], ".next/dev/lock")
        if os.path.exists(lock):
            os.remove(lock)
    pgpass = os.environ.get('G04_PGPASSWORD', 'postgres')  # matches g0-4/docker-compose.yml
    dburl = f"postgresql://postgres:{pgpass}@127.0.0.1:54329/{cfg['db']}?sslmode=disable"
    env = dict(os.environ)
    env.update({
        "PORT": str(cfg["port"]),
        "DATABASE_URL": dburl,
        "POSTGRES_URL": dburl,
        "SESSION_SECRET": "local-test-session-secret-for-g03-only-1234567890",
        "MBA_LICENSE_VERIFY_URL": "http://127.0.0.1:5999/api/license/verify",
        "MBS_LICENSE_VERIFY_TOKEN": "local-test-token",
        "NEXT_PUBLIC_APP_URL": f"http://localhost:{cfg['port']}",
    })
    log = open(f"/tmp/{module}-{case}.log", "w")
    proc = subprocess.Popen(
        ["npx", "next", "dev", "-p", str(cfg["port"]), "--webpack"],
        cwd=cfg["dir"], env=env, stdout=log, stderr=subprocess.STDOUT,
        start_new_session=True,
    )
    try:
        if not wait_ready(cfg["port"]):
            print("APP NOT READY"); print(open(f"/tmp/{module}-{case}.log").read()[-2000:]); sys.exit(1)
        runenv = dict(os.environ)
        runenv.update({
            "PW_EXECUTABLE_PATH": PW,
            "BASE_URL": f"http://localhost:{cfg['port']}",
            "MODULE": module,
            "CASE": case,
            "LOGIN_EMAIL": "g03-admin@test.local",
            "LOGIN_PASSWORD": "Test1234!",
        })
        r = subprocess.run(["node", "_g04_forced.mjs"], cwd=NPX_DIR, env=runenv,
                           capture_output=True, text=True, timeout=150)
        out = (r.stdout + r.stderr).strip()
        print(out[-1200:])
        print(f"RESULT {module} {case}: exit={r.returncode}")
        sys.exit(r.returncode)
    finally:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except Exception:
            pass
        kill_port(cfg["port"])


if __name__ == "__main__":
    main()
