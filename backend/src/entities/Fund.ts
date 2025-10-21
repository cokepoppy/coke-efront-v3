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
import { User } from './User';

export enum FundType {
  PE = 'PE',
  VC = 'VC',
  REAL_ESTATE = 'Real Estate',
  INFRASTRUCTURE = 'Infrastructure',
  FOF = 'FOF',
  DEBT = 'Debt',
}

export enum FundStatus {
  FUNDRAISING = 'fundraising',
  INVESTING = 'investing',
  HARVESTING = 'harvesting',
  LIQUIDATED = 'liquidated',
}

@Entity('funds')
export class Fund {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  fundCode: string;

  @Column({ type: 'varchar', length: 200 })
  fundName: string;

  @Column({
    type: 'enum',
    enum: FundType,
  })
  @Index()
  fundType: FundType;

  @Column({
    type: 'enum',
    enum: FundStatus,
    default: FundStatus.FUNDRAISING,
  })
  @Index()
  status: FundStatus;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'decimal', precision: 20, scale: 2, nullable: true })
  targetSize: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  committedCapital: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  calledCapital: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  distributedCapital: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  nav: number;

  @Column({ type: 'date', nullable: true })
  inceptionDate: Date;

  @Column({ type: 'date', nullable: true })
  terminationDate: Date;

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  managementFeeRate: number;

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  carryRate: number;

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  hurdleRate: number;

  @Column({ type: 'bigint', nullable: true })
  fundManagerId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'fundManagerId' })
  fundManager: User;

  @Column({ type: 'int', nullable: true })
  vintageYear: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}
