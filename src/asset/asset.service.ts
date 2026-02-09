import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { Asset } from './entities/asset.entity';
import { Proxmox } from '../entities/proxmox.entity';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
    @InjectRepository(Proxmox)
    private proxmoxRepository: Repository<Proxmox>,
  ) {}

  async create(createAssetDto: CreateAssetDto): Promise<Asset> {
    const asset = this.assetRepository.create({ ...(createAssetDto as any) } as Partial<Asset>);
    if (createAssetDto.proxmoxId) {
      const prox = await this.proxmoxRepository.findOneBy({ id: createAssetDto.proxmoxId });
      if (!prox) throw new NotFoundException(`Proxmox #${createAssetDto.proxmoxId} not found`);
      asset.proxmox = prox;
    }
    return this.assetRepository.save(asset);
  }

  findAll(): Promise<Asset[]> {
    return this.assetRepository.find({ relations: ['proxmox'] });
  }

  async findOne(id: number): Promise<Asset> {
    const asset = await this.assetRepository.findOne({ where: { id }, relations: ['proxmox'] });
    if (!asset) {
      throw new NotFoundException(`Asset #${id} not found`);
    }
    return asset;
  }

  async update(id: number, updateAssetDto: UpdateAssetDto): Promise<Asset> {
    const asset = await this.assetRepository.findOne({ where: { id }, relations: ['proxmox'] });
    if (!asset) throw new NotFoundException(`Asset #${id} not found`);

    if (updateAssetDto.proxmoxId !== undefined) {
      if (updateAssetDto.proxmoxId === null) {
        asset.proxmox = null;
      } else {
        const prox = await this.proxmoxRepository.findOneBy({ id: updateAssetDto.proxmoxId as any });
        if (!prox) throw new NotFoundException(`Proxmox #${updateAssetDto.proxmoxId} not found`);
        asset.proxmox = prox;
      }
    }

    Object.assign(asset, updateAssetDto as any);
    return this.assetRepository.save(asset);
  }

  async remove(id: number): Promise<void> {
    const asset = await this.assetRepository.findOne({ where: { id } });
    if (!asset) {
      throw new NotFoundException(`Asset #${id} not found`);
    }
    await this.assetRepository.softRemove(asset);
  }
}