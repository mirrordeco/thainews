import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';
import { User } from '../../user/domain/user.entity';

/**
 * Local Strategy
 * Handles username/password authentication
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  /**
   * Validate user credentials
   * @param email - User email
   * @param password - User password
   * @returns User entity
   * @throws UnauthorizedException if credentials are invalid
   */
  async validate(email: string, password: string): Promise<User> {
    return this.authService.validateUser(email, password);
  }
}
