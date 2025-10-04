import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../user/dto/user-response.dto';

/**
 * Auth Response DTO
 * Data transfer object for authentication response
 */
export class AuthResponseDto {
  @ApiProperty({
    description: 'User information',
    type: UserResponseDto,
  })
  user: UserResponseDto;

  @ApiProperty({
    description: 'JWT access token',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMzQ1Njc4LTkwYWItY2RlZi0xMjM0LTU2Nzg5MGFiY2RlZiIsImVtYWlsIjoidXNlckBleGFtcGxlLmNvbSIsInJvbGVJZCI6MywiaWF0IjoxNjk5NTU1NTU1LCJleHAiOjE2OTk1NTY0NTV9.signature',
    type: String,
  })
  accessToken: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMzQ1Njc4LTkwYWItY2RlZi0xMjM0LTU2Nzg5MGFiY2RlZiIsImVtYWlsIjoidXNlckBleGFtcGxlLmNvbSIsInJvbGVJZCI6MywiaWF0IjoxNjk5NTU1NTU1LCJleHAiOjE3MDA1NTU1NTV9.signature',
    type: String,
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Access token expiration time in seconds',
    example: 900,
    type: Number,
  })
  expiresIn: number;
}

/**
 * Token Response DTO
 * Data transfer object for token refresh response
 */
export class TokenResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMzQ1Njc4LTkwYWItY2RlZi0xMjM0LTU2Nzg5MGFiY2RlZiIsImVtYWlsIjoidXNlckBleGFtcGxlLmNvbSIsInJvbGVJZCI6MywiaWF0IjoxNjk5NTU1NTU1LCJleHAiOjE2OTk1NTY0NTV9.signature',
    type: String,
  })
  accessToken: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMzQ1Njc4LTkwYWItY2RlZi0xMjM0LTU2Nzg5MGFiY2RlZiIsImVtYWlsIjoidXNlckBleGFtcGxlLmNvbSIsInJvbGVJZCI6MywiaWF0IjoxNjk5NTU1NTU1LCJleHAiOjE3MDA1NTU1NTV9.signature',
    type: String,
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Access token expiration time in seconds',
    example: 900,
    type: Number,
  })
  expiresIn: number;
}
