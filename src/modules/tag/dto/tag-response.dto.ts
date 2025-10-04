import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/**
 * Tag Response DTO
 * Data transfer object for tag API responses
 */
export class TagResponseDto {
  /**
   * Tag UUID
   */
  @ApiProperty({
    description: 'Tag unique identifier',
    example: '12345678-90ab-cdef-1234-567890abcdef',
    type: String,
    format: 'uuid',
  })
  @Expose()
  id: string;

  /**
   * Tag name
   */
  @ApiProperty({
    description: 'Tag name',
    example: 'TypeScript',
    type: String,
  })
  @Expose()
  name: string;

  /**
   * URL-friendly slug
   */
  @ApiProperty({
    description: 'URL-friendly slug for the tag',
    example: 'typescript',
    type: String,
  })
  @Expose()
  slug: string;

  /**
   * Created timestamp
   */
  @ApiProperty({
    description: 'Tag creation timestamp',
    example: '2024-01-01T00:00:00.000Z',
    type: Date,
  })
  @Expose()
  createdAt: Date;

  /**
   * Updated timestamp
   */
  @ApiProperty({
    description: 'Tag last update timestamp',
    example: '2024-01-01T00:00:00.000Z',
    type: Date,
  })
  @Expose()
  updatedAt: Date;
}
