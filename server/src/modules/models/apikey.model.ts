import { Schema, model, Document, Types } from "mongoose";
import { RateLimitAlgorithm } from "../limiter/types/algorithm.type";

export interface IApiKey extends Document {
    name: string;
    apikey: string;
    owner: Types.ObjectId;
    maxTokens: number;
    refillRate: number;
    algorithm: RateLimitAlgorithm;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const apiSchema = new Schema<IApiKey>(
    {
        name: {
            type: String,
            required: true
        },
        apikey: {
            type: String,
            required: true,
            unique: true
        },
        owner: {
            type: Types.ObjectId,
            ref: "User",
            required: true
        },
        maxTokens: {
            type: Number,
            required: true,
            default: 100
        },
        refillRate: {
            type: Number,
            required: true,
            default: 10
        },
        algorithm: {
            type: String,
            enum: [
                "TOKEN_BUCKET",
                "FIXED_WINDOW",
                "SLIDING_WINDOW",
                "LEAKY_BUCKET"
            ],
            default: "TOKEN_BUCKET"
        } as any,
        isActive: {
            type: Boolean,
            default: true
        },
    },
    {
        timestamps: true
    }
)

export const ApiKey = model<IApiKey>(
    "ApiKey",
    apiSchema
);
