import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CarEntryDto {
  @IsString()
  @IsNotEmpty()
  plateNumber: string;

  @IsString()
  @IsNotEmpty()
  parkingCode: string;

  @IsOptional()
  @IsDateString()
  entryDateTime?: string;
}
