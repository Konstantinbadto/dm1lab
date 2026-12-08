import { Pool } from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config';

export const pool = new Pool({ connectionString: config.databaseUrl });

export async function initializeDatabase(): Promise<void> {
  const schemaPath = path.resolve(process.cwd(), 'db/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
}