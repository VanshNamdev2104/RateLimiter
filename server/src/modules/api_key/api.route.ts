import { Router } from "express";
import { ApiKeyController } from "./api.controller";
import { validate } from "../auth/auth.validation";
import { createApiKeySchema, updateApiKeySchema } from "./api.validation";
import { authenticateUser } from "../../common/middlewares/auth.middleware";

const apiRouter = Router();
const controller = new ApiKeyController();

// All routes require authentication
apiRouter.use(authenticateUser);

/**
 * @openapi
 * components:
 *   schemas:
 *     ApiKey:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "60c72b2f9b1d8a23c4a2a345"
 *         owner:
 *           type: string
 *           example: "60c72b2f9b1d8a23c4a2a111"
 *         name:
 *           type: string
 *           example: "Production Key"
 *         apikey:
 *           type: string
 *           example: "sk_4d282425ef3a44a585284759ee13b5df916d38fd510c9e1f61fcd44eea81a303"
 *         maxTokens:
 *           type: integer
 *           example: 100
 *         refillRate:
 *           type: integer
 *           example: 10
 *         isActive:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateApiKeyInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           example: "Production Key"
 *         maxTokens:
 *           type: integer
 *           default: 100
 *           example: 100
 *         refillRate:
 *           type: integer
 *           default: 10
 *           example: 10
 *     UpdateApiKeyInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           example: "Updated Key Name"
 *         maxTokens:
 *           type: integer
 *           example: 200
 *         refillRate:
 *           type: integer
 *           example: 20
 *         isActive:
 *           type: boolean
 *           example: true
 */

/**
 * @openapi
 * /api/apikey:
 *   post:
 *     summary: Create a new API key
 *     description: Generates a unique API key for rate limiting. Only one active API key is allowed per user.
 *     tags: [API Key Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateApiKeyInput'
 *     responses:
 *       201:
 *         description: API Key created successfully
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
 *                   example: 201
 *                 message:
 *                   type: string
 *                   example: "API Key created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     apiKey:
 *                       $ref: '#/components/schemas/ApiKey'
 *       409:
 *         description: User already has an active API key
 *       401:
 *         description: Unauthorized
 */
apiRouter.post("/", validate(createApiKeySchema), controller.createApiKey);

/**
 * @openapi
 * /api/apikey:
 *   get:
 *     summary: Retrieve all API keys
 *     description: Fetches a list of all API keys owned by the authenticated user.
 *     tags: [API Key Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: API Keys retrieved successfully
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
 *                   example: "API Keys retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     apiKeys:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ApiKey'
 *       401:
 *         description: Unauthorized
 */
apiRouter.get("/", controller.getApiKeys);

/**
 * @openapi
 * /api/apikey/active:
 *   get:
 *     summary: Get the currently active API key
 *     tags: [API Key Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Active API Key retrieved successfully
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
 *                   example: "Active API Key retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     apiKey:
 *                       $ref: '#/components/schemas/ApiKey'
 *       404:
 *         description: No active API key found
 *       401:
 *         description: Unauthorized
 */
apiRouter.get("/active", controller.getActiveApiKey);

/**
 * @openapi
 * /api/apikey/{id}:
 *   put:
 *     summary: Update an API key
 *     description: Modify name, max tokens limit, refill rate, or status of an existing API key.
 *     tags: [API Key Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The API Key document ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateApiKeyInput'
 *     responses:
 *       200:
 *         description: API Key updated successfully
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
 *                   example: "API Key updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     apiKey:
 *                       $ref: '#/components/schemas/ApiKey'
 *       404:
 *         description: API key not found
 *       401:
 *         description: Unauthorized
 */
apiRouter.put("/:id", validate(updateApiKeySchema), controller.updateApiKey);

/**
 * @openapi
 * /api/apikey/{id}:
 *   delete:
 *     summary: Revoke (deactivate) an API key
 *     tags: [API Key Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The API Key document ID
 *     responses:
 *       200:
 *         description: API Key revoked successfully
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
 *                   example: "API Key revoked successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     apiKey:
 *                       $ref: '#/components/schemas/ApiKey'
 *       404:
 *         description: Active API key not found or already inactive
 *       401:
 *         description: Unauthorized
 */
apiRouter.delete("/:id", controller.revokeApiKey);

export default apiRouter;
