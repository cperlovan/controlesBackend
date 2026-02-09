import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, OneToMany, JoinColumn, ManyToMany } from 'typeorm';
import { User } from './user.entity';
import { Incident } from './incident.entity';
import { KnowledgeBase } from './knowledge-base.entity';
import { EventLog } from './event-log.entity';
import { Asset } from '../asset/entities/asset.entity';

export enum ProblemStatus {
  OPEN = 'OPEN',
  UNDER_INVESTIGATION = 'UNDER_INVESTIGATION',
  KNOWN_ERROR = 'KNOWN_ERROR',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

@Entity()
export class Problem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column('text', { nullable: true })
  rootCause: string;

  @Column('text', { nullable: true })
  solution: string;

  @Column({
    type: 'enum',
    enum: ProblemStatus,
    default: ProblemStatus.OPEN,
  })
  status: ProblemStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;

  @ManyToOne(() => User)
  @JoinColumn()
  createdBy: User;

  @OneToMany(() => Incident, incident => incident.relatedProblem)
  relatedIncidents: Incident[];

  @ManyToOne(() => Asset, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn()
  asset: Asset | null;

  @ManyToMany(() => KnowledgeBase, kb => kb.problems)
  knowledgeBases: KnowledgeBase[];

  @OneToMany(() => EventLog, log => log.relatedProblem)
  eventLogs: EventLog[];
}