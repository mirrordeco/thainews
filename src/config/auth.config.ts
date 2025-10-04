import { registerAs } from '@nestjs/config';

/**
 * Auth configuration
 * Provides authentication and authorization settings
 */
export default registerAs('auth', () => ({
  // JWT Access Token
  secret: process.env.AUTH_JWT_SECRET || 'change-me-to-a-secret-key',
  expires: process.env.AUTH_JWT_TOKEN_EXPIRES_IN || '15m',

  // JWT Refresh Token
  refreshSecret:
    process.env.AUTH_REFRESH_SECRET || 'change-me-to-a-refresh-secret',
  refreshExpires: process.env.AUTH_REFRESH_TOKEN_EXPIRES_IN || '3650d',

  // Email Confirmation Token
  confirmEmailSecret:
    process.env.AUTH_CONFIRM_EMAIL_SECRET ||
    'change-me-to-a-confirm-email-secret',
  confirmEmailExpires: process.env.AUTH_CONFIRM_EMAIL_TOKEN_EXPIRES_IN || '1d',

  // Forgot Password Token
  forgotSecret:
    process.env.AUTH_FORGOT_SECRET || 'change-me-to-a-forgot-secret',
  forgotExpires: process.env.AUTH_FORGOT_TOKEN_EXPIRES_IN || '1h',
}));
