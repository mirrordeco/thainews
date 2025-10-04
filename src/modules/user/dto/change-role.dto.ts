import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsInt, Min, Max } from 'class-validator';

/**
 * Change Role DTO
 * Data transfer object for changing user role
 * Only Admin users can change roles
 */
export class ChangeRoleDto {
  @ApiProperty({
    description: 'Role ID (1: Admin, 2: Editor, 3: Viewer)',
    example: 3,
    minimum: 1,
    maximum: 3,
  })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(3)
  roleId: number;
}
