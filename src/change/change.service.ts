import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Change, ChangeStatus } from '../entities/change.entity';
import { User, UserRole } from '../entities/user.entity';
import { Incident } from '../entities/incident.entity';
import { IncidentService } from '../incident/incident.service';

@Injectable()
export class ChangeService {
  constructor(
    @InjectRepository(Change)
    private changeRepository: Repository<Change>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Incident)
    private incidentRepository: Repository<Incident>,
    @Inject(forwardRef(() => IncidentService))
    private incidentService: IncidentService,
  ) {}

  findAll(): Promise<Change[]> {
    return this.changeRepository.find({ relations: ['createdBy', 'approvedBy', 'relatedIncident', 'relatedIncident.assignedTo', 'relatedProblem', 'relatedProblem.createdBy', 'tasks', 'tasks.assignedTo'] });
  }

  findOne(id: number): Promise<Change | null> {
    return this.changeRepository.findOne({ where: { id }, relations: ['createdBy', 'approvedBy', 'relatedIncident', 'relatedIncident.assignedTo', 'relatedProblem', 'relatedProblem.createdBy', 'tasks', 'tasks.assignedTo'] });
  }

  async create(changeData: Partial<Change>, userId: number): Promise<Change> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    const change = this.changeRepository.create({ ...changeData, createdBy: user });
    return this.changeRepository.save(change);
  }

  async update(id: number, changeData: Partial<Change>): Promise<Change> {
    await this.changeRepository.update(id, changeData);
    return this.findOne(id).then(c => c!);
  }

  async delete(id: number): Promise<void> {
    const change = await this.changeRepository.findOne({ where: { id } });
    if (!change) {
      return;
    }
    await this.changeRepository.softRemove(change);
  }

  async approve(id: number, userId: number): Promise<Change> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user || user.role !== UserRole.CAB) throw new Error('Only CAB can approve changes');

    const change = await this.findOne(id);
    if (!change) throw new Error('Change not found');

    return this.update(id, { status: ChangeStatus.APPROVED, approvedBy: user });
  }

  async fail(id: number, userId: number): Promise<Change> {
    const change = await this.findOne(id);
    if (!change) throw new Error('Change not found');

    // Create incident for change failure
    const incident = await this.incidentService.create({
      title: `Incident from failed change ${id}`,
      description: `Change ${id} failed, causing service disruption`,
      serviceName: 'System',
      impact: 'MEDIUM' as any,
      urgency: 'MEDIUM' as any,
      relatedChange: change,
    }, userId);

    return this.update(id, { status: ChangeStatus.FAILED });
  }
}
