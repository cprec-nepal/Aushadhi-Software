'use strict';
require('dotenv').config();
const crypto = require('node:crypto');
const readline = require('node:readline/promises');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

function promptSecret(question) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== 'function' || !process.stdout.isTTY) {
    return Promise.reject(new Error('Bootstrap requires an interactive terminal so the password can be entered without echo.'));
  }
  process.stdout.write(question);
  input.setEncoding('utf8');
  input.setRawMode(true);
  input.resume();
  let secret = '';
  return new Promise((resolve, reject) => {
    const finish = (error) => {
      input.removeListener('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
      if (error) reject(error); else resolve(secret);
    };
    const onData = chunk => {
      for (const char of chunk) {
        if (char === '\u0003') return finish(new Error('Bootstrap cancelled.'));
        if (char === '\r' || char === '\n') return finish();
        if (char === '\u007f' || char === '\b') secret = Array.from(secret).slice(0, -1).join('');
        else if (char >= ' ') secret += char;
      }
    };
    input.on('data', onData);
  });
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required. Run the schema migration before bootstrap.');
  if (Buffer.byteLength(process.env.JWT_SECRET || '') < 32) throw new Error('Set a strong JWT_SECRET before creating the initial platform admin.');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let email, displayName;
  try {
    email = (await rl.question('Platform administrator email: ')).trim().toLowerCase();
    displayName = (await rl.question('Administrator display name: ')).trim();
  } finally {
    rl.close();
  }
  if (!/^\S+@\S+\.\S+$/.test(email) || displayName.length < 2 || displayName.length > 120) {
    throw new Error('Enter a valid email and a display name of 2–120 characters.');
  }
  const password = await promptSecret('Password (minimum 12 characters): ');
  if (password.length < 12) throw new Error('Password must be at least 12 characters.');
  const confirmation = await promptSecret('Confirm password: ');
  if (password !== confirmation) throw new Error('Passwords do not match.');

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'true'
      ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
      : process.env.DATABASE_SSL === 'false' ? false : undefined
  });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('aushadhi-initial-platform-admin')::bigint)");
    const existingAdmin = await client.query("SELECT 1 FROM users WHERE system_role='platform_admin' LIMIT 1");
    if (existingAdmin.rowCount) throw new Error('A platform administrator already exists; bootstrap is one-time only.');
    const existingEmail = await client.query('SELECT 1 FROM users WHERE email=$1', [email]);
    if (existingEmail.rowCount) throw new Error('That email already has an account. Use a new operator account or provision access through an authorized admin.');
    await client.query(
      'INSERT INTO users(id,email,display_name,password_hash,system_role) VALUES($1,$2,$3,$4,$5)',
      [crypto.randomUUID(), email, displayName, await bcrypt.hash(password, 12), 'platform_admin']
    );
    await client.query('COMMIT');
    console.log(`Created initial platform administrator: ${email}`);
    console.log('Sign in and onboard facilities from Administration. The password was not printed or stored in a file.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(error => {
  console.error('Bootstrap failed:', error.message);
  process.exitCode = 1;
});
