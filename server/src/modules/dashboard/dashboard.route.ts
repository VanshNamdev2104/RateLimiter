import { Router } from "express";
import dashboardController from "./dashboard.controller";
import { authenticateUser } from "../../common/middlewares/auth.middleware";
import {
    dashboardTimeframeSchema,
    recentActivitySchema,
    validateQuery,
} from "./dashboard.validation";

const router = Router();

// Protect all dashboard endpoints with authentication
router.use(authenticateUser);

/**
 * @openapi
 * components:
 *   schemas:
 *     DashboardOverview:
 *       type: object
 *       properties:
 *         totalRequests:
 *           type: integer
 *           example: 12000
 *         allowedRequests:
 *           type: integer
 *           example: 11400
 *         blockedRequests:
 *           type: integer
 *           example: 600
 *         activeKeysCount:
 *           type: integer
 *           example: 3
 *     TopApiKey:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "60c72b2f9b1d8a23c4a2a111"
 *         name:
 *           type: string
 *           example: "Production Key"
 *         totalRequests:
 *           type: integer
 *           example: 9500
 *         allowedRequests:
 *           type: integer
 *           example: 9100
 *         blockedRequests:
 *           type: integer
 *           example: 400
 *     TopEndpoint:
 *       type: object
 *       properties:
 *         endpoint:
 *           type: string
 *           example: "/api/v1/resource"
 *         method:
 *           type: string
 *           example: "POST"
 *         totalRequests:
 *           type: integer
 *           example: 4200
 *     RequestTrend:
 *       type: object
 *       properties:
 *         timestamp:
 *           type: string
 *           example: "2026-06-24T00:00:00.000Z"
 *         total:
 *           type: integer
 *           example: 150
 *         allowed:
 *           type: integer
 *           example: 145
 *         blocked:
 *           type: integer
 *           example: 5
 */

/**
 * @openapi
 * /api/dashboard/overview:
 *   get:
 *     summary: Retrieve dashboard overview stats
 *     description: Fetch key aggregated metrics including total requests, allowed, blocked, and count of active api keys.
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Overview stats retrieved successfully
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
 *                   example: "Overview stats retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/DashboardOverview'
 *       401:
 *         description: Unauthorized
 */
router.get("/overview", dashboardController.getOverview);

/**
 * @openapi
 * /api/dashboard/top-api-keys:
 *   get:
 *     summary: Retrieve top performing API Keys
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: string
 *           enum: [24h, 7d, 30d, custom]
 *           default: 24h
 *         description: Target timeframe
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Top API Keys retrieved successfully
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
 *                   example: "Top API Keys retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TopApiKey'
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/top-api-keys",
    validateQuery(dashboardTimeframeSchema),
    dashboardController.getTopApiKeys
);

/**
 * @openapi
 * /api/dashboard/top-endpoints:
 *   get:
 *     summary: Retrieve top hit endpoints
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: string
 *           enum: [24h, 7d, 30d, custom]
 *           default: 24h
 *         description: Target timeframe
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Top endpoints retrieved successfully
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
 *                   example: "Top endpoints retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TopEndpoint'
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/top-endpoints",
    validateQuery(dashboardTimeframeSchema),
    dashboardController.getTopEndpoints
);

/**
 * @openapi
 * /api/dashboard/requests-over-time:
 *   get:
 *     summary: Retrieve request trends (hourly/daily)
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: string
 *           enum: [24h, 7d, 30d, custom]
 *           default: 24h
 *         description: Target timeframe
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Request trend retrieved successfully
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
 *                   example: "Request over time trend retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RequestTrend'
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/requests-over-time",
    validateQuery(dashboardTimeframeSchema),
    dashboardController.getRequestsOverTime
);

/**
 * @openapi
 * /api/dashboard/recent-activity:
 *   get:
 *     summary: Retrieve recent request logs
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of recent logs to fetch
 *     responses:
 *       200:
 *         description: Recent activities retrieved successfully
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
 *                   example: "Recent activity retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RequestLog'
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/recent-activity",
    validateQuery(recentActivitySchema),
    dashboardController.getRecentActivity
);

export default router;