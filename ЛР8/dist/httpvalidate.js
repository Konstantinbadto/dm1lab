"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestValidationError = void 0;
exports.validateBody = validateBody;
exports.validateParams = validateParams;
exports.validateQuery = validateQuery;
class RequestValidationError extends Error {
    details;
    code;
    constructor(details, code = "VALIDATION_ERROR") {
        super("request validation failed");
        this.details = details;
        this.code = code;
    }
}
exports.RequestValidationError = RequestValidationError;
function formatIssues(error) {
    return error.issues.map(issue => ({
        field: issue.path.join(".") || "body",
        issue: issue.message
    }));
}
function validateBody(schema) {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const unknownFields = result.error.issues.filter(issue => issue.code === "unrecognized_keys");
            if (unknownFields.length) {
                return next(new RequestValidationError(formatIssues(result.error), "MALFORMED_JSON"));
            }
            return next(new RequestValidationError(formatIssues(result.error)));
        }
        req.body = result.data;
        next();
    };
}
function validateParams(schema) {
    return (req, _res, next) => {
        const result = schema.safeParse(req.params);
        if (!result.success) {
            return next(new RequestValidationError(formatIssues(result.error)));
        }
        next();
    };
}
function validateQuery(schema) {
    return (req, _res, next) => {
        const result = schema.safeParse(req.query);
        if (!result.success) {
            return next(new RequestValidationError(formatIssues(result.error)));
        }
        req.query = result.data;
        next();
    };
}
