import { Request, Response, NextFunction } from "express";
import { AnalyticsService } from "./analytics.service";
import { successResponse } from "../../utils/responsehandler";
import { ApiError } from "../../utils/errorhandler";

export class AnalyticsController {
  private analyticsService = new AnalyticsService();

  /**
   * Handler to retrieve paginated request logs.
   * Leverages validateQuery middleware to ensure query params are formatted correctly.
   */
  public getAnalytics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.id;
      const role = req.user?.role;

      if (!userId || !role) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const query = req.query as any;

      const result = await this.analyticsService.getAnalytics(userId, role, query);

      successResponse(res, "Analytics logs retrieved successfully", result);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handler to retrieve aggregated metrics and statistics.
   * Leverages validateQuery middleware to validate custom timeframes.
   */
  public getAnalyticsStats = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.id;
      const role = req.user?.role;

      if (!userId || !role) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const query = req.query as any;

      const result = await this.analyticsService.getAnalyticsStats(userId, role, query);

      successResponse(res, "Analytics statistics retrieved successfully", result);
    } catch (error) {
      next(error);
    }
  };
}
