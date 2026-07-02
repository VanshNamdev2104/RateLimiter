import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { User } from "../models/user.model";
import { successResponse, createdResponse } from "../../utils/responsehandler";
import { ApiError } from "../../utils/errorhandler";
import { env } from "../../common/config/dotenv";
import logger from "../../common/config/logger";


export class AuthController {
  private authService = new AuthService();

  /**
   * Registers a new user.
   */
  public register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.authService.register(req.body);
      createdResponse(res, "User registered successfully", { user });
    } catch (error) {

      next(error);
    }
  };

  /**
   * Logs in a user, signs tokens and sets the refresh token cookie.
   */
  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { user, accessToken, refreshToken } = await this.authService.login(req.body);

      // Set refreshToken as HTTP-only cookie
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      successResponse(res, "Logged in successfully", { user, accessToken });
    } catch (error) {
      logger.error(error);
      next(error);
    }
  };

  /**
   * Refreshes user access tokens using the refresh token cookie.
   */
  public refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) {
        throw new ApiError(401, "Refresh token missing. Please log in again.");
      }

      const tokens = await this.authService.refresh(refreshToken);

      // Update cookie with new rotated refresh token
      res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      successResponse(res, "Access token refreshed successfully", {
        accessToken: tokens.accessToken,
      });
    } catch (error) {
      logger.error(error);
      next(error);
    }
  };

  /**
   * Logs out user, invalidates refresh token and clears cookie.
   */
  public logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (userId) {
        await this.authService.logout(userId);
      }

      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
      });

      successResponse(res, "Logged out successfully");
    } catch (error) {
      logger.error(error);
      next(error);
    }
  };

  /**
   * Returns current user information.
   */
  public getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Unauthorized");
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new ApiError(404, "User not found");
      }

      const userResponse = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };

      successResponse(res, "User profile retrieved successfully", { user: userResponse });
    } catch (error) {
      next(error);
    }
  };
}
