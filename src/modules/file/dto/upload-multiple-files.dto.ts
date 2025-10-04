import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for multiple file upload
 */
export class UploadMultipleFilesDto {
  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Files to upload (maximum 10)',
  })
  files: any[];
}
