import { pool, initializeDatabase } from './db';
import { hashPassword } from './auth';

async function main() {
  await initializeDatabase();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ chars)');
  const hash = await hashPassword(password);
  await pool.query(
    `INSERT INTO users(email,password_hash,role) VALUES($1,$2,'admin')
     ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash, role='admin'`,
    [email.toLowerCase(), hash]
  );
  console.log(`Admin account ready: ${email}`);
  await pool.end();
}
main().catch(async e => { console.error(e); await pool.end(); process.exit(1); });