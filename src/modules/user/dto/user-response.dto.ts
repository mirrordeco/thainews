import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

/**
 * Role Response DTO
 * Data transfer object for role information in responses
 */
export class RoleResponseDto {
  @ApiProperty({
    description: 'Role ID',
    example: 3,
    type: Number,
  })
  @Expose()
  id: number;

  @ApiProperty({
    description: 'Role name',
    example: 'Viewer',
    type: String,
  })
  @Expose()
  name: string;
}

/**
 * Status Response DTO
 * Data transfer object for status information in responses
 */
export class StatusResponseDto {
  @ApiProperty({
    description: 'Status ID',
    example: 1,
    type: Number,
  })
  @Expose()
  id: number;

  @ApiProperty({
    description: 'Status name',
    example: 'Active',
    type: String,
  })
  @Expose()
  name: string;
}

/**
 * User Response DTO
 * Data transfer object for user information in responses
 * Excludes sensitive fields like password and hash
 */
@Exclude()
export class UserResponseDto {
  @ApiProperty({
    description: 'User unique identifier (UUID)',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    type: String,
  })
  @Expose()
  email: string;

  @ApiProperty({
    description: 'User first name',
    example: 'John',
    type: String,
    required: false,
  })
  @Expose()
  firstName?: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
    type: String,
    required: false,
  })
  @Expose()
  lastName?: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    type: String,
  })
  @Expose()
  fullName?: string;

  @ApiProperty({
    description: 'User profile photo URL',
    example: 'https://example.com/photos/user.jpg',
    type: String,
    required: false,
  })
  @Expose()
  photo?: string;

  @ApiProperty({
    description: 'User role information',
    type: RoleResponseDto,
  })
  @Expose()
  @Type(() => RoleResponseDto)
  role: RoleResponseDto;

  @ApiProperty({
    description: 'User role ID',
    example: 3,
    type: Number,
  })
  @Expose()
  roleId: number;

  @ApiProperty({
    description: 'User status information',
    type: StatusResponseDto,
  })
  @Expose()
  @Type(() => StatusResponseDto)
  status: StatusResponseDto;

  @ApiProperty({
    description: 'User status ID',
    example: 1,
    type: Number,
  })
  @Expose()
  statusId: number;

  @ApiProperty({
    description: 'Social authentication provider',
    example: 'google',
    type: String,
    required: false,
  })
  @Expose()
  provider?: string;

  @ApiProperty({
    description: 'Social provider user ID',
    example: '1234567890',
    type: String,
    required: false,
  })
  @Expose()
  socialId?: string;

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
