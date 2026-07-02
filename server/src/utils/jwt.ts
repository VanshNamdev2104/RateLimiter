import jwt from "jsonwebtoken";
import { env } from "../common/config/dotenv";

export interface TokenPayload {
  userId: string;
  role: string;
  [key: string]: any;
}

/**
 * Generates an Access Token.
 * @param payload The token payload.
 * @returns The signed JWT access token.
 */
export const generateAccessToken = (payload: TokenPayload): string => {
  if (!env.JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY as any,
  });
};

/**
 * Generates a Refresh Token.
 * @param payload The token payload.
 * @returns The signed JWT refresh token.
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  if (!env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is not configured");
  }
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY as any,
  });
};

/**
 * Verifies an Access Token.
 * @param token The JWT access token to verify.
 * @returns The decoded payload if valid.
 */
export const verifyAccessToken = (token: string): TokenPayload => {
  if (!env.JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
};

/**
 * Verifies a Refresh Token.
 * @param token The JWT refresh token to verify.
 * @returns The decoded payload if valid.
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  if (!env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is not configured");
  }
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as TokenPayload;
};
