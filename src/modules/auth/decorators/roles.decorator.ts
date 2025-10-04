import { SetMetadata } from '@nestjs/common';
import { RoleEnum } from '../../user/domain/role.entity';

/**
 * Metadata key for roles
 */
export const ROLES_KEY = 'roles';

/**
 * Roles decorator
 * Sets required roles metadata for route handlers
 * Used in conjunction with RolesGuard to protect routes
 *
 * @example
 * ```typescript
 * @Roles(RoleEnum.ADMIN)
 * @Get('admin-only')
 * adminOnlyRoute() {
 *   return 'Only admins can access this';
 * }
 *
 * @Roles(RoleEnum.ADMIN, RoleEnum.EDITOR)
 * @Get('editors-and-admins')
 * editorsAndAdminsRoute() {
 *   return 'Admins and editors can access this';
 * }
 * ```
 *
 * @param roles - One or more roles required to access the route
 * @returns Decorator function
 */
export const Roles = (...roles: RoleEnum[]) => SetMetadata(ROLES_KEY, roles);
