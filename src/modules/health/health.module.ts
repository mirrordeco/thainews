import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

/**
 * Health Module
 * Provides health check endpoint for application monitoring
 * No services needed - controller uses injected DataSource directly
 */
@Module({
  controllers: [HealthController],
})
export class HealthModule {}
