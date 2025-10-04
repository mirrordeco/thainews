import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

/**
 * Update Category DTO
 * Data transfer object for updating an existing category
 * All fields are optional
 */
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
