import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KnowledgeBase } from '../entities/knowledge-base.entity';
import { User } from '../entities/user.entity';
import { Incident } from '../entities/incident.entity';
import { Problem } from '../entities/problem.entity';

@Injectable()
export class KnowledgeBaseService {
  constructor(
    @InjectRepository(KnowledgeBase)
    private kbRepository: Repository<KnowledgeBase>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Incident)
    private incidentRepository: Repository<Incident>,
    @InjectRepository(Problem)
    private problemRepository: Repository<Problem>,
  ) {}

  findAll(): Promise<KnowledgeBase[]> {
    return this.kbRepository.find({ relations: ['createdBy', 'incidents', 'problems'] });
  }

  findOne(id: number): Promise<KnowledgeBase | null> {
    return this.kbRepository.findOne({ where: { id }, relations: ['createdBy', 'incidents', 'problems'] });
  }

  async create(kbData: Partial<KnowledgeBase>, userId: number, incidentIds?: number[], problemIds?: number[]): Promise<KnowledgeBase> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    const kb = this.kbRepository.create({ ...kbData, createdBy: user });

    if (incidentIds && incidentIds.length > 0) {
      const incidents = await this.incidentRepository.findByIds(incidentIds);
      kb.incidents = incidents;
    }

    if (problemIds && problemIds.length > 0) {
      const problems = await this.problemRepository.findByIds(problemIds);
      kb.problems = problems;
    }

    return this.kbRepository.save(kb);
  }

  async update(id: number, kbData: Partial<KnowledgeBase>, incidentIds?: number[], problemIds?: number[]): Promise<KnowledgeBase> {
    if (incidentIds !== undefined) {
      const incidents = incidentIds.length > 0 ? await this.incidentRepository.findByIds(incidentIds) : [];
      kbData.incidents = incidents;
    }

    if (problemIds !== undefined) {
      const problems = problemIds.length > 0 ? await this.problemRepository.findByIds(problemIds) : [];
      kbData.problems = problems;
    }

    await this.kbRepository.update(id, kbData);
    return this.findOne(id).then(kb => kb!);
  }

  async delete(id: number): Promise<void> {
    const kb = await this.kbRepository.findOne({ where: { id } });
    if (!kb) return;
    await this.kbRepository.softRemove(kb);
  }
}