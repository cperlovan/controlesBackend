import { IsString, IsIP, IsOptional } from 'class-validator';

export class CreateProxmoxDto {
  @IsString()
  name: string;

  @IsIP()
  ip: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  so?: string;

  @IsString()
  @IsOptional()
  cpu?: string;

  @IsString()
  @IsOptional()
  ram?: string;

  @IsString()
  @IsOptional()
  storage?: string;

  @IsString()
  @IsOptional()
  raid?: string;

  @IsString()
  @IsOptional()
  equipo?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
