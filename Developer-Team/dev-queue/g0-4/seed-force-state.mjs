#!/usr/bin/env node
/**
 * Seed forced-state test data into DISPOSABLE local DB only.
 * Run from a dir where 'pg' resolves, e.g.:
 *   cd 00-PRODUCTS/Micro-Business-Suite && DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:54329/fnb_test?sslmode=disable' node ../../Developer-Team/dev-queue/g0-4/seed-force-state.mjs
 * NEVER point this at prod.
 */
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let Client;
try { ({ Client } = require('pg')); }
catch { ({ Client } = createRequire(process.cwd() + '/')('pg')); }

const DB = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54329/fnb_test?sslmode=disable';
if (!DB.includes('127.0.0.1:54329') && !DB.includes('localhost:54329')) {
  console.error('Refusing: DATABASE_URL is not the disposable local DB (127.0.0.1:54329).');
  process.exit(2);
}

const db = new Client({ connectionString: DB });
await db.connect();

const shopCode = process.env.SHOP_CODE || '900001';
// bcrypt hash for test password "Test1234!" (disposable local DB only)
const passwordHash = '$2b$10$fCjJWqU2j1ur.Eu/cvBXzOkhAEcKTfBsn9A5oK54sZu6ftIhS5Buq'; // bcrypt hash for Test1234!

await db.query(`INSERT INTO mbs_fnb_shops (code,name,owner_name,owner_email,shop_type,plan,subscription_status,created_at,updated_at)
VALUES ($1,'G0-3 Test Shop','Tester','g03@test.local','rice','free','active',now(),now())
ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, updated_at=now()`, [shopCode]);

await db.query(`INSERT INTO mbs_fnb_users (id,company_id,name,email,password_hash,role,active,created_at)
VALUES ('g03-admin-0001',$1,'G03 Admin','g03-admin@test.local',$2,'admin',true,now())
ON CONFLICT (id) DO NOTHING`, [shopCode, passwordHash]);

// Force license-read-only: configured key + app pointed at missing/bad MBA URL => configured && !valid => read-only
await db.query(`INSERT INTO mbs_fnb_store_settings (company_id,key,value,updated_at)
VALUES ($1,'licenseKey','"TEST-INVALID-LICENSE-KEY"',now())
ON CONFLICT (company_id, key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()`, [shopCode]);

if (process.argv.includes('--quota-full')) {
  const max = Number(process.env.QUOTA_MAX || 2);
  for (let i = 0; i < max; i++) {
    await db.query(`INSERT INTO mbs_fnb_users (id,company_id,name,email,password_hash,role,active,created_at)
    VALUES ($1,$2,$3,$4,$5,'cashier',true,now()) ON CONFLICT (id) DO NOTHING`,
    [`g03-user-${i}`, shopCode, `G03 User ${i}`, `g03-user-${i}@test.local`, passwordHash]);
  }
  console.log(`Seeded ${max} extra users for quota-full test (SHOP_CODE=${shopCode}).`);
}

console.log('Seeded forced-state shop:', shopCode);
console.log('Cases:');
console.log('- read-only: set license key exists; run app without MBA_LICENSE_VERIFY_URL/MBS_LICENSE_VERIFY_TOKEN');
console.log('- quota-full: rerun with --quota-full');
await db.end();
