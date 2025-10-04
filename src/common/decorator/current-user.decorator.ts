import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../modules/user/domain/user.entity';

/**
 * Current User decorator
 * Extract current authenticated user from request
 */
export const CurrentUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as User;

    return data ? user?.[data] : user;
  },
);
