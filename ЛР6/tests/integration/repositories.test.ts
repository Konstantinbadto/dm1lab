import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ErrAlreadyExists, ErrNotFound } from "../../src/domain/errors";
import { PostgresUserRepository } from "../../src/repositories/postgres/user.repository";
import { PostgresCollectionRepository } from "../../src/repositories/postgres/collection.repository";
import { PostgresItemRepository } from "../../src/repositories/postgres/item.repository";

const url = process.env.TEST_DATABASE_URL;
const pool = new Pool({ connectionString: url });
const users = new PostgresUserRepository(pool);
const collections = new PostgresCollectionRepository(pool);
const items = new PostgresItemRepository(pool);
const suffix = () => randomUUID();

beforeAll(() => {
  if (!url) throw new Error("Set TEST_DATABASE_URL to a separate migrated test database");
});
afterAll(async () => { await pool.end(); });

describe("PostgreSQL repositories (integration)", () => {
  it("creates and reads user; database fills id and created_at", async () => {
    const s = suffix();
    const user = await users.create({ username: `u_${s}`, email: `${s}@example.test`, passwordHash: "hash" });
    expect(user.id).toBeTruthy();
    expect(user.createdAt).toBeInstanceOf(Date);
    expect((await users.getById(user.id)).email).toBe(user.email);
    await users.delete(user.id);
  });

  it("returns ErrNotFound for a missing user", async () => {
    await expect(users.getById(randomUUID())).rejects.toBe(ErrNotFound);
  });

  it("maps duplicate email to ErrAlreadyExists", async () => {
    const s = suffix();
    const input = { username: `u_${s}`, email: `${s}@example.test`, passwordHash: "hash" };
    const first = await users.create(input);
    await expect(users.create({ ...input, username: `other_${s}` })).rejects.toMatchObject({ cause: ErrAlreadyExists });
    await users.delete(first.id);
  });

  it("treats SQL-injection text as an ordinary email value", async () => {
    await expect(users.getByEmail("' OR '1'='1")).rejects.toBe(ErrNotFound);
  });

  it("limits paginated results", async () => {
    const result = await users.list(2, 0);
    expect(result.length).toBeLessThanOrEqual(2);
  });

  it("creates, updates and deletes a collection", async () => {
    const s = suffix();
    const user = await users.create({ username: `u_${s}`, email: `${s}@example.test`, passwordHash: "hash" });
    const collection = await collections.create({ userId: user.id, name: `c_${s}`, description: null });
    expect(collection.id).toBeTruthy();
    await collections.update({ id: collection.id, name: `changed_${s}`, description: "updated" });
    expect((await collections.getById(collection.id)).name).toBe(`changed_${s}`);
    await collections.delete(collection.id);
    await expect(collections.getById(collection.id)).rejects.toBe(ErrNotFound);
    await users.delete(user.id);
  });

  it("creates and deletes an item", async () => {
    const s = suffix();
    const user = await users.create({ username: `u_${s}`, email: `${s}@example.test`, passwordHash: "hash" });
    const collection = await collections.create({ userId: user.id, name: `c_${s}`, description: null });
    const item = await items.create({
      collectionId: collection.id, typeId: 1, statusId: 1,
      title: `book_${s}`, creator: "Test author", description: null
    });
    expect(item.id).toBeTruthy();
    await items.delete(item.id);
    await expect(items.getById(item.id)).rejects.toBe(ErrNotFound);
    await collections.delete(collection.id);
    await users.delete(user.id);
  });
});
