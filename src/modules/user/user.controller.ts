import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Query,
  Body,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { PaginationDto, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleEnum } from './domain/role.entity';
import { plainToInstance } from 'class-transformer';

/**
 * User Controller (Admin)
 * Handles HTTP requests for user management
 * All endpoints require Admin role unless otherwise specified
 */
@ApiTags('Admin - Users')
@ApiBearerAuth()
@Controller({
  path: 'admin/users',
  version: '1',
})
@Roles(RoleEnum.ADMIN)
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Get all users with pagination
   * Admin only endpoint
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get all users',
    description:
      'Retrieve paginated list of all users. Admin only. Returns users with role and status information.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Users retrieved successfully',
    type: PaginatedResponseDto<UserResponseDto>,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin role)',
  })
  async findAll(
    @Query() query: PaginationDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const [users, total] = await this.userService.findAll(
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: users.map((user) =>
        plainToInstance(UserResponseDto, user, {
          excludeExtraneousValues: false,
        }),
      ),
      meta: {
        page: currentPage,
        limit: query.limit || 10,
        totalItems: total,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    };
  }

  /**
   * Get user by ID
   * Admin only endpoint
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieve a single user by their UUID. Admin only.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin role)',
  })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    const user = await this.userService.findById(id);
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Update user information
   * Admin only endpoint
   */
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update user',
    description:
      'Update user information (firstName, lastName, photo). Admin only.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User updated successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin role)',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.userService.update(id, updateUserDto);
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Change user role
   * Admin only endpoint
   */
  @Put(':id/role')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change user role',
    description:
      'Change user role (Admin, Editor, Viewer). Admin only. Be careful when changing admin roles.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User role changed successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid role ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin role)',
  })
  async changeRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changeRoleDto: ChangeRoleDto,
  ): Promise<UserResponseDto> {
    const user = await this.userService.update(id, {
      roleId: changeRoleDto.roleId,
    });
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Change user status
   * Admin only endpoint
   */
  @Put(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change user status',
    description:
      'Change user status (Active, Inactive). Admin only. Inactive users cannot log in.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User status changed successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid status ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin role)',
  })
  async changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changeStatusDto: ChangeStatusDto,
  ): Promise<UserResponseDto> {
    const user = await this.userService.update(id, {
      statusId: changeStatusDto.statusId,
    });
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Delete user (soft delete)
   * Admin only endpoint
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete user',
    description:
      'Soft delete a user. Admin only. User data is retained but marked as deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (requires Admin role)',
  })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.userService.delete(id);
  }
}
