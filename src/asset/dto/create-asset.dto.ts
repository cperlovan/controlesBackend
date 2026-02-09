import { IsString, IsInt, IsEnum, IsOptional, IsIP, IsNumber } from 'class-validator';
import { AssetStatus } from '../entities/asset.entity';

export class CreateAssetDto {
  @IsNumber()
  machine_code: number;

  @IsString()
  hostname: string;

  @IsIP()
  private_ip: string;

  @IsInt()
  ram_gb: number;

  @IsString()
  storage_gb: string;

  @IsInt()
  processors: number;

  @IsString()
  os: string;

  @IsEnum(AssetStatus)
  @IsOptional()
  status?: AssetStatus;

  @IsString()
  @IsOptional()
  users?: string;

  @IsInt()
  @IsOptional()
  proxmoxId?: number;
}