import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

/**
 * Create Tag DTO
 * Data transfer object for creating a new tag
 */
export class CreateTagDto {
  /**
   * Tag name
   * Required, between 1-50 characters
   */
  @ApiProperty({
    description: 'Tag name',
    example: 'TypeScript',
    minLength: 1,
    maxLength: 50,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  name: string;
}
