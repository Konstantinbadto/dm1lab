
import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";

const collectionService = {
  create: vi.fn(),
  list: vi.fn(),
  getById: vi.fn(),
  update: vi.fn(),
  delete: vi.fn()
};

function app() {
  return createApp({ collectionService });
}

describe("HTTP error handling", () => {
  it("returns validation error with field details", async () => {
    const response = await request(app())
      .post("/api/v1/collections")
      .send({
        user_id: "invalid",
        name: ""
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.details.length).toBeGreaterThan(0);
    expect(response.body.error.details[0].field).toBeTruthy();
  });

  it("rejects unknown fields", async () => {
    const response = await request(app())
      .post("/api/v1/collections")
      .send({
        user_id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Books",
        role: "admin"
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("MALFORMED_JSON");
  });

  it("returns 404 for unknown route", async () => {
    const response = await request(app())
      .get("/api/v1/unknown");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("hides internal errors and includes request ID", async () => {
    collectionService.list.mockRejectedValueOnce(
      new Error("secret database connection details")
    );

    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app())
      .get("/api/v1/collections");

    expect(response.status).toBe(500);
    expect(response.body.error.message).toBe("internal server error");
    expect(response.text).not.toContain("secret database");
    expect(response.headers["x-request-id"])
      .toBe(response.body.error.requestId);

    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("rejects invalid UUID path parameter", async () => {
    const response = await request(app())
      .get("/api/v1/collections/abc");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects limit greater than 100", async () => {
    const response = await request(app())
      .get("/api/v1/collections?limit=1000");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
