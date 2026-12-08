
import { Request, Response, NextFunction } from "express";
import { AppError } from "./app-error";
import { RequestValidationError } from "./httpvalidate";

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  next(AppError.notFound(`route ${req.method} ${req.path} not found`));
}

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const requestId = req.requestId || "unknown";
  const timestamp = new Date().toISOString();

  let status = 500;
  let code = "INTERNAL_ERROR";
  let message = "internal server error";
  let details: Array<{ field: string; issue: string }> = [];

  if (err instanceof RequestValidationError) {
    status = 400;
    code = err.code;
    message = err.code === "MALFORMED_JSON"
      ? "request body is not valid JSON for this operation"
      : "request validation failed";
    details = err.details;
  } else if (err instanceof SyntaxError && "body" in err) {
    status = 400;
    code = "MALFORMED_JSON";
    message = "request body is not valid JSON";
  } else if (err instanceof AppError) {
    status = err.statusCode;
    code = err.code;
    message = err.message;
  } else if (err?.type === "entity.parse.failed") {
    status = 400;
    code = "MALFORMED_JSON";
    message = "request body is not valid JSON";
  } else if (err?.type === "entity.too.large") {
    status = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "request body is too large";
  } else if (err?.code === "23505") {
    status = 409;
    code = "CONFLICT";
    message = "resource already exists";
  } else if (err?.code === "23503") {
    status = 409;
    code = "CONFLICT";
    message = "referenced resource does not exist";
  } else if (err?.code === "22P02" || err?.code === "23502" ||
             err?.code === "23514" || err?.code === "22001") {
    status = 400;
    code = "INVALID_INPUT";
    message = "input violates data constraints";
  }

  if (status >= 500) {
    console.error(
      `[requestId=${requestId}]`,
      err?.stack || err
    );
  }

  res.setHeader("X-Request-ID", requestId);

  res.status(status).json({
    error: {
      code,
      message,
      details,
      requestId,
      timestamp
    }
  });
}
