import { SetMetadata } from '@nestjs/common';

/**
 * Public decorator
 * Mark endpoints as public (skip authentication)
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
