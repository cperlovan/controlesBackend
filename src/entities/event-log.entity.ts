import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Incident } from './incident.entity';
import { User } from './user.entity';
import { Change } from './change.entity';
import { Problem } from './problem.entity';
import { Task } from './task.entity';
import { KnowledgeBase } from './knowledge-base.entity';

@Entity()
export class EventLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  action: string;

  @CreateDateColumn()
  timestamp: Date;

  @ManyToOne(() => Incident, incident => incident.logs)
  @JoinColumn()
  incident: Incident;

  @ManyToOne(() => User)
  @JoinColumn()
  user: User;

  @ManyToOne(() => Change, { nullable: true })
  @JoinColumn()
  relatedChange: Change;

  @ManyToOne(() => Problem, { nullable: true })
  @JoinColumn()
  relatedProblem: Problem;

  @ManyToOne(() => Task, { nullable: true })
  @JoinColumn()
  relatedTask: Task;

  @ManyToOne(() => KnowledgeBase, { nullable: true })
  @JoinColumn()
  relatedKnowledgeBase: KnowledgeBase;
}