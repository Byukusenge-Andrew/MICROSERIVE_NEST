import { PaginationQueryDto } from '@app/common';
import { IsOptional, IsString } from 'class-validator';

export class ListParkingDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  location?: string;
}
