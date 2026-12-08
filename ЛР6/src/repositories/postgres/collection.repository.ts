import type { CollectionRepository } from "../repository";
import type { Collection, CreateCollectionInput, UpdateCollectionInput } from "../../domain/collection";
import type { Queryable } from "./db";
import { queryOne, normalizePagination, rethrowDatabaseError } from "./db";
import { ErrNotFound } from "../../domain/errors";

const columns = `id, user_id AS "userId", name, description, created_at AS "createdAt"`;
export class PostgresCollectionRepository implements CollectionRepository {
  constructor(private readonly db: Queryable) {}
  async create(input: CreateCollectionInput): Promise<Collection> {
    try {
      return await queryOne<Collection>(this.db,
        `INSERT INTO collections (user_id, name, description) VALUES ($1, $2, $3) RETURNING ${columns}`,
        [input.userId, input.name, input.description]);
    } catch (e) { rethrowDatabaseError(e); }
  }
  async getById(id: string): Promise<Collection> {
    return queryOne<Collection>(this.db, `SELECT ${columns} FROM collections WHERE id = $1`, [id]);
  }
  async list(limit: number, offset: number): Promise<Collection[]> {
    const p = normalizePagination(limit, offset);
    try {
      const result = await this.db.query<Collection>(
        `SELECT ${columns} FROM collections ORDER BY created_at DESC, id ASC LIMIT $1 OFFSET $2`,
        [p.limit, p.offset]);
      return result.rows;
    } catch (e) { rethrowDatabaseError(e); }
  }
  async update(input: UpdateCollectionInput): Promise<void> {
    try {
      const result = await this.db.query(
        `UPDATE collections SET name = $1, description = $2 WHERE id = $3`,
        [input.name, input.description, input.id]);
      if (result.rowCount === 0) throw ErrNotFound;
    } catch (e) { if (e === ErrNotFound) throw e; rethrowDatabaseError(e); }
  }
  async delete(id: string): Promise<void> {
    try {
      const result = await this.db.query(`DELETE FROM collections WHERE id = $1`, [id]);
      if (result.rowCount === 0) throw ErrNotFound;
    } catch (e) { if (e === ErrNotFound) throw e; rethrowDatabaseError(e); }
  }
}
