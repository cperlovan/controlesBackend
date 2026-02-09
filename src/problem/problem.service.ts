import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Problem } from '../entities/problem.entity';
import { User } from '../entities/user.entity';
import { Asset } from '../asset/entities/asset.entity';

@Injectable()
export class ProblemService {
  constructor(
    @InjectRepository(Problem)
    private problemRepository: Repository<Problem>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
  ) {}

  findAll(): Promise<Problem[]> {
    return this.problemRepository.find({ relations: ['createdBy', 'relatedIncidents', 'asset'] });
  }

  findOne(id: number): Promise<Problem | null> {
    return this.problemRepository.findOne({ where: { id }, relations: ['createdBy', 'relatedIncidents', 'asset'] });
  }

  async create(problemData: Partial<Problem> & { assetId?: number | null }, userId: number): Promise<Problem> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    let asset: Asset | null = null;
    if ((problemData as any).assetId != null) {
      asset = await this.assetRepository.findOneBy({ id: (problemData as any).assetId });
      if (!asset) throw new Error('Asset not found');
    }

    const payload: any = { ...problemData };
    delete payload.assetId;
    const problem = this.problemRepository.create({ ...payload, createdBy: user, asset });
    return (await this.problemRepository.save(problem)) as unknown as Problem;
  }

  async update(id: number, problem: Partial<Problem> & { assetId?: number | null }): Promise<Problem> {
    const updatePayload: any = { ...problem };
    if ((problem as any).assetId !== undefined) {
      if ((problem as any).assetId === null) updatePayload.asset = null;
      else {
        const asset = await this.assetRepository.findOneBy({ id: (problem as any).assetId });
        if (!asset) throw new Error('Asset not found');
        updatePayload.asset = asset;
      }
      delete updatePayload.assetId;
    }

    // ensure assetId isn't present
    delete updatePayload.assetId;

    await this.problemRepository.update(id, updatePayload);
    return this.findOne(id).then(p => p!);
  }

  async delete(id: number): Promise<void> {
    await this.problemRepository.softRemove({ id } as any);
  }
}
