import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Incident } from './incident.entity';
import { Problem } from './problem.entity';
import { Task } from './task.entity';
import { EventLog } from './event-log.entity';

export enum ChangeStatus {
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  ROLLED_BACK = 'ROLLED_BACK',
}

@Entity()
export class Change {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  justification: string;

  @Column('text', { nullable: true })
  riskEvaluation: string;

  @Column('text', { nullable: true })
  implementationPlan: string;

  @Column('text', { nullable: true })
  rollbackPlan: string;

  @Column({ type: 'timestamp' })
  timeWindowStart: Date;

  @Column({ type: 'timestamp' })
  timeWindowEnd: Date;

  @Column({
    type: 'enum',
    enum: ChangeStatus,
    default: ChangeStatus.DRAFT,
  })
  status: ChangeStatus;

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
  approvedBy: User;

  @ManyToOne(() => Incident, { nullable: true })
  @JoinColumn()
  relatedIncident: Incident;

  @ManyToOne(() => Problem, { nullable: true })
  @JoinColumn()
  relatedProblem: Problem;

  @OneToMany(() => Task, task => task.change)
  tasks: Task[];

  @OneToMany(() => EventLog, log => log.relatedChange)
  eventLogs: EventLog[];
}