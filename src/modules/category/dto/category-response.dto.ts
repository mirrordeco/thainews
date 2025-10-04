import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

/**
 * Category Response DTO (simplified for parent/children relations)
 * Prevents circular reference issues in JSON serialization
 */
export class SimpleCategoryResponseDto {
  @ApiProperty({
    description: 'Category unique identifier (UUID)',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Technology',
    type: String,
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'URL-friendly slug',
    example: 'technology',
    type: String,
  })
  @Expose()
  slug: string;

  @ApiPropertyOptional({
    description: 'Category description',
    example: 'Articles about technology and innovation',
    type: String,
  })
  @Expose()
  description?: string;
}

/**
 * Category Response DTO
 * Data transfer object for category information in responses
 * Includes parent and children relations
 */
export class CategoryResponseDto {
  @ApiProperty({
    description: 'Category unique identifier (UUID)',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Technology',
    type: String,
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'URL-friendly slug',
    example: 'technology',
    type: String,
  })
  @Expose()
  slug: string;

  @ApiPropertyOptional({
    description: 'Category description',
    example: 'Articles about technology and innovation',
    type: String,
  })
  @Expose()
  description?: string;

  @ApiPropertyOptional({
    description: 'Parent category ID',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  @Expose()
  parentId?: string;

  @ApiPropertyOptional({
    description: 'Parent category information',
    type: SimpleCategoryResponseDto,
  })
  @Expose()
  @Type(() => SimpleCategoryResponseDto)
  parent?: SimpleCategoryResponseDto;

  @ApiPropertyOptional({
    description: 'Child categories',
    type: [SimpleCategoryResponseDto],
    isArray: true,
  })
  @Expose()
  @Type(() => SimpleCategoryResponseDto)
  children?: SimpleCategoryResponseDto[];

  @ApiProperty({
    description: 'Record creation timestamp',
    example: '2024-01-01T00:00:00.000Z',
    type: String,
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    description: 'Record last update timestamp',
    example: '2024-01-01T00:00:00.000Z',
    type: String,
  })
  @Expose()
  updatedAt: Date;
}
