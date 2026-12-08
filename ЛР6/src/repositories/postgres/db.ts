import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
import { ErrAlreadyExists, ErrConflict, ErrInvalidInput, ErrNotFound } from "../../domain/errors";

export type Queryable = Pick<Pool | PoolClient, "query">;

export function mapDatabaseError(error: any): Error {
  if (error?.code === "23505") return Object.assign(new Error(`${ErrAlreadyExists.message}: ${error.constraint ?? "unique constraint"}`), { cause: ErrAlreadyExists });
  if (error?.code === "23503") return Object.assign(new Error(`${ErrConflict.message}: ${error.constraint ?? "foreign key constraint"}`), { cause: ErrConflict });
  if (["23514", "22P02", "22001", "23502"].includes(error?.code)) {
    return Object.assign(new Error(`${ErrInvalidInput.message}: ${error.detail ?? error.message}`), { cause: ErrInvalidInput });
  }
  return error;
}
export function rethrowDatabaseError(error: unknown): never {
  throw mapDatabaseError(error);
}
export async function queryOne<T extends QueryResultRow>(
  db: Queryable, sql: string, params: unknown[] = []
): Promise<T> {
  try {
    const result: QueryResult<T> = await db.query(sql, params);
    if (result.rowCount === 0) throw ErrNotFound;
    return result.rows[0];
  } catch (error) {
    if (error === ErrNotFound) throw error;
    rethrowDatabaseError(error);
  }
}
export function normalizePagination(limit: number, offset: number) {
  return {
    limit: Number.isInteger(limit) && limit > 0 ? Math.min(limit, 100) : 20,
    offset: Number.isInteger(offset) && offset >= 0 ? offset : 0
  };
}
