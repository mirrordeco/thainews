import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UserService } from '../user/user.service';
import { User } from '../user/domain/user.entity';
import { StatusEnum } from '../user/domain/status.entity';

/**
 * JWT payload interface
 */
export interface JwtPayload {
  id: string;
  email: string;
  roleId: number;
}

/**
 * JWT tokens response interface
 */
export interface JwtTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Login response interface
 */
export interface LoginResponse {
  user: User;
  tokens: JwtTokens;
}

/**
 * Auth service
 * Handles authentication and authorization logic
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Register a new user
   * @param email - User email
   * @param password - User password (will be hashed)
   * @param firstName - User first name
   * @param lastName - User last name
   * @returns Created user entity
   * @throws BadRequestException if validation fails
   */
  async register(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string,
  ): Promise<User> {
    // Validate password strength
    if (!password || password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = await this.userService.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
    });

    return user;
  }

  /**
   * Validate user credentials
   * @param email - User email
   * @param password - User password
   * @returns User entity if credentials are valid
   * @throws UnauthorizedException if credentials are invalid
   */
  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is active
    if (user.statusId !== StatusEnum.ACTIVE) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Verify password
    const isPasswordValid = await this.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  /**
   * Login user and generate tokens
   * @param user - User entity
   * @returns Login response with user and tokens
   */
  async login(user: User): Promise<LoginResponse> {
    const tokens = await this.generateTokens(user);

    // Hash and save refresh token
    const hashedRefreshToken = await this.hashPassword(tokens.refreshToken);
    await this.userService.updateRefreshToken(user.id, hashedRefreshToken);

    return {
      user,
      tokens,
    };
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken - Refresh token
   * @returns New JWT tokens
   * @throws UnauthorizedException if refresh token is invalid
   */
  async refreshToken(refreshToken: string): Promise<JwtTokens> {
    try {
      // Verify refresh token
      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        refreshToken,
        {
          secret: this.configService.get<string>('auth.refreshSecret'),
        },
      );

      // Find user
      const user = await this.userService.findById(payload.id);

      // Verify refresh token hash
      if (!user.hash) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const isRefreshTokenValid = await this.verifyPassword(
        refreshToken,
        user.hash,
      );

      if (!isRefreshTokenValid) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Check if user is active
      if (user.statusId !== StatusEnum.ACTIVE) {
        throw new UnauthorizedException('User account is inactive');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      // Update refresh token hash
      const hashedRefreshToken = await this.hashPassword(tokens.refreshToken);
      await this.userService.updateRefreshToken(user.id, hashedRefreshToken);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Logout user
   * @param userId - User ID
   */
  async logout(userId: string): Promise<void> {
    // Clear refresh token hash
    await this.userService.updateRefreshToken(userId, null);
  }

  /**
   * Generate JWT tokens for user
   * @param user - User entity
   * @returns JWT tokens (access and refresh)
   */
  private async generateTokens(user: User): Promise<JwtTokens> {
    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      roleId: user.roleId,
    };

    // Generate access token
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('auth.secret'),
      expiresIn: this.configService.get<string>('auth.expires'),
    });

    // Generate refresh token
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('auth.refreshSecret'),
      expiresIn: this.configService.get<string>('auth.refreshExpires'),
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Hash password using bcrypt
   * @param password - Plain text password
   * @returns Hashed password
   */
  private async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify password against hash
   * @param password - Plain text password
   * @param hash - Hashed password
   * @returns True if password matches hash
   */
  private async verifyPassword(
    password: string,
    hash: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
