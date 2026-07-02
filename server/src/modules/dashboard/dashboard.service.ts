import { Analytics } from "../models/analitics.model";
import { ApiKey } from "../models/apikey.model";
import {
    Dashboardoverview,
    DashboardTimeframeQuery,
    TopEndpointItem,
    RequestOverTimeItem,
    RecentActivityItem
} from "./dashboard.types";
import { Types } from "mongoose";

class DashboardService {
    /**
     * Helper to compute date range filters based on timeframe query parameters.
     */
    private getTimeframeFilter(
        timeframe: "24h" | "7d" | "30d" | "custom",
        startDate?: Date,
        endDate?: Date
    ): any {
        const filter: any = {};
        const startLimit = new Date();
        const endLimit = endDate || new Date();

        if (timeframe === "24h") {
            startLimit.setHours(startLimit.getHours() - 24);
            filter.$gte = startLimit;
            filter.$lte = endLimit;
        } else if (timeframe === "7d") {
            startLimit.setDate(startLimit.getDate() - 7);
            filter.$gte = startLimit;
            filter.$lte = endLimit;
        } else if (timeframe === "30d") {
            startLimit.setDate(startLimit.getDate() - 30);
            filter.$gte = startLimit;
            filter.$lte = endLimit;
        } else if (timeframe === "custom" && startDate) {
            filter.$gte = startDate;
            filter.$lte = endLimit;
        }
        return filter;
    }

