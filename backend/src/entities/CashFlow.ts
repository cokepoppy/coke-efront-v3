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
import { Investor } from './Investor';

export enum CashFlowType {
  CAPITAL_CALL = 'capital_call',
  DISTRIBUTION = 'distribution',
  MANAGEMENT_FEE = 'management_fee',
  CARRIED_INTEREST = 'carried_interest',
}

export enum CashFlowStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

@Entity('cash_flows')
export class CashFlow {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  transactionCode: string;

  @Column({ type: 'bigint' })
  fundId: number;

  @ManyToOne(() => Fund)
  @JoinColumn({ name: 'fundId' })
  fund: Fund;

  @Column({ type: 'bigint', nullable: true })
  investorId: number;

  @ManyToOne(() => Investor)
  @JoinColumn({ name: 'investorId' })
  investor: Investor;

  @Column({
    type: 'enum',
    enum: CashFlowType,
  })
  @Index()
  type: CashFlowType;

  @Column({
    type: 'enum',
    enum: CashFlowStatus,
    default: CashFlowStatus.PENDING,
  })
  @Index()
  status: CashFlowStatus;

  @Column({ type: 'decimal', precision: 20, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'date' })
  transactionDate: Date;

  @Column({ type: 'date', nullable: true })
  dueDate: Date;

  @Column({ type: 'date', nullable: true })
  paidDate: Date;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}
