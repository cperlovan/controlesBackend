import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Proxmox } from '../entities/proxmox.entity';
import { ProxmoxService } from './proxmox.service';
import { ProxmoxController } from './proxmox.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Proxmox])],
  controllers: [ProxmoxController],
  providers: [ProxmoxService],
  exports: [ProxmoxService],
})
export class ProxmoxModule {}
