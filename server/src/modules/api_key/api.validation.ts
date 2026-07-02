import { z } from "zod";

/**
 * Zod schema for creating an API key.
 */
export const createApiKeySchema = z.object({
  name: z
    .string({ message: "Name is required." })
    .min(1, "Name cannot be empty.")
    .max(100, "Name cannot exceed 100 characters.")
    .trim(),
  maxTokens: z
    .number()
    .int()
    .positive("Max tokens must be a positive integer.")
    .optional(),
  refillRate: z
    .number()
    .int()
    .positive("Refill rate must be a positive integer.")
    .optional(),
  algorithm: z
    .enum(["TOKEN_BUCKET", "FIXED_WINDOW", "SLIDING_WINDOW", "LEAKY_BUCKET"])
    .optional(),
});

/**
 * Zod schema for updating an API key.
 */
export const updateApiKeySchema = z.object({
  name: z
    .string()
    .min(1, "Name cannot be empty.")
    .max(100, "Name cannot exceed 100 characters.")
    .trim()
    .optional(),
  maxTokens: z
    .number()
    .int()
    .positive("Max tokens must be a positive integer.")
    .optional(),
  refillRate: z
    .number()
    .int()
    .positive("Refill rate must be a positive integer.")
    .optional(),
  algorithm: z
    .enum(["TOKEN_BUCKET", "FIXED_WINDOW", "SLIDING_WINDOW", "LEAKY_BUCKET"])
    .optional(),
  isActive: z
    .boolean()
    .optional(),
});
