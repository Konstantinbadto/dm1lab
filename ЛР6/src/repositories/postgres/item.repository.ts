import type { ItemRepository } from "../repository";
import type { Item, CreateItemInput } from "../../domain/item";
import type { Queryable } from "./db";
import { queryOne, normalizePagination, rethrowDatabaseError } from "./db";
import { ErrNotFound } from "../../domain/errors";

const columns = `id, collection_id AS "collectionId", type_id AS "typeId",
 status_id AS "statusId", title, creator, description,
 created_at AS "createdAt", updated_at AS "updatedAt"`;
export class PostgresItemRepository implements ItemRepository {
  constructor(private readonly db: Queryable) {}
  async create(input: CreateItemInput): Promise<Item> {
    try {
      return await queryOne<Item>(this.db,
        `INSERT INTO items (collection_id, type_id, status_id, title, creator, description)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${columns}`,
        [input.collectionId, input.typeId, input.statusId, input.title, input.creator, input.description]);
    } catch (e) { rethrowDatabaseError(e); }
  }
  async getById(id: string): Promise<Item> {
    return queryOne<Item>(this.db, `SELECT ${columns} FROM items WHERE id = $1`, [id]);
  }
  async list(limit: number, offset: number): Promise<Item[]> {
    const p = normalizePagination(limit, offset);
    try {
      const result = await this.db.query<Item>(
        `SELECT ${columns} FROM items ORDER BY created_at DESC, id ASC LIMIT $1 OFFSET $2`,
        [p.limit, p.offset]);
      return result.rows;
    } catch (e) { rethrowDatabaseError(e); }
  }
  async delete(id: string): Promise<void> {
    try {
      const result = await this.db.query(`DELETE FROM items WHERE id = $1`, [id]);
      if (result.rowCount === 0) throw ErrNotFound;
    } catch (e) { if (e === ErrNotFound) throw e; rethrowDatabaseError(e); }
  }
}
