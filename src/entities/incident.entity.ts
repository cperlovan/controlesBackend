import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, OneToMany, JoinColumn, ManyToMany } from 'typeorm';
import { User } from './user.entity';
import { EventLog } from './event-log.entity';
import { Change } from './change.entity';
import { Problem } from './problem.entity';
import { KnowledgeBase } from './knowledge-base.entity';
import { Asset } from '../asset/entities/asset.entity';

export enum Impact {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum Urgency {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum IncidentStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

@Entity()
export class Incident {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  serviceName: string;

  @Column({ nullable: true })
  hostname: string;

  @Column({ nullable: true })
  ip: string;

  @ManyToOne(() => Asset, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn()
  asset: Asset | null;

  @Column({
    type: 'enum',
    enum: Impact,
  })
  impact: Impact;

  @Column({
    type: 'enum',
    enum: Urgency,
  })
  urgency: Urgency;

  @Column({
    type: 'enum',
    enum: Priority,
  })
  priority: Priority;

  @Column({
    type: 'enum',
    enum: IncidentStatus,
    default: IncidentStatus.OPEN,
  })
  status: IncidentStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;

  @ManyToOne(() => User)
  @JoinColumn()
  createdBy: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn()
  assignedTo: User;

  @OneToMany(() => EventLog, log => log.incident)
  logs: EventLog[];

  @ManyToOne(() => Change, { nullable: true })
  @JoinColumn()
  relatedChange: Change;

  @ManyToOne(() => Problem, { nullable: true })
  @JoinColumn()
  relatedProblem: Problem;

  @ManyToMany(() => KnowledgeBase, kb => kb.incidents)
  knowledgeBases: KnowledgeBase[];
}