import { Request, Response, NextFunction } from "express";
import logger from "../common/config/logger";

/**
 * Custom API Error class to handle operational errors with status codes and structured details.
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: any;
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, errors: any = null, stack = "") {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Global error handling middleware for Express.
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || null;

  // Handle specific database or signature errors if needed (e.g. JWT errors, Prisma/Mongoose errors, etc.)
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token. Please log in again.";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your token has expired. Please log in again.";
  }

  const isProduction = process.env.NODE_ENV === "production";

  // In production, mask server/programming errors
  if (!err.isOperational && !err.statusCode) {
    statusCode = 500;
    message = isProduction ? "An unexpected error occurred on the server" : err.message;
  }

  const response = {
    success: false,
    statusCode,
    message,
    ...(errors && { errors }),
    ...(!isProduction && { stack: err.stack }),
  };

  // Log error using Winston logger
  if (!isProduction) {
    logger.error(`[Error] ${statusCode} - ${message}`, { error: err });
  } else if (statusCode === 500) {
    // In production, only log internal server errors (500) to avoid spamming logs with client errors
    logger.error(`[Fatal Error]`, { error: err });
  }

  res.status(statusCode).json(response);
};
