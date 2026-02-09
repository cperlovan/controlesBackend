import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Incident, Impact, Urgency, Priority } from '../entities/incident.entity';
import { EventLog } from '../entities/event-log.entity';
import { User } from '../entities/user.entity';
import { ChangeService } from '../change/change.service';
import { Asset } from '../asset/entities/asset.entity';

@Injectable()
export class IncidentService {
  constructor(
    @InjectRepository(Incident)
    private incidentRepository: Repository<Incident>,
    @InjectRepository(EventLog)
    private eventLogRepository: Repository<EventLog>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
    @Inject(forwardRef(() => ChangeService))
    private changeService: ChangeService,
  ) {}

  private calculatePriority(impact: Impact, urgency: Urgency): Priority {
    if (impact === Impact.HIGH && urgency === Urgency.HIGH) return Priority.CRITICAL;
    if (impact === Impact.HIGH || urgency === Urgency.HIGH) return Priority.HIGH;
    if (impact === Impact.MEDIUM || urgency === Urgency.MEDIUM) return Priority.MEDIUM;
    return Priority.LOW;
  }

  async findAll(): Promise<Incident[]> {
    return this.incidentRepository.find({ relations: ['createdBy', 'assignedTo', 'logs', 'relatedChange', 'relatedProblem', 'asset'] });
  }

  async findOne(id: number): Promise<Incident | null> {
    return this.incidentRepository.findOne({ where: { id }, relations: ['createdBy', 'assignedTo', 'logs', 'relatedChange', 'relatedProblem', 'asset'] });
  }

  async create(incidentData: Partial<Incident> & { assetId?: number | null }, userId: number): Promise<Incident> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    const priority = this.calculatePriority(incidentData.impact!, incidentData.urgency!);
    let asset: Asset | null = null;
    if ((incidentData as any).assetId != null) {
      asset = await this.assetRepository.findOneBy({ id: (incidentData as any).assetId });
      if (!asset) throw new Error('Asset not found');
    }

    const payload: any = { ...incidentData };
    delete payload.assetId;
    const incident = this.incidentRepository.create({ ...payload, priority, createdBy: user, asset });
    const saved = (await this.incidentRepository.save(incident)) as unknown as Incident;

    await this.logEvent(saved.id, `Incident created with priority ${priority}`, userId);

    if (priority === Priority.CRITICAL) {
        const change = await this.changeService.create({
        title: `Emergency change for critical incident ${saved.id}`,
        justification: `Incident ${saved.id} is critical and requires immediate change`,
        timeWindowStart: new Date(),
        timeWindowEnd: new Date(Date.now() + 3600000), // 1 hour
        relatedIncident: saved,
      }, userId);
      await this.incidentRepository.update(saved.id, { relatedChange: change });
      saved.relatedChange = change;
      await this.logEvent(saved.id, `Critical incident triggered change ${change.id}`, userId);
    }

    return saved;
  }

  async update(id: number, incidentData: Partial<Incident> & { assetId?: number | null }, userId: number): Promise<Incident> {
    const incident = await this.findOne(id);
    if (!incident) throw new Error('Incident not found');

    const oldPriority = incident.priority;
    const newPriority = this.calculatePriority(incidentData.impact || incident.impact, incidentData.urgency || incident.urgency);

    const updatePayload: any = { ...incidentData, priority: newPriority };
    if ((incidentData as any).assetId !== undefined) {
      if ((incidentData as any).assetId === null) {
        updatePayload.asset = null;
      } else {
        const asset = await this.assetRepository.findOneBy({ id: (incidentData as any).assetId });
        if (!asset) throw new Error('Asset not found');
        updatePayload.asset = asset;
      }
      // asset handled, remove assetId to avoid TypeORM treating it as entity property
      delete updatePayload.assetId;
    }

    // ensure assetId isn't present
    delete updatePayload.assetId;

    await this.incidentRepository.update(id, updatePayload);
    const updated = (await this.findOne(id)) as Incident | null;

    const changes: string[] = [];
    if (oldPriority !== newPriority) changes.push(`priority changed from ${oldPriority} to ${newPriority}`);
    if (incidentData.status && incidentData.status !== incident.status) changes.push(`status changed to ${incidentData.status}`);
    if (changes.length > 0) {
      await this.logEvent(id, `Incident updated: ${changes.join(', ')}`, userId);
    }

    return updated!;
  }

  async delete(id: number): Promise<void> {
    await this.incidentRepository.softRemove({ id } as any);
  }

  private async logEvent(incidentId: number, action: string, userId: number): Promise<void> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    const log = this.eventLogRepository.create({ incident: { id: incidentId } as any, action, user });
    await this.eventLogRepository.save(log);
  }
}
