import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength } from 'class-validator';

/**
 * Update User DTO
 * Data transfer object for updating user information
 * Allows updating firstName, lastName, and photo
 */
export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'User first name',
    example: 'John',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({
    description: 'User last name',
    example: 'Doe',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  lastName?: string;

  @ApiPropertyOptional({
    description: 'User profile photo URL',
    example: 'https://example.com/photos/user.jpg',
    maxLength: 500,
  })
  @IsString()
  @MaxLength(500)
  @IsOptional()
  photo?: string;
}
