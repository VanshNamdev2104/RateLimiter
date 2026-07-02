import { Request, Response, NextFunction } from "express";
import { ApiKey } from "../../modules/models/apikey.model";
import limiterService from "../../modules/limiter/limiter.service";
import { AnalyticsService } from "../../modules/analytics/analytics.service";
import { ApiError } from "../../utils/errorhandler";
import logger from "../config/logger";
import { hashApiKey } from "../../utils/crypto";

const analyticsService = new AnalyticsService();

/**
 * Middleware that validates the client's API key, evaluates rate limiting constraints via Token Bucket,
 * and logs request metrics (response time, status codes, user agent) to analytics on completion.
 */
export const rateLimiter = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const startTime = Date.now();
    let rawApiKey = "";

    try {
        rawApiKey = req.headers["x-api-key"] as string;
        if (!rawApiKey) {
            throw new ApiError(400, "Api key is required");
        }
        const hashapikey = hashApiKey(rawApiKey);

        const api = await ApiKey.findOne({ apikey: hashapikey, isActive: true });
        if (!api) {
            throw new ApiError(401, "Invalid or inactive Api key");
        }

        // Register event listener to log analytics when the response finishes
        res.on("finish", async () => {
            try {
                const responseTime = Date.now() - startTime;
                const statusCode = res.statusCode;
                const allowed = statusCode < 400; // Success or redirect codes indicate allowed access

                await analyticsService.logRequest({
                    apiKeyId: api._id,
                    owner: api.owner,
                    endpoint: req.originalUrl,
                    method: req.method,
                    allowed,
                    statusCode,
                    responseTime,
                    userAgent: req.headers["user-agent"],
                });
            } catch (logError) {
                logger.error("Failed to log request analytics:", logError);
            }
        });

        // Consume a token from the rate limit bucket
        const result = await limiterService.consumeTokens({
            apikey: hashapikey,
            maxTokens: api.maxTokens,
            refillRate: api.refillRate,
            algorithm: api.algorithm
        });
        res.setHeader("X-RateLimit-Limit", String(api.maxTokens));
        res.setHeader("X-RateLimit-Remaining", String(result.remainingTokens));
        res.setHeader("X-RateLimit-Retry-Rate", String(api.refillRate));

        if (!result.allowed) {
            res.setHeader("X-RateLimit-Retry-After", result.retryAfter?.toFixed(2) ?? "1");
            throw new ApiError(429, "Rate limit exceeded");
        }

        next();
    } catch (error) {
        next(error);
    }
};




