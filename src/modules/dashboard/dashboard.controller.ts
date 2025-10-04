import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardStatsDto } from './dto/dashboard-stats.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleEnum } from '../user/domain/role.entity';

/**
 * Dashboard Controller
 * Provides admin dashboard statistics and analytics
 * Requires Admin or Editor role for access
 */
@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller({
  path: 'admin/dashboard',
  version: '1',
})
@Roles(RoleEnum.ADMIN, RoleEnum.EDITOR)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * Get comprehensive dashboard statistics
   * Returns aggregated statistics from all modules including:
   * - Article counts by status
   * - Category and tag totals
   * - User statistics
   * - Top categories by article count
   * - Popular articles by views
   * - Recent articles
   * - Publication trends
   */
  @Get('stats')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get dashboard statistics',
    description:
      'Retrieve comprehensive dashboard statistics including articles, users, categories, tags, and trends. Requires Admin or Editor role.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dashboard statistics retrieved successfully',
    type: DashboardStatsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin or Editor role)',
  })
  async getStats(): Promise<DashboardStatsDto> {
    return this.dashboardService.getStatistics();
  }
}
