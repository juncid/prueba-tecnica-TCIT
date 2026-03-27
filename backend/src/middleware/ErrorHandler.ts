import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import logger from "../utils/Logger";

const SEQUELIZE_CONNECTION_ERRORS = new Set([
  "SequelizeConnectionError",
  "SequelizeConnectionRefusedError",
  "SequelizeAccessDeniedError",
  "SequelizeHostNotFoundError",
  "SequelizeHostNotReachableError",
  "SequelizeInvalidConnectionError",
  "SequelizeConnectionTimedOutError",
]);

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const instance = req.path;

  // Sequelize connection errors → 503
  if (SEQUELIZE_CONNECTION_ERRORS.has(err.constructor.name) || SEQUELIZE_CONNECTION_ERRORS.has(err.name)) {
    logger.error({ err }, "Database connection error");
    res.set("Retry-After", "5");
    res.status(503).set("Content-Type", "application/problem+json").json({
      type: "/problems/service-unavailable",
      title: "Service Unavailable",
      status: 503,
      detail: "The database is currently unavailable. Please retry later.",
      instance,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).set("Content-Type", "application/problem+json").json({
      type: err.type,
      title: err.title,
      status: err.statusCode,
      detail: err.message,
      instance,
    });
    return;
  }

  logger.error({ err }, "Unexpected error");
  res.status(500).set("Content-Type", "application/problem+json").json({
    type: "/problems/internal-error",
    title: "Internal Server Error",
    status: 500,
    detail: "An unexpected error occurred.",
    instance,
  });
};
