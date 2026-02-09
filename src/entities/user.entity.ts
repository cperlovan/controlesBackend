import { Entity, Column, PrimaryGeneratedColumn, DeleteDateColumn } from 'typeorm';

export enum UserRole {
  SERVICE_DESK = 'SERVICE_DESK',
  TECHNICAL_SPECIALIST = 'TECHNICAL_SPECIALIST',
  CAB = 'CAB',
  INCIDENT_MANAGER = 'INCIDENT_MANAGER',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
  })
  role: UserRole;

  @Column({ nullable: true })
  resetToken: string;

  @Column({ type: 'timestamp', nullable: true })
  resetTokenExpiry: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}