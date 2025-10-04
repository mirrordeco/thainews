import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for file upload
 */
export class UploadFileDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File to upload',
  })
  file: any;
}
