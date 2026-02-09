import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { Asset } from '../asset/entities/asset.entity';

@Entity()
export class Proxmox {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  ip: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  so: string;

  @Column({ nullable: true })
  cpu: string;

  @Column({ nullable: true })
  ram: string;

  @Column({ nullable: true })
  storage: string;

  @Column({ nullable: true })
  raid: string;

  @Column({ nullable: true })
  equipo: string;

  @Column('text', { nullable: true })
  notes: string;

  @OneToMany(() => Asset, (asset) => asset.proxmox)
  assets: Asset[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
