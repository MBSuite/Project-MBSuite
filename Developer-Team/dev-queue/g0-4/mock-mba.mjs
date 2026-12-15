// G0-4 local mock of MBA license verify (DISPOSABLE/LOCAL ONLY — never prod).
// Mimics POST /api/license/verify as consumed by module lib/license.ts:
//   { valid, license_type?, expires_at?, max_users?, allowed_features?, error? }
// Scenario is selected by the licenseKey stored in the disposable DB:
//   key contains "EXPIRED"  -> valid:false, error:"License หมดอายุ", expires_at in past
//   key contains "UPGRADE"  -> valid:true, max_users=<digits after last '-'> (default 3), expires future
//   key contains "VALID"    -> valid:true, max_users=2, expires future
//   otherwise               -> valid:false, error:"License ไม่ถูกต้อง"
// Token header (x-license-verify-token) is accepted as-is (local harness only).
// Usage: PORT=5999 node mock-mba.mjs
import { createServer } from "node:http";

const port = Number(process.env.PORT || 5999);

function scenarioFor(key) {
  const k = String(key || "");
  if (k.includes("EXPIRED")) {
    return {
      valid: false,
      error: "License หมดอายุ",
      expires_at: "2020-01-01T00:00:00.000Z",
      max_users: 2,
    };
  }
  if (k.includes("UPGRADE")) {
    const m = k.match(/UPGRADE-?(\d+)/i);
    const maxUsers = m ? Number(m[1]) : 3;
    return {
      valid: true,
      license_type: "paid",
      expires_at: "2099-01-01T00:00:00.000Z",
      max_users: Number.isFinite(maxUsers) && maxUsers >= 1 ? maxUsers : 3,
      allowed_features: [],
      error: null,
    };
  }
  if (k.includes("VALID")) {
    return {
      valid: true,
      license_type: "paid",
      expires_at: "2099-01-01T00:00:00.000Z",
      max_users: 2,
      allowed_features: [],
      error: null,
    };
  }
  return { valid: false, error: "License ไม่ถูกต้อง", max_users: 2 };
}

const server = createServer(async (req, res) => {
  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "POST only" }));
    return;
  }
  let raw = "";
  for await (const chunk of req) raw += chunk;
  let body = null;
  try {
    body = JSON.parse(raw || "{}");
  } catch {
    body = null;
  }
  const key = body?.licenseKey ?? body?.license_key ?? "";
  const out = scenarioFor(key);
  console.log(`[mock-mba] ${req.url} key=${JSON.stringify(key)} -> valid=${out.valid} max_users=${out.max_users} error=${out.error ?? "-"}`);
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(out));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`[mock-mba] listening on http://127.0.0.1:${port} (local only)`);
});
