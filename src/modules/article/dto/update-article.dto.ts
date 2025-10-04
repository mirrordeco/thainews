import { PartialType } from '@nestjs/swagger';
import { CreateArticleDto } from './create-article.dto';

/**
 * DTO for updating an article
 * All fields from CreateArticleDto are optional
 */
export class UpdateArticleDto extends PartialType(CreateArticleDto) {}
