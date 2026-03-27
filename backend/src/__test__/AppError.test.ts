import { describe, it, expect } from "vitest";
import { AppError } from "../utils/AppError";

describe("AppError", () => {
  it("stores all provided fields", () => {
    const error = new AppError("Validation failed", 422, "/problems/validation", "Unprocessable Entity");
    expect(error.statusCode).toBe(422);
    expect(error.message).toBe("Validation failed");
    expect(error.type).toBe("/problems/validation");
    expect(error.title).toBe("Unprocessable Entity");
  });

  it("is an instance of Error", () => {
    const error = new AppError("Something went wrong", 500);
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
  });

  it("applies default type and title for 400", () => {
    const error = new AppError("Bad input", 400);
    expect(error.type).toBe("/problems/bad-request");
    expect(error.title).toBe("Bad Request");
  });

  it("applies default type and title for 404", () => {
    const error = new AppError("Not found", 404);
    expect(error.type).toBe("/problems/not-found");
    expect(error.title).toBe("Not Found");
  });

  it("applies default type and title for 503", () => {
    const error = new AppError("Unavailable", 503);
    expect(error.type).toBe("/problems/service-unavailable");
    expect(error.title).toBe("Service Unavailable");
  });

  it("applies fallback defaults for unknown status code", () => {
    const error = new AppError("Unknown", 418);
    expect(error.type).toBe("/problems/internal-error");
    expect(error.title).toBe("Internal Server Error");
  });

  it("uses explicitly provided type and title over defaults", () => {
    const error = new AppError("Custom", 400, "/problems/custom", "Custom Title");
    expect(error.type).toBe("/problems/custom");
    expect(error.title).toBe("Custom Title");
  });
});
