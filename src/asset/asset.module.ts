import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetService } from './asset.service';
import { AssetController } from './asset.controller';
import { Asset } from './entities/asset.entity';
import { Proxmox } from '../entities/proxmox.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Asset, Proxmox])],
  controllers: [AssetController],
  providers: [AssetService],
})
export class AssetModule {}
