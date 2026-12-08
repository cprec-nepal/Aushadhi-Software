const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL==='true' ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED!=='false' } : process.env.DATABASE_SSL==='false' ? false : undefined });
  try {
    const sql = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Aushadhi schema is ready.');
  } finally { await pool.end(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
