import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from './config';
import { Role } from './types';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, config.bcryptRounds);
}
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
export function createToken(userId: string, role: Role): string {
  return jwt.sign({ role }, config.jwtSecret, {
    algorithm: 'HS256', subject: userId, expiresIn: config.jwtTtl
  });
}
export function verifyToken(token: string): { userId: string; role: Role } {
  const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
  if (!payload.sub || (payload.role !== 'user' && payload.role !== 'admin')) throw new Error('invalid claims');
  return { userId: payload.sub, role: payload.role };
}