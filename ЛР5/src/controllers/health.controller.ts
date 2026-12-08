import type { Request, Response } from "express";
import { isDatabaseAvailable } from "../repositories/health.repository";

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const dbAvailable = await isDatabaseAvailable();
  const body = {
    status: dbAvailable ? "ok" : "unavailable",
    app_name: process.env.APP_NAME ?? "collection-tracker",
    version: process.env.APP_VERSION ?? "1.0.0",
    environment: process.env.APP_ENV ?? "development",
    db: dbAvailable ? "up" : "down",
  };
  res.status(dbAvailable ? 200 : 503).json(body);
}
