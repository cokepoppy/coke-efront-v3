import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum InvestorType {
  INDIVIDUAL = 'Individual',
  INSTITUTION = 'Institution',
  FAMILY_OFFICE = 'Family Office',
  FUND = 'Fund',
  CORPORATE = 'Corporate',
}

export enum KYCStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum AMLStatus {
  PENDING = 'pending',
  CLEARED = 'cleared',
  FLAGGED = 'flagged',
}

export enum RiskRating {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

@Entity('investors')
export class Investor {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  investorCode: string;

  @Column({ type: 'varchar', length: 200 })
  investorName: string;

  @Column({
    type: 'enum',
    enum: InvestorType,
  })
  @Index()
  investorType: InvestorType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  taxId: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  contactPerson: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({
    type: 'enum',
    enum: KYCStatus,
    default: KYCStatus.PENDING,
  })
  @Index()
  kycStatus: KYCStatus;

  @Column({ type: 'date', nullable: true })
  kycDate: Date;

  @Column({
    type: 'enum',
    enum: AMLStatus,
    default: AMLStatus.PENDING,
  })
  amlStatus: AMLStatus;

  @Column({ type: 'date', nullable: true })
  amlDate: Date;

  @Column({ type: 'boolean', default: false })
  accredited: boolean;

  @Column({
    type: 'enum',
    enum: RiskRating,
    nullable: true,
  })
  riskRating: RiskRating;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}
