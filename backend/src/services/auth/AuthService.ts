import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../../config/database';
import { User, UserStatus } from '../../entities/User';
import { Role } from '../../entities/Role';
import { jwtConfig } from '../../config/jwt';
import {
  RegisterDTO,
  LoginDTO,
  UserDTO,
  AuthResponse,
  JWTPayload,
} from '../../types/auth.types';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private roleRepository = AppDataSource.getRepository(Role);

  async register(data: RegisterDTO): Promise<UserDTO> {
    // Check if user exists
    const existingUser = await this.userRepository.findOne({
      where: [{ email: data.email }, { username: data.username }],
    });

    if (existingUser) {
      throw new Error('User with this email or username already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = this.userRepository.create({
      username: data.username,
      email: data.email,
      passwordHash,
      fullName: data.fullName,
      phone: data.phone,
      status: UserStatus.ACTIVE,
    });

    // Assign default role (if exists)
    const defaultRole = await this.roleRepository.findOne({
      where: { name: 'User' },
    });

    if (defaultRole) {
      user.roles = [defaultRole];
    }

    const savedUser = await this.userRepository.save(user);

    return this.toUserDTO(savedUser);
  }

  async login(data: LoginDTO): Promise<AuthResponse> {
    // Find user with password
    const user = await this.userRepository.findOne({
      where: { email: data.email },
      relations: ['roles'],
      select: ['id', 'email', 'username', 'passwordHash', 'status', 'fullName', 'phone'],
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new Error('Account is not active');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Generate tokens
    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      token,
      refreshToken,
      user: this.toUserDTO(user),
    };
  }

  async refreshToken(refreshToken: string): Promise<{ token: string }> {
    try {
      const payload = jwt.verify(
        refreshToken,
        jwtConfig.refreshSecret
      ) as JWTPayload;

      const user = await this.userRepository.findOne({
        where: { id: payload.userId },
        relations: ['roles'],
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new Error('Invalid token');
      }

      const token = this.generateToken(user);

      return { token };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async getUserById(userId: number): Promise<UserDTO | null> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      return null;
    }

    return this.toUserDTO(user);
  }

  private generateToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles: user.roles?.map((r) => r.name) || [],
    };

    return jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    });
  }

  private generateRefreshToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles: user.roles?.map((r) => r.name) || [],
    };

    return jwt.sign(payload, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn,
    });
  }

  private toUserDTO(user: User): UserDTO {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName || null,
      phone: user.phone || null,
      status: user.status,
      roles: user.roles?.map((r) => r.name) || [],
      createdAt: user.createdAt,
    };
  }
}
