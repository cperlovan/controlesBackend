import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Proxmox } from '../../entities/proxmox.entity';

export enum AssetStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  RETIRED = 'RETIRED',
}

@Entity()
export class Asset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  machine_code: number;

  @Column()
  hostname: string;

  @Column()
  private_ip: string;

  @Column('int')
  ram_gb: number;

  @Column()
  storage_gb: string;

  @Column('int')
  processors: number;

  @Column()
  os: string;

  @Column({
    type: 'enum',
    enum: AssetStatus,
    default: AssetStatus.ACTIVE,
  })
  status: AssetStatus;

  @Column('text', { nullable: true })
  users: string;

  @ManyToOne(() => Proxmox, (p) => p.assets, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'proxmoxId' })
  proxmox: Proxmox | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}