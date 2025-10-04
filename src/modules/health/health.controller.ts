import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Public } from '../auth/decorators/public.decorator';

/**
 * Health check response interface
 */
interface HealthCheckResponse {
  status: string;
  uptime: number;
  timestamp: string;
  database: {
    connected: boolean;
  };
}

/**
 * Health Controller
 * Provides health check endpoint for monitoring application status
 * Public endpoint - no authentication required
 */
@ApiTags('Health')
@Controller({
  path: 'health',
  version: '1',
})
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /**
   * Health check endpoint
   * Returns application status, uptime, and database connection status
   * Useful for load balancers and monitoring tools
   */
  @Get()
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Health check',
    description:
      'Check application health status including uptime and database connectivity. Public endpoint.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Application is healthy',
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          example: 'ok',
          description: 'Overall health status',
        },
        uptime: {
          type: 'number',
          example: 3600.5,
          description: 'Application uptime in seconds',
        },
        timestamp: {
          type: 'string',
          example: '2024-01-15T10:30:00.000Z',
          description: 'Current timestamp',
        },
        database: {
          type: 'object',
          properties: {
            connected: {
              type: 'boolean',
              example: true,
              description: 'Database connection status',
            },
          },
        },
      },
    },
  })
  async check(): Promise<HealthCheckResponse> {
    // Check database connection
    const isDatabaseConnected = this.dataSource.isInitialized;

    return {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: {
        connected: isDatabaseConnected,
      },
    };
  }
}
