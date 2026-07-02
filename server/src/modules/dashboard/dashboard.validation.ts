import { z } from "zod";
import { validateQuery } from "../analytics/analytics.validation";

// Helper for parsing flexible date formats in query parameters
const queryDateSchema = z
  .string()
  .transform((val) => new Date(val))
  .refine((date) => !isNaN(date.getTime()), "Invalid date format");

/**
 * Validates timeframe filters for dashboard widgets.
 */
export const dashboardTimeframeSchema = z
  .object({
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
 * Validates request counts for the recent activity log.
 */
export const recentActivitySchema = z.object({
  limit: z
    .string()
    .default("10")
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 0 && val <= 100, "Limit must be between 1 and 100"),
});

export { validateQuery };
