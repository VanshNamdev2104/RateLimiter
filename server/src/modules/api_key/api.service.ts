import { Types } from "mongoose";
import { generateApiKey, hashApiKey } from "../../utils/crypto";
import { ApiKey } from "../models/apikey.model";
import { ApiError } from "../../utils/errorhandler";
import { ApiKeyPayload, ApiKeyResponse, UpdateApiKeyPayload } from "./api.types";
import { RateLimitAlgorithm } from "../limiter/types/algorithm.type";

export class ApiKeyService {
    /**
     * Formats database ApiKey document to ApiKeyResponse.
     */
    private formatApiKey(key: any): ApiKeyResponse {
        return {
            id: key._id.toString(),
            owner: key.owner,
            name: key.name,
            apikey: "Hidden",
            maxTokens: key.maxTokens,
            refillRate: key.refillRate,
            algorithm: key.algorithm,
            isActive: key.isActive,
            createdAt: key.createdAt,
            updatedAt: key.updatedAt
        };
    }

    /**
     * Creates a new API key for the owner.
     */
    public async createApiKey(payload: ApiKeyPayload): Promise<ApiKeyResponse> {
        const existingKey = await ApiKey.findOne({
            owner: payload.owner,
            isActive: true
        });

        if (existingKey) {
            throw new ApiError(409, "User already has an active API key.");
        }

        const rawApiKey = generateApiKey(32);
        const hashapikey = hashApiKey(rawApiKey);

        const newApiKey = await ApiKey.create({
            ...payload,
            apikey: hashapikey,
            algorithm: payload.algorithm ?? RateLimitAlgorithm.TOKEN_BUCKET,
            isActive: true
        });

        const response = this.formatApiKey(newApiKey);
        response.apikey = rawApiKey;
        return response;
    }

    /**
     * Retrieves all API keys for a specific owner.
     */
    public async getApiKeys(ownerId: string): Promise<ApiKeyResponse[]> {
        const keys = await ApiKey.find({ owner: new Types.ObjectId(ownerId) }).sort({ createdAt: -1 });
        return keys.map(key => this.formatApiKey(key));
    }

    /**
     * Retrieves the active API key for a specific owner.
     */
    public async getActiveApiKey(ownerId: string): Promise<ApiKeyResponse> {
        const key = await ApiKey.findOne({ owner: new Types.ObjectId(ownerId), isActive: true });
        if (!key) {
            throw new ApiError(404, "No active API key found for this user.");
        }
        return this.formatApiKey(key);
    }

    /**
     * Updates an API key by ID and owner.
     */
    public async updateApiKey(id: string, ownerId: string, payload: UpdateApiKeyPayload): Promise<ApiKeyResponse> {
        const key = await ApiKey.findOneAndUpdate(
            { _id: new Types.ObjectId(id), owner: new Types.ObjectId(ownerId) },
            { $set: payload },
            { new: true }
        );
        if (!key) {
            throw new ApiError(404, "API key not found.");
        }
        return this.formatApiKey(key);
    }

    /**
     * Revokes (deactivates) an API key by ID and owner.
     */
    public async revokeApiKey(id: string, ownerId: string): Promise<ApiKeyResponse> {
        const key = await ApiKey.findOneAndUpdate(
            { _id: new Types.ObjectId(id), owner: new Types.ObjectId(ownerId), isActive: true },
            { $set: { isActive: false } },
            { new: true }
        );
        if (!key) {
            throw new ApiError(404, "Active API key not found or already inactive.");
        }
        return this.formatApiKey(key);
    }
}

