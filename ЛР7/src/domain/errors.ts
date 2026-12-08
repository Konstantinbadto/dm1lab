export type AppErrorCode = "INVALID_INPUT" | "NOT_FOUND" | "CONFLICT";
export class AppError extends Error {
  constructor(public readonly code: AppErrorCode, message: string) { super(message); this.name = "AppError"; }
}
export const invalidInput = (m: string) => new AppError("INVALID_INPUT", m);
export const notFound = (m: string) => new AppError("NOT_FOUND", m);
export const conflict = (m: string) => new AppError("CONFLICT", m);
