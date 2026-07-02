import { Types } from "mongoose";
import { Analytics } from "../models/analitics.model";
import { ApiKey } from "../models/apikey.model";
import { ApiError } from "../../utils/errorhandler";
import {
  LogAnalyticsInput,
  GetAnalyticsQuery,
  AnalyticsResponse,
  AnalyticsStatsResponse,
  UsageOverTimeItem,
  TopEndpointItem,
  TopMethodItem
} from "./analytics.types";
import { CHANNELS } from "../../common/redis/channel";
import publishEvent from "../../common/redis/publisher";
import logger from "../../common/config/logger";

export class AnalyticsService {
  /**
   * Helper to format Mongoose Analytics document to standard response.
   */
  private formatAnalytics(doc: any): AnalyticsResponse {
    return {
      id: doc._id.toString(),
      apiKeyId: doc.apiKeyId.toString(),
      owner: doc.owner.toString(),
      endpoint: doc.endpoint,
      method: doc.method,
      allowed: doc.allowed,
      statusCode: doc.statusCode,
      responseTime: doc.responseTime,
      userAgent: doc.userAgent,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }

  /**
   * Logs a rate-limiting evaluation request.
   */
  public async logRequest(data: LogAnalyticsInput): Promise<AnalyticsResponse> {
    const log = await Analytics.create({
      apiKeyId: new Types.ObjectId(data.apiKeyId),
      owner: new Types.ObjectId(data.owner),
      endpoint: data.endpoint,
      method: data.method,
      allowed: data.allowed,
      statusCode: data.statusCode,
      responseTime: data.responseTime,
      userAgent: data.userAgent,
    });
     try{
       await publishEvent(
      CHANNELS.ANALYTICS,
      {
        endpoint: data.endpoint,
        method: data.method,
        allowed: data.allowed,
        timestamp: new Date()
      }
    );
     }catch(error){
      logger.error("[AnalyticsService] Failed to publish analytics event", error);


     }
    return this.formatAnalytics(log);
  }

  /**
   * Helper to retrieve all api key object IDs owned by a user.
   */
  private async getOwnerApiKeyIds(ownerId: string): Promise<Types.ObjectId[]> {
    const keys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) });
    return keys.map((k) => k._id as Types.ObjectId);
  }

  /**
   * Fetches paginated request logs with owner-based access control.
   */
  public async getAnalytics(
    ownerId: string,
    role: "admin" | "user",
    query: GetAnalyticsQuery
  ): Promise<{ logs: AnalyticsResponse[]; total: number; page: number; limit: number }> {
    const filter: any = {};

    // 1. Enforce access control in the service layer
    if (role === "admin") {
      // Admins can filter by any apiKeyId
      if (query.apiKeyId) {
        filter.apiKeyId = new Types.ObjectId(query.apiKeyId);
      }
    } else {
      // Normal users can only see logs of their own API Keys
      const userApiKeyIds = await this.getOwnerApiKeyIds(ownerId);

      if (query.apiKeyId) {
        const targetId = new Types.ObjectId(query.apiKeyId);
        const ownsKey = userApiKeyIds.some((id) => id.equals(targetId));
        if (!ownsKey) {
          throw new ApiError(403, "Access Denied: You do not own this API key.");
        }
        filter.apiKeyId = targetId;
      } else {
        filter.apiKeyId = { $in: userApiKeyIds };
      }
      // Ensure results are restricted to this owner
      filter.owner = new Types.ObjectId(ownerId);
    }

    // 2. Dynamic query filtering
    if (query.endpoint) {
      filter.endpoint = { $regex: query.endpoint, $options: "i" }; // case-insensitive substring
    }
    if (query.method) {
      filter.method = query.method.toUpperCase();
    }
    if (query.allowed !== undefined) {
      filter.allowed = query.allowed;
    }

    // 3. Date constraints
    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) {
        filter.createdAt.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.createdAt.$lte = query.endDate;
      }
    }

    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      Analytics.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Analytics.countDocuments(filter),
    ]);

    return {
      logs: logs.map((log) => this.formatAnalytics(log)),
      total,
      page,
      limit,
    };
  }

  /**
   * Fetches statistics and aggregated trends using a single database call (via aggregate facets).
   */
  public async getAnalyticsStats(
    ownerId: string,
    role: "admin" | "user",
    query: {
      apiKeyId?: string;
      timeframe: "24h" | "7d" | "30d" | "custom";
      startDate?: Date;
      endDate?: Date;
    }
  ): Promise<AnalyticsStatsResponse> {
    const filter: any = {};

    // 1. Enforce access control in the service layer
    if (role === "admin") {
      if (query.apiKeyId) {
        filter.apiKeyId = new Types.ObjectId(query.apiKeyId);
      }
    } else {
      const userApiKeyIds = await this.getOwnerApiKeyIds(ownerId);
      if (query.apiKeyId) {
        const targetId = new Types.ObjectId(query.apiKeyId);
        const ownsKey = userApiKeyIds.some((id) => id.equals(targetId));
        if (!ownsKey) {
          throw new ApiError(403, "Access Denied: You do not own this API key.");
        }
        filter.apiKeyId = targetId;
      } else {
        filter.apiKeyId = { $in: userApiKeyIds };
      }
      filter.owner = new Types.ObjectId(ownerId);
    }

    // 2. Set time constraint based on timeframe
    const startLimit = new Date();
    const endLimit = query.endDate || new Date();

    if (query.timeframe === "24h") {
      startLimit.setHours(startLimit.getHours() - 24);
      filter.createdAt = { $gte: startLimit, $lte: endLimit };
    } else if (query.timeframe === "7d") {
      startLimit.setDate(startLimit.getDate() - 7);
      filter.createdAt = { $gte: startLimit, $lte: endLimit };
    } else if (query.timeframe === "30d") {
      startLimit.setDate(startLimit.getDate() - 30);
      filter.createdAt = { $gte: startLimit, $lte: endLimit };
    } else if (query.timeframe === "custom" && query.startDate) {
      filter.createdAt = { $gte: query.startDate, $lte: endLimit };
    }

    // 3. Grouping format for time-series: 24h groups by hour, 7d/30d by date (YYYY-MM-DD)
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

    // Run aggregations in a facet pipeline
    const results = await Analytics.aggregate([
      { $match: filter },
      {
        $facet: {
          // Total volumes and average latency
          overallMetrics: [
            {
              $group: {
                _id: null,
                totalRequests: { $sum: 1 },
                allowedRequests: {
                  $sum: { $cond: [{ $eq: ["$allowed", true] }, 1, 0] },
                },
                blockedRequests: {
                  $sum: { $cond: [{ $eq: ["$allowed", false] }, 1, 0] },
                },
                averageResponseTime: { $avg: "$responseTime" },
              },
            },
          ],
          // Hourly or daily usage trend
          usageOverTime: [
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
            { $sort: { _id: 1 } },
          ],
          // Hot endpoints (top 10)
          topEndpoints: [
            {
              $group: {
                _id: "$endpoint",
                totalRequests: { $sum: 1 },
                allowedRequests: {
                  $sum: { $cond: [{ $eq: ["$allowed", true] }, 1, 0] },
                },
                blockedRequests: {
                  $sum: { $cond: [{ $eq: ["$allowed", false] }, 1, 0] },
                },
              },
            },
            { $sort: { totalRequests: -1 } },
            { $limit: 10 },
          ],
          // Methods distribution (top 5)
          topMethods: [
            {
              $group: {
                _id: "$method",
                totalRequests: { $sum: 1 },
              },
            },
            { $sort: { totalRequests: -1 } },
            { $limit: 5 },
          ],
        },
      },
    ]);

    const facet = results[0];
    const metrics = facet.overallMetrics[0] || {
      totalRequests: 0,
      allowedRequests: 0,
      blockedRequests: 0,
      averageResponseTime: 0,
    };

    const usageOverTime: UsageOverTimeItem[] = facet.usageOverTime.map((item: any) => ({
      date: item._id,
      totalRequests: item.totalRequests,
      allowedRequests: item.allowedRequests,
      blockedRequests: item.blockedRequests,
    }));

    const topEndpoints: TopEndpointItem[] = facet.topEndpoints.map((item: any) => ({
      endpoint: item._id,
      totalRequests: item.totalRequests,
      allowedRequests: item.allowedRequests,
      blockedRequests: item.blockedRequests,
    }));

    const topMethods: TopMethodItem[] = facet.topMethods.map((item: any) => ({
      method: item._id,
      totalRequests: item.totalRequests,
    }));

    return {
      totalRequests: metrics.totalRequests,
      allowedRequests: metrics.allowedRequests,
      blockedRequests: metrics.blockedRequests,
      averageResponseTime: Math.round(metrics.averageResponseTime || 0),
      usageOverTime,
      topEndpoints,
      topMethods,
    };
  }
}
