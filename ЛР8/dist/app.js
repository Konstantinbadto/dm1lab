"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const request_id_1 = require("./request-id");
const error_handler_1 = require("./error-handler");
const collection_routes_1 = require("./collection.routes");
const item_routes_1 = require("./item.routes");
function createApp(deps = {}) {
    const app = (0, express_1.default)();
    app.use(request_id_1.requestIdMiddleware);
    app.use(express_1.default.json({ limit: "1mb" }));
    app.get("/api/v1/health", (_req, res) => {
        res.json({
            status: "ok",
            app_name: "collection-tracker",
            version: "1.0.0",
            environment: process.env.NODE_ENV || "development"
        });
    });
    if (deps.collectionService) {
        app.use("/api/v1/collections", (0, collection_routes_1.createCollectionRouter)(deps.collectionService));
    }
    if (deps.itemService) {
        app.use("/api/v1/items", (0, item_routes_1.createItemRouter)(deps.itemService));
    }
    app.use(error_handler_1.notFoundHandler);
    app.use(error_handler_1.errorHandler);
    return app;
}
