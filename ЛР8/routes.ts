
import { Router } from "express";
import {
  createCollectionSchema,
  updateCollectionSchema,
  uuidParamsSchema,
  paginationSchema
} from "./validation";
import {
  validateBody,
  validateParams,
  validateQuery
} from "./httpvalidate";

export function createCollectionRouter(service: any) {
  const router = Router();

  router.post(
    "/",
    validateBody(createCollectionSchema),
    async (req, res, next) => {
      try {
        const result = await service.create(req.body);
        res.status(201)
          .location(`/api/v1/collections/${result.id}`)
          .json(result);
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

  router.put(
    "/:id",
    validateParams(uuidParamsSchema),
    validateBody(updateCollectionSchema),
    async (req, res, next) => {
      try {
        res.json(await service.update(req.params.id, req.body));
      } catch (error) {
        next(error);
      }
    }
  );

  router.delete(
    "/:id",
    validateParams(uuidParamsSchema),
    async (req, res, next) => {
      try {
        await service.delete(req.params.id);
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    }
  );

  return router;
}
