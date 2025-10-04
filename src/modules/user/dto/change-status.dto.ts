import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsInt, Min, Max } from 'class-validator';

/**
 * Change Status DTO
 * Data transfer object for changing user status
 * Only Admin users can change status
 */
export class ChangeStatusDto {
  @ApiProperty({
    description: 'Status ID (1: Active, 2: Inactive)',
    example: 1,
    minimum: 1,
    maximum: 2,
  })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(2)
  statusId: number;
}
