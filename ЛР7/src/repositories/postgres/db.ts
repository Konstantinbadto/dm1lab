import { Pool, QueryResultRow } from "pg";
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export interface Queryable { query<T extends QueryResultRow = any>(text: string, values?: unknown[]): Promise<{ rows: T[]; rowCount: number | null }>; }
