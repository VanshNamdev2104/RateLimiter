import { Request, Response, NextFunction } from "express";
import { ApiError } from "../../utils/errorhandler";

/**
 * Authorization middleware to check if user has required roles.
 */
export const authorizeRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required. Please log in first."));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access denied. Requires one of the roles: ${roles.join(", ")}`)
      );
    }

    next();
  };
};
