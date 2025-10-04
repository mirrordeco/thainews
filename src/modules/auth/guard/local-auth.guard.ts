import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Local Auth Guard
 * Handles username/password authentication
 */
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}
