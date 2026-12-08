import { Pool } from "pg";
import { databaseConfig } from "../config/database";

export const pool = new Pool({
  host: databaseConfig.host,
  port: databaseConfig.port,
  user: databaseConfig.user,
  password: databaseConfig.password,
  database: databaseConfig.database,
  max: databaseConfig.max,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (error) => {
  console.error("[DATABASE] Unexpected idle client error:", error.message);
});

export async function connectWithRetry(maxAttempts = 10): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const client = await pool.connect();
      try {
        await client.query("SELECT 1");
      } finally {
        client.release();
      }
      console.log(`[DATABASE] Connected to PostgreSQL at ${databaseConfig.host}:${databaseConfig.port}`);
      return;
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) break;
      const delayMs = attempt * 1000;
      console.warn(`[DATABASE] Connection attempt ${attempt}/${maxAttempts} failed; retry in ${delayMs} ms`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw new Error(
    `Database unavailable after ${maxAttempts} attempts: ${
      lastError instanceof Error ? lastError.message : "unknown error"
    }`,
  );
}
