import { Types } from "mongoose";
import { RateLimitAlgorithm } from "../limiter/types/algorithm.type";

export interface ApiKeyPayload {
    owner: Types.ObjectId;
    name: string;
    maxTokens?: number;
    refillRate?: number;
    algorithm?: RateLimitAlgorithm;
}

export interface ApiKeyResponse {
    id: string;
    owner: Types.ObjectId;
    name: string;
    apikey: string;
    maxTokens: number;
    refillRate: number;
    algorithm: RateLimitAlgorithm;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface UpdateApiKeyPayload {
    name?: string;
    maxTokens?: number;
    refillRate?: number;
    algorithm?: RateLimitAlgorithm;
    isActive?: boolean;
}
