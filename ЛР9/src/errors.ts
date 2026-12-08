import { Request, Response, NextFunction } from 'express';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}
export const unauthorized = () => new ApiError(401, 'UNAUTHORIZED', 'authentication required');
export const forbidden = () => new ApiError(403, 'FORBIDDEN', 'access denied');

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, requestId: req.requestId } });
  }
  if (err && typeof err === 'object' && 'code' in err && (err as {code:string}).code === '23505') {
    return res.status(409).json({ error: { code: 'CONFLICT', message: 'email is already registered', requestId: req.requestId } });
  }
  console.error(err);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'internal server error', requestId: req.requestId } });
}