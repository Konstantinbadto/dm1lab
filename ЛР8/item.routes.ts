
import { Router } from "express";
import {
  createItemSchema,
  changeItemStatusSchema,
  uuidParamsSchema,
  paginationSchema
} from "./validation";
import {
  validateBody,
  validateParams,
  validateQuery
} from "./httpvalidate";

export function createItemRouter(service: any) {
  const router = Router();

  router.post(
    "/",
    validateBody(createItemSchema),
    async (req, res, next) => {
      try {
        const item = await service.create(req.body);
        res.status(201)
          .location(`/api/v1/items/${item.id}`)
          .json(item);
      } catch (error) {
        next(error);
      }
    }
  );

  router.get(
    "/",
    validateQuery(paginationSchema),
    async (req, res, next) => {
      try {
        res.json(await service.list(req.query));
      } catch (error) {
        next(error);
      }
    }
  );

  router.get(
    "/:id",
    validateParams(uuidParamsSchema),
    async (req, res, next) => {
      try {
        res.json(await service.getById(req.params.id));
      } catch (error) {
        next(error);
      }
    }
  );

  router.patch(
    "/:id/status",
    validateParams(uuidParamsSchema),
    validateBody(changeItemStatusSchema),
    async (req, res, next) => {
      try {
        res.json(await service.changeStatus(req.params.id, req.body.status));
      } catch (error) {
        next(error);
      }
    }
  );

  return router;
}
