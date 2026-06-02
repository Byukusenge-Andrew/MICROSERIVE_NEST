import { PaginationQueryDto } from '@app/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class CreateParkingRequestDto {
  @ApiProperty({ example: 'KGD-01' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Kigali Downtown Parking' })
  @IsString()
  @IsNotEmpty()
  parkingName: string;

  @ApiProperty({ example: 50 })
  @IsInt()
  @IsPositive()
  totalSpaces: number;

  @ApiProperty({ example: 'Kigali City Center' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({ example: 500, description: 'Fee per hour in RWF' })
  @IsNumber()
  @Min(0)
  feePerHour: number;
}

export class ListParkingQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  location?: string;
}
