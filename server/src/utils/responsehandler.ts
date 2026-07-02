import { Response } from "express";

interface ApiResponseOptions<T> {
  res: Response;
  statusCode: number;
  message: string;
  data?: T;
}

/**
 * Sends a standardized success JSON response.
 */
export const sendResponse = <T>({
  res,
  statusCode,
  message,
  data,
}: ApiResponseOptions<T>): Response => {
  return res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data: data !== undefined && data !== null ? data : null,
  });
};

/**
 * Sends a 200 OK success response.
 */
export const successResponse = <T>(res: Response, message: string, data?: T): Response => {
  return sendResponse({ res, statusCode: 200, message, data });
};

/**
 * Sends a 201 Created success response.
 */
export const createdResponse = <T>(res: Response, message: string, data?: T): Response => {
  return sendResponse({ res, statusCode: 201, message, data });
};

/**
 * Sends a 204 No Content success response.
 */
export const noContentResponse = (res: Response, message: string = "No Content"): Response => {
  return sendResponse({ res, statusCode: 204, message });
};
