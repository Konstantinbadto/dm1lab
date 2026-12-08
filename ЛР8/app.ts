import express from "express";
import { requestIdMiddleware } from "./request-id";
import { errorHandler, notFoundHandler } from "./error-handler";
import { createCollectionRouter } from "./collection.routes";
import { createItemRouter } from "./item.routes";
export function createApp(deps: any = {}) {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/v1/health", (_req, res) => {
    res.json({
      status: "ok",
      app_name: "collection-tracker",
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development"
    });
  });

  if (deps.collectionService) {
    app.use(
      "/api/v1/collections",
      createCollectionRouter(deps.collectionService)
    );
  }

  if (deps.itemService) {
    app.use(
      "/api/v1/items",
      createItemRouter(deps.itemService)
    );
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
