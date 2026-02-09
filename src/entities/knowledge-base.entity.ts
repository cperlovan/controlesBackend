import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Incident } from './incident.entity';
import { Problem } from './problem.entity';
import { EventLog } from './event-log.entity';

@Entity()
export class KnowledgeBase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column({ nullable: true })
  category: string;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;

  @ManyToOne(() => User)
  @JoinColumn()
  createdBy: User;

  @ManyToMany(() => Incident, incident => incident.knowledgeBases)
  @JoinTable()
  incidents: Incident[];

  @ManyToMany(() => Problem, problem => problem.knowledgeBases)
  @JoinTable()
  problems: Problem[];

  @OneToMany(() => EventLog, log => log.relatedKnowledgeBase)
  eventLogs: EventLog[];
}