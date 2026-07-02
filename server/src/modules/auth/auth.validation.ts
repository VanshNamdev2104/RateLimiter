import { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";
import { ApiError } from "../../utils/errorhandler";

/**
 * Zod schema for user registration validation.
 */
export const registerSchema = z.object({
  name: z
    .string({ message: "Name is required." })
    .min(1, "Name cannot be empty.")
    .trim(),
  email: z
    .string({ message: "Email is required." })
    .email("A valid email address is required.")
    .trim()
    .toLowerCase(),
  password: z
    .string({ message: "Password is required." })
    .min(6, "Password must be at least 6 characters long."),
  role: z
    .enum(["user", "admin"], {
      message: "Role must be either 'user' or 'admin'.",
    })
    .optional(),
});

/**
 * Zod schema for user login validation.
 */
export const loginSchema = z.object({
  email: z
    .string({ message: "Email is required." })
    .email("A valid email address is required.")
    .trim()
    .toLowerCase(),
  password: z
    .string({ message: "Password is required." })
    .min(1, "Password cannot be empty."),
});

/**
 * Generic validation middleware wrapper for Zod schemas.
 * Validates request body, and on failure, formats and forwards
 * errors to the global error handler.
 */
export const validate = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedBody = await schema.parseAsync(req.body);
      req.body = parsedBody; // Replace with validated/parsed body
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        const errors: Record<string, string> = {};
        error.issues.forEach((issue: any) => {
          const path = issue.path.join(".");
          errors[path] = issue.message;
        });
        return next(new ApiError(400, "Validation failed", errors));
      }
      next(error);
    }
  };
};
