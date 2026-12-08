"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    code;
    constructor(statusCode, code, message) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = "AppError";
    }
    static badRequest(message) {
        return new AppError(400, "INVALID_INPUT", message);
    }
    static notFound(message = "resource not found") {
        return new AppError(404, "NOT_FOUND", message);
    }
    static conflict(message) {
        return new AppError(409, "CONFLICT", message);
    }
}
exports.AppError = AppError;
