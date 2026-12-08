import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { Pool } from 'pg';
import { createApp } from '../src/app';
import { initializeDatabase } from '../src/db';

const db = new Pool({ connectionString: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/collection_tracker' });
const app = createApp(db);
let userToken = '';
let adminToken = '';
let userId = '';
let otherToken = '';
let collectionId = '';

async function register(email: string) {
  return request(app).post('/api/v1/auth/register').send({ email, password: 'StrongPass123' });
}
async function login(email: string) {
  return request(app).post('/api/v1/auth/login').send({ email, password: 'StrongPass123' });
}

beforeAll(async () => {
  await initializeDatabase();
  await db.query('TRUNCATE items, collections, users CASCADE');
  await register('admin@example.com');
  const adminUser = (await db.query("SELECT id FROM users WHERE email='admin@example.com'")).rows[0];
  await db.query("UPDATE users SET role='admin' WHERE id=$1", [adminUser.id]);
  await register('owner@example.com');
  await register('other@example.com');
  userId = (await db.query("SELECT id FROM users WHERE email='owner@example.com'")).rows[0].id;
  userToken = (await login('owner@example.com')).body.accessToken;
  otherToken = (await login('other@example.com')).body.accessToken;
  adminToken = (await login('admin@example.com')).body.accessToken;
  const c = await request(app).post('/api/v1/collections').set('Authorization', `Bearer ${userToken}`).send({ name: 'My books' });
  collectionId = c.body.collection.id;
});
afterAll(async () => { await db.end(); });
beforeEach(async () => {
  // Данные создаются один раз для набора интеграционных проверок.
});

describe('LR9 HTTP security', () => {
  it('registers a user without returning password/hash', async () => {
    const res = await register('new@example.com');
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('new@example.com');
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.password_hash).toBeUndefined();
  });
  it('logs in and returns a bearer JWT', async () => {
    const res = await login('owner@example.com');
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.tokenType).toBe('Bearer');
  });
  it('returns 401 for a protected endpoint without token', async () => {
    const res = await request(app).get('/api/v1/collections');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
  it('returns 403 when a user calls an admin endpoint', async () => {
    const res = await request(app).get('/api/v1/admin/users').set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
  it('returns 403 when a user tries to access another user collection', async () => {
    const res = await request(app).get(`/api/v1/collections/${collectionId}`).set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
  it('allows admin to read any collection', async () => {
    const res = await request(app).get(`/api/v1/collections/${collectionId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
  it('returns 409 for duplicate email', async () => {
    const res = await register('owner@example.com');
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });
  it('returns 401 for invalid credentials and malformed token', async () => {
    const badLogin = await request(app).post('/api/v1/auth/login').send({ email: 'owner@example.com', password: 'wrongpass' });
    expect(badLogin.status).toBe(401);
    const badToken = await request(app).get('/api/v1/collections').set('Authorization', 'Bearer invalid.token');
    expect(badToken.status).toBe(401);
  });
});