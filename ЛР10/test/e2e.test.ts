import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { Pool } from 'pg';
import { createApp } from '../src/app';
import { initializeDatabase } from '../src/db';

const db = new Pool({ connectionString: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/collection_tracker' });
const app = createApp(db);

describe('Collection Tracker end-to-end business flow', () => {
  beforeAll(async () => {
    await initializeDatabase();
    await db.query('TRUNCATE items, collections, users CASCADE');
  });
  afterAll(async () => { await db.end(); });

  it('register -> login -> create -> list/read -> duplicate registration conflict -> delete', async () => {
    const email = `e2e_${Date.now()}@example.com`;
    const registered = await request(app).post('/api/v1/auth/register')
      .send({ email, password: 'StrongPass123' });
    expect(registered.status).toBe(201);

    const login = await request(app).post('/api/v1/auth/login')
      .send({ email, password: 'StrongPass123' });
    expect(login.status).toBe(200);
    const token = login.body.accessToken as string;
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app).post('/api/v1/collections').set(auth)
      .send({ name: 'E2E collection', description: 'Created by integration test' });
    expect(created.status).toBe(201);
    const id = created.body.collection.id;

    const list = await request(app).get('/api/v1/collections').set(auth);
    expect(list.status).toBe(200);
    expect(list.body.data.some((c: any) => c.id === id)).toBe(true);

    const card = await request(app).get(`/api/v1/collections/${id}`).set(auth);
    expect(card.status).toBe(200);
    expect(card.body.collection.name).toBe('E2E collection');

    const duplicate = await request(app).post('/api/v1/auth/register')
      .send({ email, password: 'StrongPass123' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('CONFLICT');

    const deleted = await request(app).delete(`/api/v1/collections/${id}`).set(auth);
    expect(deleted.status).toBe(204);
  });
});
