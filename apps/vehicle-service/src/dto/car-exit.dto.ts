import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class CarExitDto {
  @IsUUID()
  id: string;

  @IsOptional()
  @IsDateString()
  exitDateTime?: string;
}
