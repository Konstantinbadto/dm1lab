"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const supertest_1 = __importDefault(require("supertest"));
const app_js_1 = require("./app.js");
const collectionService = {
    create: vitest_1.vi.fn(),
    list: vitest_1.vi.fn(),
    getById: vitest_1.vi.fn(),
    update: vitest_1.vi.fn(),
    delete: vitest_1.vi.fn()
};
function app() {
    return (0, app_js_1.createApp)({ collectionService });
}
(0, vitest_1.describe)("HTTP error handling", () => {
    (0, vitest_1.it)("returns validation error with field details", async () => {
        const response = await (0, supertest_1.default)(app())
            .post("/api/v1/collections")
            .send({
            user_id: "invalid",
            name: ""
        });
        (0, vitest_1.expect)(response.status).toBe(400);
        (0, vitest_1.expect)(response.body.error.code).toBe("VALIDATION_ERROR");
        (0, vitest_1.expect)(response.body.error.details.length).toBeGreaterThan(0);
        (0, vitest_1.expect)(response.body.error.details[0].field).toBeTruthy();
    });
    (0, vitest_1.it)("rejects unknown fields", async () => {
        const response = await (0, supertest_1.default)(app())
            .post("/api/v1/collections")
            .send({
            user_id: "550e8400-e29b-41d4-a716-446655440000",
            name: "Books",
            role: "admin"
        });
        (0, vitest_1.expect)(response.status).toBe(400);
        (0, vitest_1.expect)(response.body.error.code).toBe("MALFORMED_JSON");
    });
    (0, vitest_1.it)("returns 404 for unknown route", async () => {
        const response = await (0, supertest_1.default)(app())
            .get("/api/v1/unknown");
        (0, vitest_1.expect)(response.status).toBe(404);
        (0, vitest_1.expect)(response.body.error.code).toBe("NOT_FOUND");
    });
    (0, vitest_1.it)("hides internal errors and includes request ID", async () => {
        collectionService.list.mockRejectedValueOnce(new Error("secret database connection details"));
        const spy = vitest_1.vi.spyOn(console, "error").mockImplementation(() => { });
        const response = await (0, supertest_1.default)(app())
            .get("/api/v1/collections");
        (0, vitest_1.expect)(response.status).toBe(500);
        (0, vitest_1.expect)(response.body.error.message).toBe("internal server error");
        (0, vitest_1.expect)(response.text).not.toContain("secret database");
        (0, vitest_1.expect)(response.headers["x-request-id"])
            .toBe(response.body.error.requestId);
        (0, vitest_1.expect)(spy).toHaveBeenCalled();
        spy.mockRestore();
    });
    (0, vitest_1.it)("rejects invalid UUID path parameter", async () => {
        const response = await (0, supertest_1.default)(app())
            .get("/api/v1/collections/abc");
        (0, vitest_1.expect)(response.status).toBe(400);
        (0, vitest_1.expect)(response.body.error.code).toBe("VALIDATION_ERROR");
    });
    (0, vitest_1.it)("rejects limit greater than 100", async () => {
        const response = await (0, supertest_1.default)(app())
            .get("/api/v1/collections?limit=1000");
        (0, vitest_1.expect)(response.status).toBe(400);
        (0, vitest_1.expect)(response.body.error.code).toBe("VALIDATION_ERROR");
    });
});
