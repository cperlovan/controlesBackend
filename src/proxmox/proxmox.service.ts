import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proxmox } from '../entities/proxmox.entity';
import { CreateProxmoxDto } from './dto/create-proxmox.dto';
import { UpdateProxmoxDto } from './dto/update-proxmox.dto';

@Injectable()
export class ProxmoxService {
  constructor(
    @InjectRepository(Proxmox)
    private readonly proxmoxRepository: Repository<Proxmox>,
  ) {}

  create(createDto: CreateProxmoxDto): Promise<Proxmox> {
    const prox = this.proxmoxRepository.create({ ...(createDto as any) } as Partial<Proxmox>);
    return this.proxmoxRepository.save(prox);
  }

  findAll(): Promise<Proxmox[]> {
    return this.proxmoxRepository.find();
  }

  async findOne(id: number): Promise<Proxmox> {
    const prox = await this.proxmoxRepository.findOneBy({ id });
    if (!prox) throw new NotFoundException(`Proxmox #${id} not found`);
    return prox;
  }

  async update(id: number, updateDto: UpdateProxmoxDto): Promise<Proxmox> {
    const prox = await this.findOne(id);
    Object.assign(prox, updateDto as any);
    return this.proxmoxRepository.save(prox);
  }

  async remove(id: number): Promise<void> {
    const prox = await this.proxmoxRepository.findOneBy({ id });
    if (!prox) throw new NotFoundException(`Proxmox #${id} not found`);
    await this.proxmoxRepository.softRemove(prox);
  }
}
