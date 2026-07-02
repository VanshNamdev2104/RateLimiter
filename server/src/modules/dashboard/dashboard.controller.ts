import { Request, Response, NextFunction } from "express";
import dashboardService from "./dashboard.service";
import { successResponse } from "../../utils/responsehandler";
import { ApiError } from "../../utils/errorhandler";

export class DashboardController {
    /**
     * Get general dashboard overview counts.
     */
    public getOverview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id;
            const role = req.user?.role;

            if (!userId || !role) {
                throw new ApiError(401, "Unauthorized: User context not found.");
            }

            const data = await dashboardService.getoverview(userId, role);
            successResponse(res, "Dashboard overview retrieved successfully", data);
        } catch (error) {
            next(error);
        }
    };

    /**
     * Get top API keys usage metrics in selected timeframe.
     */
    public getTopApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id;
            const role = req.user?.role;

            if (!userId || !role) {
                throw new ApiError(401, "Unauthorized: User context not found.");
            }

            const query = req.query as any;
            const data = await dashboardService.getTopApiKeys(userId, role, query);
            successResponse(res, "Top API Keys statistics retrieved successfully", data);
        } catch (error) {
            next(error);
        }
    };

    /**
     * Get top endpoints usage metrics.
     */
    public getTopEndpoints = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id;
            const role = req.user?.role;

            if (!userId || !role) {
                throw new ApiError(401, "Unauthorized: User context not found.");
            }

            const query = req.query as any;
            const data = await dashboardService.getTopEndpoints(userId, role, query);
            successResponse(res, "Top Endpoints statistics retrieved successfully", data);
        } catch (error) {
            next(error);
        }
    };

    /**
     * Get requests over time counts.
     */
    public getRequestsOverTime = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id;
            const role = req.user?.role;

            if (!userId || !role) {
                throw new ApiError(401, "Unauthorized: User context not found.");
            }

            const query = req.query as any;
            const data = await dashboardService.getRequestsOverTime(userId, role, query);
            successResponse(res, "Requests trend statistics retrieved successfully", data);
        } catch (error) {
            next(error);
        }
    };

    /**
     * Get recent analytics logs activity list.
     */
    public getRecentActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id;
            const role = req.user?.role;

            if (!userId || !role) {
                throw new ApiError(401, "Unauthorized: User context not found.");
            }

            const limit = (req.query as any).limit;
            const data = await dashboardService.getRecentActivity(userId, role, limit);
            successResponse(res, "Recent activity retrieved successfully", data);
        } catch (error) {
            next(error);
        }
    };
}
export default new DashboardController();
