import {
  Controller,
  Post,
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
  ApiQuery,
} from '@nestjs/swagger';
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { QueryTagDto } from './dto/query-tag.dto';
import { TagResponseDto } from './dto/tag-response.dto';
import { plainToInstance } from 'class-transformer';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleEnum } from '../user/domain/role.entity';

/**
 * Tag Controller
 * Handles HTTP requests for tag management
 * Implements role-based access control:
 * - Admin/Editor: Create, Update
 * - Admin only: Delete
 * - Public: Read operations
 */
@ApiTags('Tags')
@Controller({
  path: 'tags',
  version: '1',
})
export class TagController {
  constructor(private readonly tagService: TagService) {}

  /**
   * Create a new tag
   * Requires Admin or Editor role
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @Roles(RoleEnum.ADMIN, RoleEnum.EDITOR)
  @ApiOperation({
    summary: 'Create a new tag',
    description:
      'Creates a new tag with auto-generated slug. Admin/Editor only.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tag created successfully',
    type: TagResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async create(@Body() createTagDto: CreateTagDto): Promise<TagResponseDto> {
    const tag = await this.tagService.create(createTagDto);
    return plainToInstance(TagResponseDto, tag, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Get all tags with pagination and search
   * Public endpoint
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get all tags',
    description:
      'Retrieve paginated list of tags with optional search functionality',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tags retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        tags: {
          type: 'array',
          items: { $ref: '#/components/schemas/TagResponseDto' },
        },
        total: { type: 'number', example: 50 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
      },
    },
  })
  async findAll(@Query() queryDto: QueryTagDto) {
    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const search = queryDto.search;

    const [tags, total] = await this.tagService.findAll(page, limit, search);

    return {
      tags: tags.map((tag) =>
        plainToInstance(TagResponseDto, tag, {
          excludeExtraneousValues: true,
        }),
      ),
      total,
      page,
      limit,
    };
  }

  /**
   * Get tag by ID
   * Public endpoint
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get tag by ID',
    description: 'Retrieve a single tag by its unique identifier',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tag retrieved successfully',
    type: TagResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tag not found',
  })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TagResponseDto> {
    const tag = await this.tagService.findById(id);
    return plainToInstance(TagResponseDto, tag, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Get tag by slug
   * Public endpoint
   */
  @Get('slug/:slug')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get tag by slug',
    description: 'Retrieve a tag using its URL-friendly slug',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tag retrieved successfully',
    type: TagResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tag not found',
  })
  async findBySlug(@Param('slug') slug: string): Promise<TagResponseDto> {
    const tag = await this.tagService.findBySlug(slug);
    return plainToInstance(TagResponseDto, tag, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Search tags (autocomplete)
   * Public endpoint
   */
  @Get('search/autocomplete')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Search tags for autocomplete',
    description: 'Search tags by name with partial matching for autocomplete',
  })
  @ApiQuery({
    name: 'q',
    required: true,
    type: String,
    description: 'Search query',
    example: 'type',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum results (default: 20)',
    example: 20,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tags retrieved successfully',
    schema: {
      type: 'array',
      items: { $ref: '#/components/schemas/TagResponseDto' },
    },
  })
  async search(
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ): Promise<TagResponseDto[]> {
    const tags = await this.tagService.search(query, limit);
    return tags.map((tag) =>
      plainToInstance(TagResponseDto, tag, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /**
   * Update tag
   * Requires Admin or Editor role
   */
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(RoleEnum.ADMIN, RoleEnum.EDITOR)
  @ApiOperation({
    summary: 'Update a tag',
    description:
      'Update tag details. Slug regenerates if name changes. Admin/Editor only.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tag updated successfully',
    type: TagResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tag not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTagDto: UpdateTagDto,
  ): Promise<TagResponseDto> {
    const tag = await this.tagService.update(id, updateTagDto);
    return plainToInstance(TagResponseDto, tag, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Delete tag
   * Requires Admin role only
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @Roles(RoleEnum.ADMIN)
  @ApiOperation({
    summary: 'Delete a tag',
    description: 'Soft delete a tag. Admin only.',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Tag deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tag not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions (Admin only)',
  })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.tagService.delete(id);
  }
}
