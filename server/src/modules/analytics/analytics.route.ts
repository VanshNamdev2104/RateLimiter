import { Router } from "express";
import { AnalyticsController } from "./analytics.controller";
import { authenticateUser } from "../../common/middlewares/auth.middleware";
import {
  getAnalyticsSchema,
  getAnalyticsStatsSchema,
  validateQuery,
} from "./analytics.validation";

const analyticsRouter = Router();
const controller = new AnalyticsController();

// Require user authentication for all analytics endpoints
analyticsRouter.use(authenticateUser);

/**
 * @openapi
 * components:
 *   schemas:
 *     RequestLog:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "60c72b2f9b1d8a23c4a2a345"
 *         apiKeyId:
 *           type: string
 *           example: "60c72b2f9b1d8a23c4a2a111"
 *         owner:
 *           type: string
 *           example: "60c72b2f9b1d8a23c4a2a222"
 *         endpoint:
 *           type: string
 *           example: "/api/test-limit"
 *         method:
 *           type: string
 *           example: "GET"
 *         allowed:
 *           type: boolean
 *           example: true
 *         statusCode:
 *           type: integer
 *           example: 200
 *         responseTime:
 *           type: number
 *           example: 12.5
 *         userAgent:
 *           type: string
 *           example: "Mozilla/5.0..."
 *         createdAt:
 *           type: string
 *           format: date-time
 *     AnalyticsStats:
 *       type: object
 *       properties:
 *         totalRequests:
 *           type: integer
 *           example: 1500
 *         allowedRequests:
 *           type: integer
 *           example: 1420
 *         blockedRequests:
 *           type: integer
 *           example: 80
 *         successRate:
 *           type: number
 *           example: 94.67
 *         averageResponseTime:
 *           type: number
 *           example: 15.4
 *         topEndpoints:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               endpoint:
 *                 type: string
 *                 example: "/api/test-limit"
 *               count:
 *                 type: integer
 *                 example: 850
 *         usageTrend:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               timestamp:
 *                 type: string
 *                 example: "2026-06-24T12:00:00.000Z"
 *               count:
 *                 type: integer
 *                 example: 45
 */

/**
 * @openapi
 * /api/analytics:
 *   get:
 *     summary: Retrieve detailed request log history
 *     description: Fetches paginated request logs. Supports filtering by apiKeyId, endpoint, method, allowed status, and date range.
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: apiKeyId
 *         schema:
 *           type: string
 *         description: Filter logs by API key document ID
 *       - in: query
 *         name: endpoint
 *         schema:
 *           type: string
 *         description: Filter by request endpoint
 *       - in: query
 *         name: method
 *         schema:
 *           type: string
 *           enum: [GET, POST, PUT, DELETE, PATCH]
 *         description: Filter by HTTP method
 *       - in: query
 *         name: allowed
 *         schema:
 *           type: boolean
 *         description: Filter by whether the request was allowed by the rate limiter
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date filter (ISO 8601)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date filter (ISO 8601)
 *     responses:
 *       200:
 *         description: Request log history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Analytics history retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     logs:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/RequestLog'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 100
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         totalPages:
 *                           type: integer
 *                           example: 10
 *       401:
 *         description: Unauthorized
 */
analyticsRouter.get("/", validateQuery(getAnalyticsSchema), controller.getAnalytics);

/**
 * @openapi
 * /api/analytics/stats:
 *   get:
 *     summary: Retrieve aggregated usage statistics and trends
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: apiKeyId
 *         schema:
 *           type: string
 *         description: Filter stats by specific API Key ID
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: string
 *           enum: [24h, 7d, 30d, custom]
 *           default: 24h
 *         description: Pre-configured timeframe for aggregations
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date for custom timeframe
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date for custom timeframe
 *     responses:
 *       200:
 *         description: Aggregated stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Analytics stats retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/AnalyticsStats'
 *       401:
 *         description: Unauthorized
 */
analyticsRouter.get(
  "/stats",
  validateQuery(getAnalyticsStatsSchema),
  controller.getAnalyticsStats
);

export default analyticsRouter;
