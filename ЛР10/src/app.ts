import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';
import { registerSchema, loginSchema, collectionSchema, itemSchema, statusSchema } from './validation';
import { hashPassword, verifyPassword, createToken } from './auth';
import { authenticate, requireRole, requireOwnerOrAdmin } from './middleware';
import { ApiError, errorHandler, unauthorized } from './errors';

export function createApp(db: Pool) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use((req, res, next) => {
    req.requestId = req.header('X-Request-ID') || randomUUID();
    res.setHeader('X-Request-ID', req.requestId);
    next();
  });
  app.use((req, res, next) => {
    const started = process.hrtime.bigint();
    res.on('finish', () => {
      const latencyMs = Number(process.hrtime.bigint() - started) / 1_000_000;
      // Do not log request/response bodies or Authorization headers.
      console.log(JSON.stringify({
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        latency_ms: Math.round(latencyMs * 100) / 100,
        userId: req.auth?.userId ?? null
      }));
    });
    next();
  });

  const asyncRoute = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
    (req: Request, res: Response, next: NextFunction) => { Promise.resolve(fn(req, res, next)).catch(next); };

  app.get('/api/v1/health', asyncRoute(async (_req, res) => {
    try {
      await db.query('SELECT 1');
      return res.status(200).json({ status: 'UP', db: 'UP', timestamp: new Date().toISOString() });
    } catch {
      return res.status(503).json({ status: 'DOWN', db: 'DOWN', timestamp: new Date().toISOString() });
    }
  }));

  app.post('/api/v1/auth/register', asyncRoute(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'invalid registration data');
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await hashPassword(parsed.data.password);
    try {
      const result = await db.query(
        'INSERT INTO users(email,password_hash,role) VALUES($1,$2,$3) RETURNING id,email,role,created_at',
        [email, passwordHash, 'user']
      );
      return res.status(201).json({ user: result.rows[0] });
    } catch (e: any) {
      if (e.code === '23505') throw new ApiError(409, 'CONFLICT', 'email is already registered');
      throw e;
    }
  }));

  app.post('/api/v1/auth/login', asyncRoute(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) throw unauthorized();
    const result = await db.query('SELECT id,email,password_hash,role FROM users WHERE email=$1', [parsed.data.email.toLowerCase()]);
    const user = result.rows[0];
    const valid = user ? await verifyPassword(parsed.data.password, user.password_hash) : false;
    if (!valid) throw unauthorized();
    const accessToken = createToken(user.id, user.role);
    return res.json({ accessToken, tokenType: 'Bearer', expiresIn: Number(process.env.JWT_TTL ?? 3600) });
  }));

  app.use('/api/v1', authenticate);

  app.get('/api/v1/collections', asyncRoute(async (req, res) => {
    const result = req.auth!.role === 'admin'
      ? await db.query('SELECT * FROM collections ORDER BY created_at DESC')
      : await db.query('SELECT * FROM collections WHERE owner_id=$1 ORDER BY created_at DESC', [req.auth!.userId]);
    res.json({ data: result.rows });
  }));

  app.post('/api/v1/collections', asyncRoute(async (req, res) => {
    const parsed = collectionSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'invalid collection data');
    const result = await db.query(
      'INSERT INTO collections(owner_id,name,description) VALUES($1,$2,$3) RETURNING *',
      [req.auth!.userId, parsed.data.name, parsed.data.description]
    );
    res.status(201).json({ collection: result.rows[0] });
  }));

  app.get('/api/v1/collections/:id', asyncRoute(async (req, res) => {
    const result = await db.query('SELECT * FROM collections WHERE id=$1', [req.params.id]);
    if (!result.rows[0]) throw new ApiError(404, 'NOT_FOUND', 'collection not found');
    requireOwnerOrAdmin(result.rows[0].owner_id, req);
    res.json({ collection: result.rows[0] });
  }));

  app.put('/api/v1/collections/:id', asyncRoute(async (req, res) => {
    const existing = await db.query('SELECT * FROM collections WHERE id=$1', [req.params.id]);
    if (!existing.rows[0]) throw new ApiError(404, 'NOT_FOUND', 'collection not found');
    requireOwnerOrAdmin(existing.rows[0].owner_id, req);
    const parsed = collectionSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'invalid collection data');
    const updated = await db.query(
      'UPDATE collections SET name=$1,description=$2,updated_at=NOW() WHERE id=$3 RETURNING *',
      [parsed.data.name, parsed.data.description, req.params.id]
    );
    res.json({ collection: updated.rows[0] });
  }));

  app.delete('/api/v1/collections/:id', asyncRoute(async (req, res) => {
    const existing = await db.query('SELECT * FROM collections WHERE id=$1', [req.params.id]);
    if (!existing.rows[0]) throw new ApiError(404, 'NOT_FOUND', 'collection not found');
    requireOwnerOrAdmin(existing.rows[0].owner_id, req);
    await db.query('DELETE FROM collections WHERE id=$1', [req.params.id]);
    res.status(204).send();
  }));

  app.get('/api/v1/items', asyncRoute(async (req, res) => {
    const result = req.auth!.role === 'admin'
      ? await db.query('SELECT i.* FROM items i ORDER BY i.created_at DESC')
      : await db.query('SELECT i.* FROM items i JOIN collections c ON c.id=i.collection_id WHERE c.owner_id=$1 ORDER BY i.created_at DESC', [req.auth!.userId]);
    res.json({ data: result.rows });
  }));

  app.post('/api/v1/items', asyncRoute(async (req, res) => {
    const parsed = itemSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'invalid item data');
    const collection = await db.query('SELECT owner_id FROM collections WHERE id=$1', [parsed.data.collectionId]);
    if (!collection.rows[0]) throw new ApiError(404, 'NOT_FOUND', 'collection not found');
    requireOwnerOrAdmin(collection.rows[0].owner_id, req);
    const result = await db.query(
      'INSERT INTO items(collection_id,name,item_type) VALUES($1,$2,$3) RETURNING *',
      [parsed.data.collectionId, parsed.data.name, parsed.data.itemType]
    );
    res.status(201).json({ item: result.rows[0] });
  }));

  app.patch('/api/v1/items/:id/status', asyncRoute(async (req, res) => {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'invalid item status');
    const found = await db.query('SELECT i.id,c.owner_id FROM items i JOIN collections c ON c.id=i.collection_id WHERE i.id=$1', [req.params.id]);
    if (!found.rows[0]) throw new ApiError(404, 'NOT_FOUND', 'item not found');
    requireOwnerOrAdmin(found.rows[0].owner_id, req);
    const updated = await db.query('UPDATE items SET status=$1 WHERE id=$2 RETURNING *', [parsed.data.status, req.params.id]);
    res.json({ item: updated.rows[0] });
  }));

  app.get('/api/v1/admin/users', requireRole('admin'), asyncRoute(async (_req, res) => {
    const result = await db.query('SELECT id,email,role,created_at FROM users ORDER BY created_at');
    res.json({ data: result.rows });
  }));

  app.patch('/api/v1/admin/users/:id/role', requireRole('admin'), asyncRoute(async (req, res) => {
    const role = req.body?.role;
    if (role !== 'admin' && role !== 'user') throw new ApiError(400, 'VALIDATION_ERROR', 'role must be user or admin');
    const result = await db.query('UPDATE users SET role=$1 WHERE id=$2 RETURNING id,email,role,created_at', [role, req.params.id]);
    if (!result.rows[0]) throw new ApiError(404, 'NOT_FOUND', 'user not found');
    res.json({ user: result.rows[0] });
  }));

  app.use((_req, _res, next) => next(new ApiError(404, 'NOT_FOUND', 'endpoint not found')));
  app.use(errorHandler);
  return app;
}