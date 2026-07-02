import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { ApiKeyService } from "./api.service";
import { successResponse, createdResponse } from "../../utils/responsehandler";
import { ApiError } from "../../utils/errorhandler";

export class ApiKeyController {
  private apiKeyService = new ApiKeyService();

  /**
   * Generates a new API key for the authenticated user.
   */
  public createApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const { name, maxTokens, refillRate } = req.body;

      const payload = {
        owner: new Types.ObjectId(userId),
        name,
        ...(maxTokens !== undefined && { maxTokens }),
        ...(refillRate !== undefined && { refillRate }),
      };

      const apiKey = await this.apiKeyService.createApiKey(payload);
      createdResponse(res, "API Key created successfully", { apiKey });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Retrieves all API keys of the authenticated user.
   */
  public getApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const apiKeys = await this.apiKeyService.getApiKeys(userId);
      successResponse(res, "API Keys retrieved successfully", { apiKeys });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Retrieves the active API key of the authenticated user.
   */
  public getActiveApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const apiKey = await this.apiKeyService.getActiveApiKey(userId);
      successResponse(res, "Active API Key retrieved successfully", { apiKey });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Updates an API key belonging to the authenticated user.
   */
  public updateApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const id = req.params.id as string;
      const { name, maxTokens, refillRate, isActive } = req.body;

      const updates = {
        ...(name !== undefined && { name }),
        ...(maxTokens !== undefined && { maxTokens }),
        ...(refillRate !== undefined && { refillRate }),
        ...(isActive !== undefined && { isActive }),
      };

      const apiKey = await this.apiKeyService.updateApiKey(id, userId, updates);
      successResponse(res, "API Key updated successfully", { apiKey });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Revokes (deactivates) an API key belonging to the authenticated user.
   */
  public revokeApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Unauthorized: User context not found.");
      }

      const id = req.params.id as string;
      const apiKey = await this.apiKeyService.revokeApiKey(id, userId);
      successResponse(res, "API Key revoked successfully", { apiKey });
    } catch (error) {
      next(error);
    }
  };
}
