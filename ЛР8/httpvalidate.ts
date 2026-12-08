
import { Request, Response, NextFunction } from "express";
import { ZodError, ZodSchema } from "zod";

export class RequestValidationError extends Error {
  constructor(
    public readonly details: Array<{ field: string; issue: string }>,
    public readonly code = "VALIDATION_ERROR"
  ) {
    super("request validation failed");
  }
}

function formatIssues(error: ZodError) {
  return error.issues.map(issue => ({
    field: issue.path.join(".") || "body",
    issue: issue.message
  }));
}

export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const unknownFields = result.error.issues.filter(
        issue => issue.code === "unrecognized_keys"
      );

      if (unknownFields.length) {
        return next(new RequestValidationError(
          formatIssues(result.error),
          "MALFORMED_JSON"
        ));
      }

      return next(new RequestValidationError(formatIssues(result.error)));
    }

    req.body = result.data;
    next();
  };
}

export function validateParams(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return next(new RequestValidationError(formatIssues(result.error)));
    }

    next();
  };
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return next(new RequestValidationError(formatIssues(result.error)));
    }

    req.query = result.data as typeof req.query;
    next();
  };
}
