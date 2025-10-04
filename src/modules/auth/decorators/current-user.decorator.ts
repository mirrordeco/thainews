import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../user/domain/user.entity';

/**
 * Current user decorator
 * Extracts the authenticated user from the request object
 * User is attached to request by JWT strategy after successful authentication
 *
 * @example
 * ```typescript
 * @Get('profile')
 * @UseGuards(JwtAuthGuard)
 * getProfile(@CurrentUser() user: User) {
 *   return {
 *     id: user.id,
 *     email: user.email,
 *     fullName: user.fullName,
 *   };
 * }
 *
 * // Get specific property
 * @Get('email')
 * @UseGuards(JwtAuthGuard)
 * getEmail(@CurrentUser('email') email: string) {
 *   return { email };
 * }
 * ```
 *
 * @param data - Optional property name to extract from user object
 * @param ctx - Execution context
 * @returns User entity or specific property if data is provided
 */
export const CurrentUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as User;

    // If no specific property is requested, return entire user object
    if (!data) {
      return user;
    }

    // Return specific property from user
    return user?.[data];
  },
);
