import { describe, it, expect, vi, beforeEach } from "vitest";
import { AppError } from "../utils/AppError";
import { errorHandler } from "../middleware/ErrorHandler";
import type { Request, Response, NextFunction } from "express";

// Mock logger so no pino output during tests
vi.mock("../utils/logger", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

function makeMocks() {
  const json = vi.fn();
  const set = vi.fn().mockReturnThis();
  const status = vi.fn().mockReturnValue({ set, json, status: vi.fn() });

  // Chain: res.status(x).set(y).json(z) and res.set(y).json(z)
  const res = {
    status: vi.fn().mockImplementation(() => ({
      set: vi.fn().mockImplementation(() => ({ json })),
      json,
    })),
    set: vi.fn().mockReturnThis(),
    json,
  } as unknown as Response;

  const req = { path: "/api/posts/99" } as Request;
  const next = vi.fn() as unknown as NextFunction;
  return { req, res, next, json };
}

describe("errorHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("formats AppError as RFC 7807 with correct status", async () => {
    const { req, res, next } = makeMocks();
    const err = new AppError("Post not found", 404, "/problems/not-found", "Not Found");

    errorHandler(err, req, res, next);

    expect((res.status as ReturnType<typeof vi.fn>)).toHaveBeenCalledWith(404);
  });

  it("includes all RFC 7807 fields in the response body for AppError", () => {
    const capturedJson = vi.fn();
    const res = {
      status: vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({ json: capturedJson }),
      }),
      set: vi.fn().mockReturnThis(),
      json: capturedJson,
    } as unknown as Response;
    const req = { path: "/api/posts/99" } as Request;
    const next = vi.fn() as unknown as NextFunction;

    const err = new AppError("Post not found", 404, "/problems/not-found", "Not Found");
    errorHandler(err, req, res, next);

    expect(capturedJson).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "/problems/not-found",
        title: "Not Found",
        status: 404,
        detail: "Post not found",
        instance: "/api/posts/99",
      })
    );
  });

  it("returns 500 for unknown errors", () => {
    const capturedJson = vi.fn();
    const res = {
      status: vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({ json: capturedJson }),
      }),
      set: vi.fn().mockReturnThis(),
      json: capturedJson,
    } as unknown as Response;
    const req = { path: "/api/test" } as Request;
    const next = vi.fn() as unknown as NextFunction;

    const err = new Error("boom");
    errorHandler(err, req, res, next);

    expect((res.status as ReturnType<typeof vi.fn>)).toHaveBeenCalledWith(500);
    expect(capturedJson).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Internal Server Error",
        status: 500,
      })
    );
  });

  it("maps SequelizeConnectionRefusedError to 503 with Retry-After header", () => {
    const capturedJson = vi.fn();
    const mockSet = vi.fn().mockReturnValue({ json: capturedJson });
    const mockStatus = vi.fn().mockReturnValue({ set: mockSet });
    const res = {
      status: mockStatus,
      set: vi.fn().mockReturnThis(),
      json: capturedJson,
    } as unknown as Response;
    const req = { path: "/api/posts" } as Request;
    const next = vi.fn() as unknown as NextFunction;

    // Simulate a Sequelize connection error by giving an Error the right name
    const seqErr = new Error("connect ECONNREFUSED");
    seqErr.name = "SequelizeConnectionRefusedError";
    Object.defineProperty(seqErr, "constructor", {
      value: { name: "SequelizeConnectionRefusedError" },
    });

    errorHandler(seqErr, req, res, next);

    expect(mockStatus).toHaveBeenCalledWith(503);
    expect((res.set as ReturnType<typeof vi.fn>)).toHaveBeenCalledWith("Retry-After", "5");
  });
});
