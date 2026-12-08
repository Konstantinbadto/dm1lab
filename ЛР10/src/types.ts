import { Request } from 'express';
export type Role = 'user' | 'admin';
export interface AuthUser { userId: string; role: Role; }
declare global {
  namespace Express {
    interface Request { auth?: AuthUser; requestId?: string; }
  }
}
export type AuthedRequest = Request & { auth: AuthUser };