import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth/AuthService';
import { RegisterDTO, LoginDTO } from '../types/auth.types';
import logger from '../utils/logger';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: RegisterDTO = req.body;

      // Basic validation
      if (!data.username || !data.email || !data.password) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Username, email, and password are required',
        });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Invalid email format',
        });
      }

      // Password strength check
      if (data.password.length < 8) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Password must be at least 8 characters long',
        });
      }

      const user = await this.authService.register(data);

      res.status(201).json({
        message: 'User registered successfully',
        user,
      });
    } catch (error: any) {
      logger.error('Registration error:', error);
      res.status(400).json({
        error: 'Registration Failed',
        message: error.message,
      });
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: LoginDTO = req.body;

      if (!data.email || !data.password) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Email and password are required',
        });
      }

      const authResponse = await this.authService.login(data);

      res.json({
        message: 'Login successful',
        ...authResponse,
      });
    } catch (error: any) {
      logger.error('Login error:', error);
      res.status(401).json({
        error: 'Authentication Failed',
        message: error.message,
      });
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Refresh token is required',
        });
      }

      const result = await this.authService.refreshToken(refreshToken);

      res.json({
        message: 'Token refreshed successfully',
        ...result,
      });
    } catch (error: any) {
      logger.error('Token refresh error:', error);
      res.status(401).json({
        error: 'Token Refresh Failed',
        message: error.message,
      });
    }
  };

  getMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'User not authenticated',
        });
      }

      const user = await this.authService.getUserById(userId);

      if (!user) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found',
        });
      }

      res.json({ user });
    } catch (error: any) {
      logger.error('Get user error:', error);
      res.status(500).json({
        error: 'Server Error',
        message: error.message,
      });
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // In a real application, you might want to:
      // 1. Blacklist the token in Redis
      // 2. Clear any session data
      // For now, just return success

      res.json({
        message: 'Logout successful',
      });
    } catch (error: any) {
      logger.error('Logout error:', error);
      res.status(500).json({
        error: 'Logout Failed',
        message: error.message,
      });
    }
  };
}
