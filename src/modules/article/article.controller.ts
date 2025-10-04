import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Patch,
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
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { QueryArticleDto } from './dto/query-article.dto';
import {
  ArticleResponseDto,
  SimplifiedArticleResponseDto,
} from './dto/article-response.dto';
import { plainToInstance } from 'class-transformer';
import { Public } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RoleEnum } from '../user/domain/role.entity';
import { User } from '../user/domain/user.entity';
import { PaginatedResponseDto } from '../../common/dto/pagination.dto';

/**
 * Article Controller
 * Handles HTTP requests for article management
 * Implements role-based access control:
 * - Admin/Editor: Full access to all articles
 * - Author: Create articles, edit/delete own articles
 * - Public: Read published articles only
 */
@ApiTags('Articles')
@Controller({
  path: 'articles',
  version: '1',
})
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  /**
   * Create a new article
   * Requires authentication (any user can create articles)
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new article',
    description:
      'Creates a new article with auto-generated slug. Requires authentication.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Article created successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input or category not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  async create(
    @Body() createArticleDto: CreateArticleDto,
    @CurrentUser() user: User,
  ): Promise<ArticleResponseDto> {
    const article = await this.articleService.create(createArticleDto, user.id);
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Get all articles with filtering and pagination
   * Admin/Editor can see all articles, public sees only published
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get all articles',
    description:
      'Retrieve paginated list of articles with optional filters. Public sees only published articles.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Articles retrieved successfully',
    type: PaginatedResponseDto<SimplifiedArticleResponseDto>,
  })
  async findAll(
    @Query() query: QueryArticleDto,
  ): Promise<PaginatedResponseDto<SimplifiedArticleResponseDto>> {
    const [articles, total] = await this.articleService.findAll(query);

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: articles.map((article) =>
        plainToInstance(SimplifiedArticleResponseDto, article, {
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
   * Search articles
   * Public endpoint - searches only published articles
   */
  @Get('search')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Search articles',
    description: 'Full-text search on article titles and content',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Search results retrieved successfully',
    type: PaginatedResponseDto<SimplifiedArticleResponseDto>,
  })
  async search(
    @Query() query: QueryArticleDto,
  ): Promise<PaginatedResponseDto<SimplifiedArticleResponseDto>> {
    const searchQuery = query.search || '';
    const [articles, total] = await this.articleService.search(
      searchQuery,
      query,
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: articles.map((article) =>
        plainToInstance(SimplifiedArticleResponseDto, article, {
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
   * Get published articles
   * Public endpoint
   */
  @Get('published')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get published articles',
    description: 'Retrieve only published articles for public viewing',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Published articles retrieved successfully',
    type: PaginatedResponseDto<SimplifiedArticleResponseDto>,
  })
  async findPublished(
    @Query() query: QueryArticleDto,
  ): Promise<PaginatedResponseDto<SimplifiedArticleResponseDto>> {
    const [articles, total] = await this.articleService.findPublished(
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: articles.map((article) =>
        plainToInstance(SimplifiedArticleResponseDto, article, {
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
   * Get articles by category
   * Public endpoint - shows only published articles
   */
  @Get('category/:categoryId')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get articles by category',
    description: 'Retrieve published articles in a specific category',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Articles retrieved successfully',
    type: PaginatedResponseDto<SimplifiedArticleResponseDto>,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found',
  })
  async findByCategory(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Query() query: QueryArticleDto,
  ): Promise<PaginatedResponseDto<SimplifiedArticleResponseDto>> {
    const [articles, total] = await this.articleService.findByCategory(
      categoryId,
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: articles.map((article) =>
        plainToInstance(SimplifiedArticleResponseDto, article, {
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
   * Get articles by tag
   * Public endpoint - shows only published articles
   */
  @Get('tag/:tagId')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get articles by tag',
    description: 'Retrieve published articles with a specific tag',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Articles retrieved successfully',
    type: PaginatedResponseDto<SimplifiedArticleResponseDto>,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tag not found',
  })
  async findByTag(
    @Param('tagId', ParseUUIDPipe) tagId: string,
    @Query() query: QueryArticleDto,
  ): Promise<PaginatedResponseDto<SimplifiedArticleResponseDto>> {
    const [articles, total] = await this.articleService.findByTag(
      tagId,
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: articles.map((article) =>
        plainToInstance(SimplifiedArticleResponseDto, article, {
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
   * Get articles by author
   * Public endpoint - shows only published articles
   */
  @Get('author/:authorId')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get articles by author',
    description: 'Retrieve articles written by a specific author',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Articles retrieved successfully',
    type: PaginatedResponseDto<SimplifiedArticleResponseDto>,
  })
  async findByAuthor(
    @Param('authorId', ParseUUIDPipe) authorId: string,
    @Query() query: QueryArticleDto,
  ): Promise<PaginatedResponseDto<SimplifiedArticleResponseDto>> {
    const [articles, total] = await this.articleService.findByAuthor(
      authorId,
      query.page,
      query.limit,
    );

    const totalPages = Math.ceil(total / (query.limit || 10));
    const currentPage = query.page || 1;

    return {
      data: articles.map((article) =>
        plainToInstance(SimplifiedArticleResponseDto, article, {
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
   * Get article by ID
   * Public endpoint - increments view count
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get article by ID',
    description: 'Retrieve a single article and increment view count',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Article retrieved successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
  })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ArticleResponseDto> {
    const article = await this.articleService.findById(id, true);
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Get article by slug
   * Public endpoint - increments view count
   */
  @Get('slug/:slug')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary: 'Get article by slug',
    description: 'Retrieve an article using its URL-friendly slug',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Article retrieved successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
  })
  async findBySlug(@Param('slug') slug: string): Promise<ArticleResponseDto> {
    const article = await this.articleService.findBySlug(slug, true);
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Update article
   * Author can update own articles, Admin/Editor can update any
   */
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update an article',
    description:
      'Update article details. Authors can update their own articles, Admin/Editor can update any.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Article updated successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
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
    @Body() updateArticleDto: UpdateArticleDto,
    @CurrentUser() user: User,
  ): Promise<ArticleResponseDto> {
    const isAdmin = user.role.id === (RoleEnum.ADMIN as number);
    const article = await this.articleService.update(
      id,
      updateArticleDto,
      user.id,
      isAdmin,
    );
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Publish article
   * Author can publish own articles, Admin/Editor can publish any
   */
  @Patch(':id/publish')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Publish an article',
    description:
      'Change article status to published. Authors can publish their own, Admin/Editor can publish any.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Article published successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async publish(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<ArticleResponseDto> {
    const isAdmin =
      user.role.id === (RoleEnum.ADMIN as number) ||
      user.role.id === (RoleEnum.EDITOR as number);
    const article = await this.articleService.publish(id, user.id, isAdmin);
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Unpublish article
   * Author can unpublish own articles, Admin/Editor can unpublish any
   */
  @Patch(':id/unpublish')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Unpublish an article',
    description:
      'Change article status to draft. Authors can unpublish their own, Admin/Editor can unpublish any.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Article unpublished successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async unpublish(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<ArticleResponseDto> {
    const isAdmin =
      user.role.id === (RoleEnum.ADMIN as number) ||
      user.role.id === (RoleEnum.EDITOR as number);
    const article = await this.articleService.unpublish(id, user.id, isAdmin);
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Archive article
   * Author can archive own articles, Admin/Editor can archive any
   */
  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Archive an article',
    description:
      'Change article status to archived. Authors can archive their own, Admin/Editor can archive any.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Article archived successfully',
    type: ArticleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async archive(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<ArticleResponseDto> {
    const isAdmin =
      user.role.id === (RoleEnum.ADMIN as number) ||
      user.role.id === (RoleEnum.EDITOR as number);
    const article = await this.articleService.archive(id, user.id, isAdmin);
    return plainToInstance(ArticleResponseDto, article, {
      excludeExtraneousValues: false,
    });
  }

  /**
   * Delete article
   * Author can delete own articles, Admin can delete any
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete an article',
    description:
      'Soft delete an article. Authors can delete their own, Admin can delete any.',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Article deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Article not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Not authenticated',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    const isAdmin = user.role.id === (RoleEnum.ADMIN as number);
    await this.articleService.delete(id, user.id, isAdmin);
  }
}
