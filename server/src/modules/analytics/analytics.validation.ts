import { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";
import { ApiError } from "../../utils/errorhandler";

// Helper for parsing flexible date formats in query parameters
const queryDateSchema = z
  .string()
  .transform((val) => new Date(val))
  .refine((date) => !isNaN(date.getTime()), "Invalid date format");

/**
 * Zod schema for validating query parameters when fetching analytics logs.
 */
export const getAnalyticsSchema = z.object({
  apiKeyId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid API Key ID format")
    .optional(),
  endpoint: z.string().trim().optional(),
  method: z.string().trim().toUpperCase().optional(),
  allowed: z
    .string()
    .transform((val) => val === "true")
    .or(z.boolean())
    .optional(),
  startDate: queryDateSchema.optional(),
  endDate: queryDateSchema.optional(),
  page: z
    .string()
    .default("1")
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0, "Page must be a positive integer"),
  limit: z
    .string()
    .default("10")
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0 && val <= 100, "Limit must be between 1 and 100"),
});

/**
 * Zod schema for validating query parameters when fetching analytics stats.
 */
export const getAnalyticsStatsSchema = z
  .object({
    apiKeyId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid API Key ID format")
      .optional(),
    timeframe: z
      .enum(["24h", "7d", "30d", "custom"], {
        message: "Timeframe must be '24h', '7d', '30d', or 'custom'.",
      })
      .default("7d"),
    startDate: queryDateSchema.optional(),
    endDate: queryDateSchema.optional(),
  })
  .refine(
    (data) => {
      if (data.timeframe === "custom" && !data.startDate) {
        return false;
      }
      return true;
    },
    {
      message: "startDate is required when timeframe is set to 'custom'.",
      path: ["startDate"],
    }
  );

/**
 * Express middleware to validate query parameters against a Zod schema.
 */
export const validateQuery = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedQuery = await schema.parseAsync(req.query);
      for (const key in req.query) {
        delete req.query[key];
      }
      Object.assign(req.query, parsedQuery);
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        const errors: Record<string, string> = {};
        error.issues.forEach((issue: any) => {
          const path = issue.path.join(".");
          errors[path] = issue.message;
        });
        return next(new ApiError(400, "Query validation failed", errors));
      }
      next(error);
    }
  };
};
