import { Schema, model, Document, Types } from "mongoose";

export interface IAnalytics extends Document {
  apiKeyId: Types.ObjectId;
  owner: Types.ObjectId;
  endpoint: string;
  method: string;
  allowed: boolean;
  statusCode: number;
  responseTime: number;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const analyticsSchema = new Schema<IAnalytics>(
  {
    apiKeyId: {
      type: Schema.Types.ObjectId,
      ref: "ApiKey",
      required: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    endpoint: {
      type: String,
      required: true,
    },
    method: {
      type: String,
      required: true,
    },
    allowed: {
      type: Boolean,
      required: true,
    },
    statusCode: {
      type: Number,
      required: true,
    },
    responseTime: {
      type: Number,
      required: true,
    },
    userAgent: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes to speed up retrieving logs and calculating statistics
analyticsSchema.index({ owner: 1, createdAt: -1 });
analyticsSchema.index({ apiKeyId: 1, createdAt: -1 });

export const Analytics = model<IAnalytics>(
  "Analytics",
  analyticsSchema
);