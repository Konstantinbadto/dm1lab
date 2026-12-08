import { Request, Response, NextFunction } from 'express';
import { verifyToken } from './auth';
import { ApiError, unauthorized, forbidden } from './errors';
import { Role } from './types';

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.header('Authorization');
  if (!header || !header.startsWith('Bearer ')) return next(unauthorized());
  const token = header.slice(7).trim();
  if (!token) return next(unauthorized());
  try {
    req.auth = verifyToken(token);
    next();
  } catch {
    next(unauthorized());
  }
}
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(unauthorized());
    if (!roles.includes(req.auth.role)) return next(forbidden());
    next();
  };
}
export function requireOwnerOrAdmin(ownerId: string, req: Request) {
  if (!req.auth) throw unauthorized();
  if (req.auth.role !== 'admin' && req.auth.userId !== ownerId) throw forbidden();
}