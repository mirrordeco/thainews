import { SetMetadata } from '@nestjs/common';

/**
 * Metadata key for public routes
 */
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Public decorator
 * Marks a route as public (no authentication required)
 * Used in conjunction with JwtAuthGuard to allow unauthenticated access
 *
 * @example
 * ```typescript
 * @Public()
 * @Post('register')
 * register(@Body() registerDto: RegisterDto) {
 *   return this.authService.register(registerDto);
 * }
 *
 * @Public()
 * @Post('login')
 * login(@Body() loginDto: LoginDto) {
 *   return this.authService.login(loginDto);
 * }
 * ```
 *
 * @returns Decorator function
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