    /**
     * Retrieves dashboard overview statistics for user or admin context.
     * Enforces strict owner-based access control inside the service layer.
     */
    public async getoverview(ownerId: string, role: "admin" | "user"): Promise<Dashboardoverview> {
        let matchFilter: any = {};
        let keyFilter: any = { isActive: true };

        // 1. Enforce Access Control in the Service Layer
        if (role !== "admin") {
            const userKeys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) });
            const userKeyIds = userKeys.map((k) => k._id as Types.ObjectId);

            // If the user has no API Keys, return empty dashboard metrics immediately
            if (userKeyIds.length === 0) {
                return {
                    totalRequests: 0,
                    allowedRequests: 0,
                    blockedRequests: 0,
                    activeApiKey: 0,
                    topApiKeys: [],
                };
            }

            matchFilter.apiKeyId = { $in: userKeyIds };
            keyFilter.owner = new Types.ObjectId(ownerId);
        }

        // 2. Fetch counts & top usage aggregation
        const [
            totalRequests,
            allowedRequests,
            blockedRequests,
            activeApiKey,
            topApiKeysRaw
        ] = await Promise.all([
            Analytics.countDocuments(matchFilter),
            Analytics.countDocuments({ ...matchFilter, allowed: true }),
            Analytics.countDocuments({ ...matchFilter, allowed: false }),
            ApiKey.countDocuments(keyFilter),
            Analytics.aggregate([
                { $match: matchFilter },
                { $group: { _id: "$apiKeyId", requests: { $sum: 1 } } },
                { $sort: { requests: -1 } },
                { $limit: 5 }
            ])
        ]);

        // 3. Resolve the API key names and values for top keys
        const topApiKeyIds = topApiKeysRaw.map((item) => item._id);
        const apiKeysInfo = await ApiKey.find({ _id: { $in: topApiKeyIds } });

        const topApiKeys = topApiKeysRaw.map((item) => {
            const info = apiKeysInfo.find((k) => (k._id as Types.ObjectId).equals(item._id));
            const displayName = info
                ? `${info.name} (${info.apikey.substring(0, 8)}...)`
                : "Unknown Key";
            return {
                apiKey: displayName,
                requests: item.requests,
            };
        });

        return {
            totalRequests,
            allowedRequests,
            blockedRequests,
            activeApiKey,
            topApiKeys,
        };
    }

    /**
     * Retrieves the top API keys ranked by request volume.
     */
    public async getTopApiKeys(
        ownerId: string,
        role: "admin" | "user",
        query: DashboardTimeframeQuery
    ): Promise<{ apiKey: string; requests: number }[]> {
        const matchFilter: any = {};

        // 1. Access Control
        if (role !== "admin") {
            const userKeys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) });
            const userKeyIds = userKeys.map((k) => k._id as Types.ObjectId);
            if (userKeyIds.length === 0) return [];
            matchFilter.apiKeyId = { $in: userKeyIds };
        }

        // 2. Apply Timeframe constraints
        const timeFilter = this.getTimeframeFilter(query.timeframe, query.startDate, query.endDate);
        if (Object.keys(timeFilter).length > 0) {
            matchFilter.createdAt = timeFilter;
        }

        // 3. Aggregate top usage
        const aggregation = await Analytics.aggregate([
            { $match: matchFilter },
            { $group: { _id: "$apiKeyId", requests: { $sum: 1 } } },
            { $sort: { requests: -1 } },
            { $limit: 10 }
        ]);

        if (aggregation.length === 0) return [];

        // 4. Resolve key names and key string fragments
        const apiKeyIds = aggregation.map((item) => item._id);
        const apiKeysInfo = await ApiKey.find({ _id: { $in: apiKeyIds } });

        return aggregation.map((item) => {
            const info = apiKeysInfo.find((k) => (k._id as Types.ObjectId).equals(item._id));
            const displayName = info
                ? `${info.name} (${info.apikey.substring(0, 8)}...)`
                : "Unknown Key";
            return {
                apiKey: displayName,
                requests: item.requests,
            };
        });
    }

    /**
     * Retrieves the top endpoints hit, detailing total volume alongside allowed vs blocked metrics.
     */
    public async getTopEndpoints(
        ownerId: string,
        role: "admin" | "user",
        query: DashboardTimeframeQuery
    ): Promise<TopEndpointItem[]> {
        const matchFilter: any = {};

        // 1. Access Control
        if (role !== "admin") {
            const userKeys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) });
            const userKeyIds = userKeys.map((k) => k._id as Types.ObjectId);
            if (userKeyIds.length === 0) return [];
            matchFilter.apiKeyId = { $in: userKeyIds };
        }

        // 2. Apply Timeframe constraints
        const timeFilter = this.getTimeframeFilter(query.timeframe, query.startDate, query.endDate);
        if (Object.keys(timeFilter).length > 0) {
            matchFilter.createdAt = timeFilter;
        }

        // 3. Aggregate top endpoints
        const aggregation = await Analytics.aggregate([
            { $match: matchFilter },
            {
                $group: {
                    _id: "$endpoint",
                    requests: { $sum: 1 },
                    allowedRequests: {
                        $sum: { $cond: [{ $eq: ["$allowed", true] }, 1, 0] },
                    },
                    blockedRequests: {
                        $sum: { $cond: [{ $eq: ["$allowed", false] }, 1, 0] },
                    },
                },
            },
            { $sort: { requests: -1 } },
            { $limit: 10 }
        ]);

        return aggregation.map((item) => ({
            endpoint: item._id,
            requests: item.requests,
            allowedRequests: item.allowedRequests,
            blockedRequests: item.blockedRequests,
        }));
    }

    /**
     * Retrieves requests volume over time (hourly for 24h, daily for longer periods).
     */
    public async getRequestsOverTime(
        ownerId: string,
        role: "admin" | "user",
        query: DashboardTimeframeQuery
    ): Promise<RequestOverTimeItem[]> {
        const matchFilter: any = {};

        // 1. Access Control
        if (role !== "admin") {
            const userKeys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) });
            const userKeyIds = userKeys.map((k) => k._id as Types.ObjectId);
            if (userKeyIds.length === 0) return [];
            matchFilter.apiKeyId = { $in: userKeyIds };
        }

        // 2. Apply Timeframe constraints
        const timeFilter = this.getTimeframeFilter(query.timeframe, query.startDate, query.endDate);
        if (Object.keys(timeFilter).length > 0) {
            matchFilter.createdAt = timeFilter;
        }

        // 3. Determine aggregation intervals
        const isHourly = query.timeframe === "24h";
        const dateGroupId = isHourly
            ? {
                  $dateToString: {
                      format: "%Y-%m-%d %H:00",
                      date: "$createdAt",
                      timezone: "UTC",
                  },
              }
            : {
                  $dateToString: {
                      format: "%Y-%m-%d",
                      date: "$createdAt",
                      timezone: "UTC",
                  },
              };

        // 4. Aggregate usage
        const aggregation = await Analytics.aggregate([
            { $match: matchFilter },
            {
                $group: {
                    _id: dateGroupId,
                    totalRequests: { $sum: 1 },
                    allowedRequests: {
                        $sum: { $cond: [{ $eq: ["$allowed", true] }, 1, 0] },
                    },
                    blockedRequests: {
                        $sum: { $cond: [{ $eq: ["$allowed", false] }, 1, 0] },
                    },
                },
            },
            { $sort: { _id: 1 } }
        ]);

        return aggregation.map((item) => ({
            date: item._id,
            totalRequests: item.totalRequests,
            allowedRequests: item.allowedRequests,
            blockedRequests: item.blockedRequests,
        }));
    }

    /**
     * Retrieves the list of most recent requests.
     */
    public async getRecentActivity(
        ownerId: string,
        role: "admin" | "user",
        limit: number
    ): Promise<RecentActivityItem[]> {
        const matchFilter: any = {};

        // 1. Access Control
        if (role !== "admin") {
            const userKeys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) });
            const userKeyIds = userKeys.map((k) => k._id as Types.ObjectId);
            if (userKeyIds.length === 0) return [];
            matchFilter.apiKeyId = { $in: userKeyIds };
        }

        // 2. Query logs
        const logs = await Analytics.find(matchFilter)
            .sort({ createdAt: -1 })
            .limit(limit);

        if (logs.length === 0) return [];

        // 3. Join ApiKey information
        const apiKeyIds = logs.map((log) => log.apiKeyId);
        const apiKeysInfo = await ApiKey.find({ _id: { $in: apiKeyIds } });

        return logs.map((log) => {
            const info = apiKeysInfo.find((k) => (k._id as Types.ObjectId).equals(log.apiKeyId));
            const displayName = info
                ? `${info.name} (${info.apikey.substring(0, 8)}...)`
                : "Unknown Key";

            return {
                id: log._id.toString(),
                apiKeyName: displayName,
                endpoint: log.endpoint,
                method: log.method,
                allowed: log.allowed,
                statusCode: log.statusCode,
                responseTime: log.responseTime,
                createdAt: log.createdAt,
            };
        });
    }
}

export default new DashboardService();