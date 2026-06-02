import { PaginationQueryDto } from '@app/common';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class DateRangeReportDto extends PaginationQueryDto {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;

  @IsOptional()
  @IsString()
  parkingCode?: string;
}
