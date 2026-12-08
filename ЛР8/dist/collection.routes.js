"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCollectionRouter = createCollectionRouter;
const express_1 = require("express");
const validation_1 = require("./validation");
const httpvalidate_1 = require("./httpvalidate");
function createCollectionRouter(service) {
    const router = (0, express_1.Router)();
    router.post("/", (0, httpvalidate_1.validateBody)(validation_1.createCollectionSchema), async (req, res, next) => {
        try {
            const result = await service.create(req.body);
            res.status(201)
                .location(`/api/v1/collections/${result.id}`)
                .json(result);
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
    router.put("/:id", (0, httpvalidate_1.validateParams)(validation_1.uuidParamsSchema), (0, httpvalidate_1.validateBody)(validation_1.updateCollectionSchema), async (req, res, next) => {
        try {
            res.json(await service.update(req.params.id, req.body));
        }
        catch (error) {
            next(error);
        }
    });
    router.delete("/:id", (0, httpvalidate_1.validateParams)(validation_1.uuidParamsSchema), async (req, res, next) => {
        try {
            await service.delete(req.params.id);
            res.status(204).end();
        }
        catch (error) {
            next(error);
        }
    });
    return router;
}
