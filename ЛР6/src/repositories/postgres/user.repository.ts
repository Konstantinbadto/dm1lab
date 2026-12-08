import type { UserRepository } from "../repository";
import type { User, CreateUserInput } from "../../domain/user";
import { ErrNotFound } from "../../domain/errors";
import type { Queryable } from "./db";
import { queryOne, normalizePagination, rethrowDatabaseError } from "./db";

const columns = `id, username, email, password_hash AS "passwordHash", created_at AS "createdAt"`;
export class PostgresUserRepository implements UserRepository {
  constructor(private readonly db: Queryable) {}
  async create(input: CreateUserInput): Promise<User> {
    try {
      return await queryOne<User>(this.db,
        `INSERT INTO users (username, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING ${columns}`,
        [input.username, input.email, input.passwordHash]);
    } catch (e) { rethrowDatabaseError(e); }
  }
  async getById(id: string): Promise<User> {
    return queryOne<User>(this.db, `SELECT ${columns} FROM users WHERE id = $1`, [id]);
  }
  async getByEmail(email: string): Promise<User> {
    return queryOne<User>(this.db, `SELECT ${columns} FROM users WHERE email = $1`, [email]);
  }
  async list(limit: number, offset: number): Promise<User[]> {
    const p = normalizePagination(limit, offset);
    try {
      const result = await this.db.query<User>(
        `SELECT ${columns} FROM users ORDER BY created_at DESC, id ASC LIMIT $1 OFFSET $2`,
        [p.limit, p.offset]);
      return result.rows;
    } catch (e) { rethrowDatabaseError(e); }
  }
  async delete(id: string): Promise<void> {
    try {
      const result = await this.db.query(`DELETE FROM users WHERE id = $1`, [id]);
      if (result.rowCount === 0) throw ErrNotFound;
    } catch (e) {
      if (e === ErrNotFound) throw e;
      rethrowDatabaseError(e);
    }
  }
}
