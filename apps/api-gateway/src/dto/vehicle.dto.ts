import { PaginationQueryDto } from '@app/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CarEntryRequestDto {
  @ApiProperty({ example: 'RAB 123 A' })
  @IsString()
  @IsNotEmpty()
  plateNumber: string;

  @ApiProperty({ example: 'KGD-01' })
  @IsString()
  @IsNotEmpty()
  parkingCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  entryDateTime?: string;
}

export class CarExitRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  exitDateTime?: string;
}

export class ListActiveVehiclesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parkingCode?: string;
}

export class CarExitParamsDto {
  @ApiProperty()
  @IsUUID()
  id: string;
}
