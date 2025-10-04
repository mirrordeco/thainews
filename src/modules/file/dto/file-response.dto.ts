import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

/**
 * File response DTO
 */
@Exclude()
export class FileResponseDto {
  @ApiProperty({
    description: 'File ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'Original filename',
    example: 'document.pdf',
  })
  @Expose()
  originalName: string;

  @ApiProperty({
    description: 'Stored filename',
    example: '1633024800000-a1b2c3d4.pdf',
  })
  @Expose()
  filename: string;

  @ApiProperty({
    description: 'MIME type',
    example: 'application/pdf',
  })
  @Expose()
  mimeType: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1024000,
  })
  @Expose()
  size: number;

  @ApiProperty({
    description: 'Public URL to access the file',
    example: 'http://localhost:3000/uploads/1633024800000-a1b2c3d4.pdf',
  })
  @Expose()
  url: string;

  @ApiProperty({
    description: 'Upload timestamp',
    example: '2023-10-01T12:00:00Z',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    description: 'ID of user who uploaded the file',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  uploadedById: string;
}
