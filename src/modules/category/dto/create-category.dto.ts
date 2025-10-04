import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsUUID,
  IsOptional,
} from 'class-validator';

/**
 * Create Category DTO
 * Data transfer object for creating a new category
 */
export class CreateCategoryDto {
  /**
   * Category name
   * Required, between 1-100 characters
   */
  @ApiProperty({
    description: 'Category name',
    example: 'Technology',
    minLength: 1,
    maxLength: 100,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  /**
   * Category description
   * Optional, provides additional context
   */
  @ApiPropertyOptional({
    description: 'Category description',
    example: 'Articles about technology, gadgets, and innovation',
    type: String,
  })
  @IsString()
  @IsOptional()
  description?: string;

  /**
   * Parent category ID
   * Optional, for creating sub-categories
   * Must be a valid UUID of an existing category
   */
  @ApiPropertyOptional({
    description: 'Parent category ID for hierarchical structure',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  parentId?: string;
}
