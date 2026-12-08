"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createItemRouter = createItemRouter;
const express_1 = require("express");
const validation_1 = require("./validation");
const httpvalidate_1 = require("./httpvalidate");
function createItemRouter(service) {
    const router = (0, express_1.Router)();
    router.post("/", (0, httpvalidate_1.validateBody)(validation_1.createItemSchema), async (req, res, next) => {
        try {
            const item = await service.create(req.body);
            res.status(201)
                .location(`/api/v1/items/${item.id}`)
                .json(item);
        }
        catch (error) {
            next(error);
        }
    });
    router.get("/", (0, httpvalidate_1.validateQuery)(validation_1.paginationSchema), async (req, res, next) => {
        try {
            res.json(await service.list(req.query));
        }
        catch (error) {
            next(error);
        }
    });
    router.get("/:id", (0, httpvalidate_1.validateParams)(validation_1.uuidParamsSchema), async (req, res, next) => {
        try {
            res.json(await service.getById(req.params.id));
        }
        catch (error) {
            next(error);
        }
    });
    router.patch("/:id/status", (0, httpvalidate_1.validateParams)(validation_1.uuidParamsSchema), (0, httpvalidate_1.validateBody)(validation_1.changeItemStatusSchema), async (req, res, next) => {
        try {
            res.json(await service.changeStatus(req.params.id, req.body.status));
        }
        catch (error) {
            next(error);
        }
    });
    return router;
}
