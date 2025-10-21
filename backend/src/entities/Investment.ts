import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Fund } from './Fund';

export enum InvestmentStatus {
  PIPELINE = 'pipeline',
  COMMITTED = 'committed',
  ACTIVE = 'active',
  EXITED = 'exited',
  WRITTEN_OFF = 'written_off',
}

export enum IndustryType {
  TECHNOLOGY = 'Technology',
  HEALTHCARE = 'Healthcare',
  FINANCIAL_SERVICES = 'Financial Services',
  CONSUMER = 'Consumer',
  INDUSTRIAL = 'Industrial',
  ENERGY = 'Energy',
  REAL_ESTATE = 'Real Estate',
  OTHER = 'Other',
}

@Entity('investments')
export class Investment {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  investmentCode: string;

  @Column({ type: 'varchar', length: 200 })
  companyName: string;

  @Column({ type: 'bigint' })
  fundId: number;

  @ManyToOne(() => Fund)
  @JoinColumn({ name: 'fundId' })
  fund: Fund;

  @Column({
    type: 'enum',
    enum: InvestmentStatus,
    default: InvestmentStatus.PIPELINE,
  })
  @Index()
  status: InvestmentStatus;

  @Column({
    type: 'enum',
    enum: IndustryType,
  })
  @Index()
  industry: IndustryType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;

  @Column({ type: 'date', nullable: true })
  investmentDate: Date;

  @Column({ type: 'date', nullable: true })
  exitDate: Date;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  cost: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  fairValue: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  realizedValue: number;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  ownershipPercentage: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  roundType: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}
