import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model";
import { env } from "../../common/config/dotenv";
import { ApiError } from "../../utils/errorhandler";
import {
  RegisterPayload,
  LoginPayload,
  UserResponse,
  JWTAccessPayload,
  JWTRefreshPayload,
} from "./auth.types";

export class AuthService {
  /**
   * Helper to format User document to UserResponse.
   */
  private formatUser(user: any): UserResponse {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * Helper to generate access and refresh tokens.
   */
  private generateTokens(user: any): { accessToken: string; refreshToken: string } {
    const accessToken = jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
      } as JWTAccessPayload,
      env.JWT_ACCESS_SECRET!,
      { expiresIn: env.JWT_ACCESS_EXPIRY as any }
    );

    const refreshToken = jwt.sign(
      { id: user._id.toString() } as JWTRefreshPayload,
      env.JWT_REFRESH_SECRET!,
      { expiresIn: env.JWT_REFRESH_EXPIRY as any }
    );

    return { accessToken, refreshToken };
  }

  /**
   * Registers a new user in the system.
   */
  public async register(payload: RegisterPayload): Promise<UserResponse> {
    const existingUser = await User.findOne({ email: payload.email.toLowerCase() });
    if (existingUser) {
      throw new ApiError(409, "User with this email already exists.");
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const user = await User.create({
      name: payload.name,
      email: payload.email.toLowerCase(),
      password: hashedPassword,
      role: payload.role || "user",
    });

    return this.formatUser(user);
  }

  /**
   * Authenticates a user and returns tokens.
   */
  public async login(payload: LoginPayload): Promise<{
    user: UserResponse;
    accessToken: string;
    refreshToken: string;
  }> {
    const user = await User.findOne({ email: payload.email.toLowerCase() });
    if (!user) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const isMatch = await bcrypt.compare(payload.password, user.password);
    if (!isMatch) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const { accessToken, refreshToken } = this.generateTokens(user);

    // Save refresh token to user document
    user.refreshToken = refreshToken;
    await user.save();

    return {
      user: this.formatUser(user),
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refreshes access and refresh tokens.
   */
  public async refresh(token: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET!) as JWTRefreshPayload;

      const user = await User.findById(decoded.id);
      if (!user || user.refreshToken !== token) {
        throw new ApiError(401, "Invalid or expired refresh token.");
      }

      // Generate a new set of tokens (implements refresh token rotation)
      const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(user);

      user.refreshToken = newRefreshToken;
      await user.save();

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error: any) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(401, "Invalid refresh token. Please log in again.");
    }
  }

  /**
   * Revokes the refresh token of a user (Logout).
   */
  public async logout(userId: string): Promise<void> {
    const user = await User.findById(userId);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
  }
}
