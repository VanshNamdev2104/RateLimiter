import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/dotenv";
import { ApiError } from "../../utils/errorhandler";
import { JWTAccessPayload } from "../../modules/auth/auth.types";
import redisClient from "../config/redis";
import logger from "../config/logger";
// Extend Express Request interface to include the user object
declare global {
  namespace Express {
    interface Request {
      user?: JWTAccessPayload;
    }
  }
}

/**
 * Authentication middleware that verifies the JWT access token.
 */
export const authenticateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let token = "";

    // 1. Check Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }
    // 2. Check cookies as fallback
    else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new ApiError(401, "Access token missing. Please log in."));
    }

    // Check if token is blacklisted
    const isBlacklisted = await redisClient.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      return next(new ApiError(401, "Your access token has been revoked. Please log in again."));
    }

    // Verify token
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET!) as JWTAccessPayload;

    // Attach user payload to request
    req.user = decoded;
    next();
  } catch (error: any) {
    logger.error(`Authentication failed: ${error.message}`);
    if (error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Your access token has expired. Please log in again."));
    }
    if (error.name === "JsonWebTokenError") {
      return next(new ApiError(401, "Invalid access token. Please log in again."));
    }
    next(new ApiError(401, "Authentication failed."));
  }
};
