import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/app-error";
import logger from "../utils/logger";

const SEQUELIZE_CONNECTION_ERRORS = new Set([
  "SequelizeConnectionError",
  "SequelizeConnectionRefusedError",
  "SequelizeAccessDeniedError",
  "SequelizeHostNotFoundError",
  "SequelizeHostNotReachableError",
  "SequelizeInvalidConnectionError",
  "SequelizeConnectionTimedOutError",
]);

export const errorHandlerMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    const instance = req.path;

    const isErrorSequelizeConnectionError = SEQUELIZE_CONNECTION_ERRORS.has(err.constructor.name) || SEQUELIZE_CONNECTION_ERRORS.has(err.name);
    
    if (isErrorSequelizeConnectionError) {
        logger.error(`Database connection error on ${instance}: ${err.message}`);
        res.set("Retry-After", "5");
        res.status(503).set("Content-Type", "application/problem+json").json({
            type: "/service-unavailable",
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


    logger.error({err}, "Unexpected error");
    res.status(500).set("Content-Type", "application/problem+json").json({
        type: "/internal-server-error",
        title: "Internal Server Error",
        status: 500,
        detail: "An unexpected error occurred. Please try again later.",
        instance,
    });

}