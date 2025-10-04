import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import { JwtPayload } from '../auth.service';
import { User } from '../../user/domain/user.entity';
import { StatusEnum } from '../../user/domain/status.entity';

/**
 * JWT authentication strategy
 * Validates JWT tokens and extracts user information
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('auth.secret') || 'secret-key',
    });
  }

  /**
   * Validate JWT payload and return user
   * Called automatically by Passport after token verification
   * @param payload - JWT payload containing user information
   * @returns User entity
   * @throws UnauthorizedException if user not found or inactive
   */
  async validate(payload: JwtPayload): Promise<User> {
    // Find user by ID from payload
    const user = await this.userService.findById(payload.id);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check if user is active
    if (user.statusId !== StatusEnum.ACTIVE) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Return user (will be attached to request object as req.user)
    return user;
  }
}
